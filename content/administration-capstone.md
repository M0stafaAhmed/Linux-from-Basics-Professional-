### Professional Administration Capstone

#### Scenario and objectives

A small service reports a failed configuration check after a maintenance change. You must establish the actual environment, inventory runtime dependencies, distinguish a malformed configuration from a missing one, retain a log timeline, produce a verified recovery archive and demonstrate a controlled local endpoint. Use a disposable Debian-family VM or Linux container with Bash, Python 3, curl, GNU coreutils and tar. No root access, package installation, firewall modification, real credentials or public listener is required for the main lab.

#### Prepare evidence

```bash
lab=$(mktemp -d)
cd "$lab" || exit 1
mkdir -p app/config app/data evidence restore
printf 'mode=wrong\n' > app/config/service.conf
printf 'ready\n' > app/data/index.html
printf '%s\n' '2026-01-01T10:00:00Z INFO maintenance-start' '2026-01-01T10:00:02Z ERROR invalid-config' '2026-01-01T10:00:01Z INFO config-changed' > evidence/events.log
sha256sum evidence/events.log > evidence/events.sha256
printf 'Workspace: %s\n' "$lab"
```

#### Independent tasks

- Collect host identity, PID 1, available filesystem space and installed tool versions. Classify manager-dependent tasks as applicable or blocked.
- Normalize the provided UTC event timeline, identify the ERROR record and verify the source digest.
- Preserve the bad config, create a candidate with mode=ready, validate the exact directive and verify unrelated files are unchanged.
- Archive the application with relative names, restore into a separate directory and compare both config and data.
- Use the networking lesson's loopback lab to demonstrate 200-equivalent body verification, missing-resource status and endpoint shutdown.
- Write a maintenance plan covering unit state, scheduling, log retention, backup RPO/RTO and rollback. Do not execute real privileged changes.

#### Worked evidence checks — after attempting

```bash
cd "$lab" || exit 1
id > evidence/identity.txt
ps -p 1 -o pid,comm > evidence/init.txt
df -hT . > evidence/storage.txt
LC_ALL=C sort -k1,1 evidence/events.log > evidence/timeline.log
awk '$2=="ERROR"' evidence/timeline.log > evidence/errors.log
sha256sum -c evidence/events.sha256
test "$(wc -l < evidence/errors.log)" -eq 1
cp -a app/config/service.conf evidence/config.before
sha256sum app/data/index.html > evidence/data.sha256
printf 'mode=ready\n' > app/config/service.conf.candidate
grep -Fx 'mode=ready' app/config/service.conf.candidate &&
  mv -- app/config/service.conf.candidate app/config/service.conf
chmod 640 app/config/service.conf
tar -czf evidence/app.tgz app
tar -tzf evidence/app.tgz
tar -xpzf evidence/app.tgz -C restore
cmp app/config/service.conf restore/app/config/service.conf
cmp app/data/index.html restore/app/data/index.html
sha256sum -c evidence/data.sha256
```

```bash
cd "$lab" || exit 1
test "$(wc -l < evidence/errors.log)" -eq 1 &&
sha256sum -c evidence/events.sha256 &&
grep -Fxq 'mode=ready' app/config/service.conf &&
test "$(stat -c %a restore/app/config/service.conf)" = 640 &&
cmp -s app/config/service.conf restore/app/config/service.conf &&
cmp -s app/data/index.html restore/app/data/index.html &&
sha256sum -c evidence/data.sha256 &&
printf 'PASS: evidence, config and restoration\n'
```

Expected: one ERROR, verified hashes, exact ready directive, mode 640, two successful comparisons and final PASS. The fixture only models an operational symptom. It does not establish a real service's root cause or validate an actual systemd unit.

#### Scoring rubric

- Environment and scope — 3 points: correct identity, dependencies and applicability.
- Evidence — 4 points: ordered timeline, exact ERROR extraction, original digest and reasoned interpretation.
- Controlled change — 4 points: before state, candidate validation, exact correction and unrelated-data integrity.
- Recovery — 4 points: relative archive, verified bytes, required permission and recovery reasoning.
- Endpoint — 3 points: correct local body, negative case and stopped endpoint.
- Operational plan — 2 points: realistic schedule, log retention, RPO/RTO and rollback.

Total 20 points. Suggested pass: 17/20 with no scope violation and all recovery/endpoint checks passing. Record blocked VM-only checks explicitly rather than awarding automatic credit. This is an instructional self-assessment, not a certification. Repeat later with a different config key, multiple log sources and an unrelated decoy error.

#### VM-only extension

In a snapshotted VM with systemd, an instructor may add a uniquely named test user service/timer, a disposable approved mount and a test account for policy validation. Define exact resource identity, expected allowed/denied cases and cleanup first. No production change or generic destructive disk command is authorized by the curriculum. Compare static and actual runtime evidence.

#### Continue

Revisit [Troubleshooting](./troubleshooting.md), [Scheduled Tasks](./scheduled-automation.md) and [Backup & Recovery](./backup-recovery.md). Security specializations remain a separate optional track.
