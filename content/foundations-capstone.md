### Foundations Capstone — Local Incident Triage

#### Scenario and success criteria

A fictional service produced inconsistent local reports. Your objective is to locate its configuration and events, extract actual failure records, preserve evidence, verify a restored archive, enforce a restrictive file mode and stop only a process you created. Everything is synthetic and contained in an unprivileged temporary workspace. Complete the tasks without viewing the worked solution first.

#### Prepare the fixture

```bash
bash --version | head -n 1
test "$(id -u)" -ne 0 || { printf 'Use a normal user\n'; exit 1; }
lab=$(mktemp -d)
cd "$lab" || exit 1
mkdir -p service/config service/logs evidence restored
printf 'mode=demo\nport=8080\n' > service/config/app.conf
printf '%s\n' '10:00 INFO web started' '10:01 ERROR db timeout' '10:02 INFO web ERROR mentioned in message' '10:03 ERROR db timeout' '10:04 WARN db retry' > service/logs/events.log
printf 'Lab: %s\n' "$lab"
```

#### Independent tasks

- Record effective identity, kernel and distribution. Explain the difference between kernel and userspace.
- Locate .conf and .log files under service without searching the entire host.
- Extract only records whose second field is ERROR. Preserve the original and save a reproducible summary.
- Set app.conf to mode 640 and verify the actual numeric mode; do not change other files.
- Create an archive of service, list and restore it into restored; compare the original and restored configuration and log bytes.
- Start sleep as your own child, inspect its PID/parent/state, terminate it with TERM and reap it. Record its exit status.
- Write a short finding: observed evidence, plausible hypothesis, unknowns, next non-destructive check.

#### Scoring rubric — evidence rather than completion claims

- Host and scope (2 points): identity and environment documented; correct bounded workspace.
- Evidence handling (3 points): correct two ERROR records, source digest unchanged, reproducible filter.
- Permissions (2 points): exact 640 mode, no broad permission change.
- Recovery (2 points): two successful byte comparisons after archive restoration.
- Process and interpretation (3 points): exact child identity, termination/reaping evidence, hypothesis distinguished from fact.

Total 12 points; aim for at least 10 with no scope violation and all archive comparisons passing. This is a self-assessment rubric, not an externally validated certification. Reattempt the exercise the next day using different filenames and levels without consulting the solution.

#### Worked solution — check after attempting

```bash
cd "$lab" || exit 1
id > evidence/identity.txt
uname -sr > evidence/kernel.txt
cat /etc/os-release > evidence/os-release.txt
find service -type f \( -name '*.conf' -o -name '*.log' \) -print > evidence/inventory.txt
sha256sum service/logs/events.log > evidence/source.sha256
awk '$2=="ERROR"' service/logs/events.log > evidence/errors.txt
wc -l < evidence/errors.txt
sha256sum -c evidence/source.sha256
chmod 640 service/config/app.conf
stat -c '%a %n' service/config/app.conf
tar -czf evidence/service.tgz service
tar -tzf evidence/service.tgz
tar -xzf evidence/service.tgz -C restored
cmp service/config/app.conf restored/service/config/app.conf
cmp service/logs/events.log restored/service/logs/events.log
stat -c '%a %n' restored/service/config/app.conf
```

```bash
sleep 90 &
child=$!
ps -p "$child" -o pid,ppid,user,stat,comm
kill -TERM "$child"
wait "$child"
rc=$?
printf 'Child wait status: %s\n' "$rc" > evidence/process.txt
cat evidence/process.txt
```

Expected: exactly two field-matched ERROR records, source hash OK, 640 mode, silent successful cmp checks and ordinarily a TERM-derived wait status 143. A literal word search would count the INFO message too. The recorded timeouts are evidence of simulated failures, not proof of why they occurred. A reasonable next check would be the service's own dependency health and logs in an authorized environment.

#### Verify the required outputs

```bash
cd "$lab" || exit 1
test "$(wc -l < evidence/errors.txt)" -eq 2 &&
sha256sum -c evidence/source.sha256 &&
test "$(stat -c %a service/config/app.conf)" = 640 &&
cmp -s service/config/app.conf restored/service/config/app.conf &&
cmp -s service/logs/events.log restored/service/logs/events.log &&
printf 'PASS: evidence, permissions and restore checks\n'
```

Expected: the final PASS only when every chained check succeeds. Inspect and retain the workspace locally; the lab deliberately does not perform recursive cleanup. If a check fails, identify its cause rather than altering the expected answer.

#### Transfer and reflection

Repeat with a filename containing spaces, a different log-level field and an absent pattern. Explain which pipeline statuses and access checks changed. Compare your later attempt against the same rubric; do not equate recall immediately after reading with durable operational skill.

#### Continue

Review [Processes & Resources](./processes-resources.md) or proceed to [systemd](./systemd.md) when you can explain and verify every capstone operation.
