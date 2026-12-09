### Troubleshooting playbook (fast)

#### Learning objectives

- Translate a symptom into competing hypotheses with discriminating tests.
- Collect a baseline before making changes and verify positive and negative outcomes afterward.
- Document operational incidents without confusing correlation with root cause.

#### Triage sequence

- Confirm the symptom: affected users, exact request, expected response, start time and last known-good state.
- Bound the scope: one service, host, filesystem, user, network segment or wider dependency.
- Collect observations before mutations; protect sensitive logs and preserve timelines.
- Rank plausible causes by evidence and test the cheapest non-destructive discriminator.
- Apply one approved, reversible change; repeat the same observation and a negative control.
- Record cause only when supported, residual uncertainty, impact and prevention.

#### Read-only first response

```bash
date -u
uptime
free -h
df -hT
df -i
ip -br address
ip route
ss -lnt
systemctl --failed --no-pager
```

Some tools may not exist or work in containers. Capture errors rather than suppressing them. These are broad starting observations, not a universal runbook; choose the relevant target and avoid collecting unnecessary secrets.

#### Service failure

```bash
# Substitute an actual authorized unit name:
# systemctl status UNIT.service --no-pager
# systemctl show UNIT.service -p ActiveState -p SubState -p Result -p ExecMainStatus
# journalctl -u UNIT.service -n 200 --no-pager
# systemctl cat UNIT.service
```

Check exit status, executable path, service identity, configuration, dependencies and recent changes. If active but unhealthy, verify application-level request. A restart may remove useful failure context and cannot fix an underlying invalid configuration.

#### Network failure

Compare route and source address, listener address and port, resolver result, TLS identity and application status. Different symptoms distinguish different hypotheses. For example, an HTTP 503 demonstrates an application-layer response, not necessarily a dead network. Use the exact approved endpoint and bounded timeouts.

#### Disk and permission failure

```bash
df -hT /var
df -i /var
findmnt -T /var
ls -ld /var
stat /var
namei -l /var/log
```

ENOSPC can mean blocks or inodes; EROFS indicates a read-only filesystem; EACCES can involve traversal, identity or mandatory policy. Do not run recursive chmod or chown as a generic remedy. Examine the actual service identity and exact path.

#### Independent lab — competing hypotheses

In a new temporary directory create a config and a script that fails because its required file is missing. A second possible failure is malformed config. Diagnose both using exit status and stderr, correct only the fixture, and rerun the original check. This is a synthetic local failure, not a real production outage.

```bash
(
set -eu
lab=$(mktemp -d)
cd "$lab"
cat > check.sh <<'EOF'
#!/bin/bash
if ! test -r app.conf; then printf 'missing config\n' >&2; exit 2; fi
if ! grep -Fxq 'mode=ready' app.conf; then printf 'invalid mode\n' >&2; exit 3; fi
printf 'ready\n'
EOF
chmod 700 check.sh
if ./check.sh 2> first.err; then exit 1; else test "$?" -eq 2; fi
cat first.err
printf 'mode=wrong\n' > app.conf
if ./check.sh 2> second.err; then exit 1; else test "$?" -eq 3; fi
cat second.err
cp -a app.conf app.conf.before
printf 'mode=ready\n' > app.conf
test "$(./check.sh)" = ready
printf 'PASS: distinct failure modes and verified recovery\n'
)
```

Expected: status 2 with missing config; status 3 with invalid mode; successful ready after the narrow correction. A real application's schema and rollback procedures must be verified independently. Retain first and second errors, before file and final check.

#### Incident report template

- Observed: exact symptom, scope, timeline and evidence references.
- Hypotheses: alternatives and observations that distinguish them.
- Action: owner approval, exact target, previous state and rollback.
- Result: same test repeated, negative case, residual uncertainty and impact.
- Follow-up: regression test, alert, documentation or configuration-management improvement.

#### Knowledge checks

1. Why capture logs before restarting? 2. Is correlation proof of root cause? 3. Why repeat the same test? 4. When should a change be stopped? Answer key: preserve evidence; no; comparable before/after observations; when a gate fails or scope becomes uncertain.

#### Primary references

Use the relevant [systemd](./systemd.md), [networking](./networking.md), [storage](./storage.md), [logging](./logging-observability.md) and [backup](./backup-recovery.md) lessons and installed tool manuals. The playbook is a reasoning procedure, not a substitute for a service-specific runbook.
