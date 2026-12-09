#!/bin/bash
set -euo pipefail
src=$(cd -- "$(dirname -- "$0")" && pwd)
lab=$(mktemp -d)
server_pid=''
cleanup() {
  if [[ -n $server_pid ]]; then kill "$server_pid" 2>/dev/null || true; wait "$server_pid" 2>/dev/null || true; fi
}
trap cleanup EXIT
cd "$lab"
for mode in broken fixed; do
  rm -f -- port.txt
  python3 -u "$src/web.py" "$mode" > "$mode.log" 2>&1 & server_pid=$!
  for i in $(seq 1 50); do test -s port.txt && break; sleep .1; done
  base="http://127.0.0.1:$(cat port.txt)"
  curl -fsS --max-time 3 -H 'X-Lab-Identity: A' "$base/catalog" > "$mode-catalog.json"
  curl -fsS --max-time 3 -H 'X-Lab-Identity: A' "$base/record?id=1" > "$mode-own.json"
  status=$(curl -sS --max-time 3 -w '%{http_code}' -o "$mode-cross.json" -H 'X-Lab-Identity: A' "$base/record?id=2")
  jq -e '.owner=="A" and .value=="alpha"' "$mode-own.json" >/dev/null
  if [[ $mode == broken ]]; then
    jq -e '.records[]|select(.owner=="B")|.id==2' "$mode-catalog.json" >/dev/null
    test "$status" = 200
    jq -e '.owner=="B" and .value=="beta"' "$mode-cross.json" >/dev/null
  else
    jq -e '.records==[{"id":1,"owner":"A"}]' "$mode-catalog.json" >/dev/null
    test "$status" = 404
    jq -e '.error=="not found"' "$mode-cross.json" >/dev/null
  fi
  curl -fsS --max-time 3 -G --data-urlencode 'q=alpha' "$base/search" | jq -e '.match=="alpha"' >/dev/null
  for value in "'" '<b>LAB52</b>'; do
    curl -fsS --max-time 3 -G --data-urlencode "q=$value" "$base/search" | jq -e '.match==null' >/dev/null
  done
  test "$(curl -sS --max-time 3 -w '%{http_code}' -o /dev/null -H 'X-Lab-Identity: A' "$base/record?id=abc")" = 400
  test "$(curl -sS --max-time 3 -w '%{http_code}' -o /dev/null -H 'X-Lab-Identity: A' "$base/record?id=99")" = 404
  grep '^{' "$mode.log" > "$mode-events.jsonl"
  cleanup; server_pid=''
  printf 'PASS web %s\n' "$mode"
done
jq -es 'any(.[]; .actor=="A" and .owner=="B")' broken-events.jsonl >/dev/null
jq -es 'all(.[]; .actor!="A" or .owner!="B")' fixed-events.jsonl >/dev/null
printf 'PASS server evidence\n'
python3 "$src/payloads.py"
gcc -g -O0 -Wall -Wextra -Werror "$src/specimen.c" -o specimen
sha256sum specimen > specimen.sha256
file specimen
readelf -h specimen > header.txt
readelf -Ws specimen > symbols.txt
objdump -d --disassemble=main specimen > main.disasm
strings -a specimen | grep -Fx LINUXLAB_SPECIMEN_52 >/dev/null
./specimen observe
 test ! -e marker.txt
./specimen emit
 grep -Fx LINUXLAB_SPECIMEN_52 marker.txt >/dev/null
if ./specimen emit; then exit 1; fi
sha256sum -c specimen.sha256
cp specimen specimen-stripped
strip --strip-all specimen-stripped
if readelf -Ws specimen-stripped | grep -w main; then exit 1; fi
test "$(./specimen observe)" = "$(./specimen-stripped observe)"
printf 'PASS specimen and stripped copy\nEvidence: %s\n' "$lab"
