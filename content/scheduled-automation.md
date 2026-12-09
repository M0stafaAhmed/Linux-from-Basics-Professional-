### Scheduled Tasks & Reliable Automation

#### Learning objectives

- Compare cron, systemd timers and manual jobs; explain schedule versus successful execution.
- Design bounded, non-overlapping jobs with explicit environment and exit handling.
- Validate a job and calendar without installing a privileged schedule.

#### Cron and execution context

A user crontab commonly has minute, hour, day of month, month, day of week and command fields. System crontabs can also include a user field. Day-of-month/day-of-week matching semantics, timezone extensions and environment differ across implementations. Cron jobs often lack interactive shell initialization, terminal input and the PATH you expect. Use absolute paths, a declared working directory, deliberate output handling and a least-privileged account.

```bash
# Inspect only; absence of a user crontab can be normal.
crontab -l
# Example entry for a reviewed job, not installed by this lesson:
# 15 2 * * * /absolute/path/to/approved-job.sh
# Consult the installed implementation:
# man 5 crontab
```

Do not replace an entire existing crontab with a generated snippet. Back up and review its exact current content first. Standard cron may not catch up missed runs after downtime; confirm scheduler behavior.

#### Systemd timers

A timer activates a service. OnCalendar describes wall-clock schedules; OnBootSec and OnUnitActiveSec use monotonic timing relative to events. Persistent=true for calendar timers can trigger a missed activation when the timer becomes active; it does not replay every missed execution. AccuracySec and RandomizedDelaySec affect timing. A timer being active or having a NEXT value does not establish successful service execution.

```bash
systemctl list-timers --all --no-pager
systemd-analyze calendar 'Mon..Fri 02:15:00'
# Inspect the paired service and timer:
# systemctl cat NAME.timer NAME.service
# journalctl -u NAME.service --since today
```

Expected: calendar normalization and next occurrence according to local time rules. Use an explicit timezone where supported and intended. Validate against the installed systemd version.

#### Reliable job design

- Preconditions: check dependencies and writable workspace, use a restricted identity and explicit path.
- Idempotency: rerunning should converge or clearly refuse duplicates; use atomic publication where appropriate.
- Concurrency: a cooperative lock prevents simultaneous cooperating instances, not every unrelated process.
- Bounded execution: use timeouts, meaningful exit codes and structured logs; avoid interactive prompts.
- Verification: check actual output and freshness; distinguish lock contention, failed execution and stale results.

#### Independent lab — locking and atomic output

```bash
(
set -eu
lab=$(mktemp -d)
cd "$lab"
cat > job.sh <<'EOF'
#!/bin/bash
set -eu
umask 077
cd -- "$(dirname -- "$0")"
exec 9> job.lock
flock -n 9 || exit 75
tmp=$(mktemp .result.XXXXXX)
trap 'rm -f -- "$tmp"' EXIT
printf 'healthy\n' > "$tmp"
mv -- "$tmp" result.txt
EOF
chmod 700 job.sh
./job.sh
./job.sh
test "$(cat result.txt)" = healthy
(
  flock -n 9
  if ./job.sh; then
    printf 'FAIL: overlapping job ran\n' >&2
    exit 1
  else
    test "$?" -eq 75
  fi
) 9>job.lock
test "$(cat result.txt)" = healthy
printf 'PASS: repeatability and lock contention\n'
)
```

Expected: two successful runs, a rejected overlapping run with exit 75 and intact output. Requires Bash and util-linux flock on a filesystem supporting the intended lock semantics. The rename occurs within the same directory; atomic name replacement is not a guarantee of crash durability. No schedule is installed.

#### Failure and recovery

A missing output could mean scheduler inactive, wrong time, absent dependency, permission denial, lock contention or a failing job. Inspect scheduler and job logs, check last successful output and execute the exact job under its scheduled identity in a safe environment. Disable only the faulty job after authorization, recover the previous job definition, then confirm a real scheduled run.

#### Knowledge checks

1. Does timer active prove job success? 2. Does Persistent replay all missed calendar events? 3. Why use a lock? 4. Does rename guarantee durable storage after power loss? Answer key: no; no; avoid overlapping cooperating jobs; no.

#### Primary references

[systemd.timer](https://freedesktop.org/software/systemd/man/latest/systemd.timer.html) · [systemd.time](https://freedesktop.org/software/systemd/man/latest/systemd.time.html) · [flock(1)](https://man7.org/linux/man-pages/man1/flock.1.html) · local man 5 crontab.
