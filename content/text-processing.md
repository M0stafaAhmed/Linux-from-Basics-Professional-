### Text Processing (logs + configs)

#### Learning objectives

- Inspect text without mutating source evidence.
- Choose literal or regular-expression searches, count records and extract fields.
- Preview changes before replacing configuration text and validate output against a known fixture.

#### View and follow

Logs and configuration files are evidence. Preserve the original, note time range and source, and avoid publishing secrets. less pages through text, head and tail show bounded samples, wc counts lines/words/bytes. tail -f follows a file descriptor by default; tail -F follows the name and retries after rotation. Some distributions use the journal rather than /var/log/syslog or /var/log/auth.log.

```bash
lab=$(mktemp -d)
cd "$lab" || exit 1
printf '%s\n' '2026-01-01T10:00:00Z INFO web ready' '2026-01-01T10:00:01Z WARN web retry' '2026-01-01T10:00:02Z ERROR db timeout' '2026-01-01T10:00:03Z INFO db ready' '2026-01-01T10:00:04Z ERROR db timeout' > events.log
head -n 2 events.log
tail -n 2 events.log
wc -l events.log
less events.log
```

Expected: five newline-terminated records; leave less with q. The timestamps are synthetic UTC values, not observations about your machine. For an actual authorized service, inspect its configured log source; sudo tail -n 200 -f /var/log/auth.log is conditional on the file existing and permission to read it. Stop live following with Ctrl-C.

#### Search

grep -F searches literal text, grep -E extended regular expressions, -n includes line numbers, -i ignores case, -v excludes matches, -C adds context. grep status 0 means at least one selected line, 1 no selected lines, and 2 an error in GNU grep. Use a specific pattern; ERROR could occur in a message unrelated to its level.

```bash
grep -nF 'ERROR' events.log
grep -En ' (WARN|ERROR) ' events.log
grep -nC 1 'timeout' events.log
grep -cF 'ERROR' events.log
grep -F 'CRITICAL' events.log
printf 'No-match status: %s\n' "$?"
```

Expected: ERROR appears twice, WARN or ERROR appears three times, and the absent term gives status 1. On a real host, grep -RIn 'Listen' /etc/apache2/ is useful only if that configuration exists; recursive searches can be expensive and expose sensitive values. Restrict the directory and file types.

#### Quick parsing

awk treats each input record as a line by default and splits fields on whitespace. $0 is the whole record, $1 the first field, and NR the record count. For structured formats such as JSON or quoted CSV, use an appropriate parser rather than assuming whitespace or commas are enough. Use LC_ALL=C when you need reproducible byte-oriented sorting or matching.

```bash
awk '{print $1}' events.log
awk '$2=="ERROR" {print $1, $3, $4}' events.log
awk '{print $2}' events.log | LC_ALL=C sort | uniq -c
awk '$2=="ERROR" {count[$3]++} END {for (s in count) print s, count[s]}' events.log
cut -d ' ' -f 2 events.log | LC_ALL=C sort -u
```

Expected: two db timeout records; counts ERROR 2, INFO 2, WARN 1. uniq groups adjacent equal lines; sort first when you need global counts. Array iteration order in awk is not a portable sort order.

#### Transform and compare before writing

sed reads text and emits transformed output by default. A substitution s/old/new/g replaces all matches on a line. -i modifies the source and differs across implementations. Never assume a successful replacement matched the intended directive; anchor the expression, review the diff, and validate the actual application configuration before deployment.

```bash
printf 'port=8080\nname=demo\n' > app.conf
cp -a app.conf app.conf.before
sed 's/^port=8080$/port=9090/' app.conf > app.conf.candidate
diff -u app.conf app.conf.candidate
grep -Fx 'port=9090' app.conf.candidate
cmp app.conf app.conf.before
```

Expected: diff shows only the port line and returns 1 because the files differ; cmp confirms the original was not changed. After review in this disposable directory, use the next block to promote the candidate. This is not a production configuration deployment.

```bash
mv -- app.conf.candidate app.conf
grep -Fx 'port=9090' app.conf
cp -a app.conf.before app.conf
cmp app.conf app.conf.before
printf 'Rollback verified\n'
```

#### Pipelines, evidence and validation

Use tee to retain intermediate results while observing them. In a Bash subshell enable pipefail for multi-stage reporting, and distinguish no matches from I/O failure. A sorted summary loses chronological context; keep the original log to establish ordering.

```bash
( set -o pipefail
  awk '$2=="ERROR" {print $3}' events.log |
    LC_ALL=C sort | uniq -c | tee error-summary.txt
)
sha256sum events.log
test "$(awk '$2=="ERROR" {n++} END {print n+0}' events.log)" -eq 2 &&
  printf 'PASS: expected error count\n'
```

#### Independent lab — distinguish records from claims

Modify a copy of the fixture to add one INFO line containing the word ERROR in its message. Compare grep -cF 'ERROR' with awk '$2=="ERROR"'. Explain why they disagree. Pass if the original digest is unchanged and your field-based count remains two. Record the exact filter, source and timestamps in your analysis.

#### Knowledge checks

1. What makes tail -F different from -f? 2. Why does uniq not count non-adjacent duplicates by itself? 3. Does diff status 1 mean I/O failure? 4. Why preserve the raw log?

Answer key: follow-name/retry behavior; uniq compares adjacent records; 1 denotes differences for diff; raw evidence preserves context and lets others reproduce the interpretation.

#### Primary references

[GNU grep manual](https://www.gnu.org/software/grep/manual/grep.html) · [GNU sed manual](https://www.gnu.org/software/sed/manual/sed.html) · [GNU awk manual](https://www.gnu.org/software/gawk/manual/gawk.html) · [GNU Coreutils manual](https://www.gnu.org/software/coreutils/manual/coreutils.html).
