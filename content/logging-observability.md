### Logging & Operational Evidence

#### Learning objectives

- Locate service, kernel, authentication and application logs; distinguish absence from incomplete visibility.
- Build a UTC-normalized timeline and preserve original evidence.
- Explain retention, rotation and log-loss risks without deleting evidence.

#### Sources and clock context

Logs can be held in the systemd journal, traditional files, application-specific sinks or remote collectors. Some hosts use both journal and syslog. A timestamp is meaningful only with its clock, time zone and event source. A boot ID helps distinguish restarts; monotonic timing is useful within a boot but not directly comparable across machines. Confirm clock synchronization and record uncertainty before correlating incidents.

```bash
date -u
timedatectl status
journalctl --list-boots
journalctl --disk-usage
journalctl -b -k -n 30 --no-pager
ls -ld /var/log /var/log/journal /run/log/journal
```

Not all directories or managers exist. Journal storage may be volatile or persistent; configured storage and retention limits control available history. Kernel logs and authentication logs can contain sensitive identifiers; use authorized read access and sanitize derivative reports.

#### Bounded queries and export

```bash
journalctl -b -p warning --utc -n 50 --no-pager
# Use an actual authorized service and bounded time window:
# journalctl -u nginx.service --since "2026-01-01 10:00:00 UTC" --until "2026-01-01 10:10:00 UTC" --utc -o short-iso-precise --no-pager
# journalctl -u nginx.service -o json --no-pager -n 30
```

Priority filters select records at the given severity and more severe levels; they cannot replace searching for the specific incident. Structured fields such as _SYSTEMD_UNIT, _PID and _BOOT_ID support correlation. A PID can be reused, and one service may span many processes. Preserve original exports and record the query and collection time. An exported text file is a derivative, not a native journal archive.

#### Rotation and retention

Rotation controls file growth; retention controls how long records are available. Renaming a log does not automatically make the writer reopen its descriptor. Reopen signaling is application-specific. copytruncate can lose records between copying and truncation; avoid treating it as lossless. journalctl vacuum operations delete archived journal files; do not use them during an unresolved incident or without retention approval.

```bash
# Read-only inspection:
ls -l /etc/logrotate.conf /etc/logrotate.d
# If logrotate is installed, debug mode previews actions:
# logrotate -d /etc/logrotate.conf
```

Debug output may be incomplete without required permissions; it does not prove that application reopen or rotation will succeed. Test in a lab using a separate state file and synthetic log.

#### Independent lab — timeline and evidence

```bash
lab=$(mktemp -d)
cd "$lab" || exit 1
printf '%s\n' '2026-01-01T10:00:03Z app ERROR timeout' '2026-01-01T10:00:01Z service INFO start' '2026-01-01T10:00:02Z app WARN retry' > source.log
sha256sum source.log > source.sha256
LC_ALL=C sort -k1,1 source.log > timeline.log
awk '$3=="ERROR"' timeline.log > errors.log
sha256sum -c source.sha256
test "$(wc -l < errors.log)" -eq 1 &&
  printf 'PASS: bounded extraction\n'
cat timeline.log
```

Expected: original hash remains valid and one ERROR event is extracted. Sorting works here because all timestamps are normalized UTC in the same format. It is not safe for mixed offsets or ambiguous formats. A timeout is an observed symptom, not a proved root cause.

#### Knowledge checks

1. Can missing logs prove an event never occurred? 2. Why retain the original before sorting? 3. Is copytruncate lossless? 4. Can boot-relative clocks be compared directly across hosts? Answer key: no; preserve evidence and provenance; no; no.

#### Primary references

[journalctl](https://freedesktop.org/software/systemd/man/latest/journalctl.html) · [journald.conf](https://freedesktop.org/software/systemd/man/latest/journald.conf.html) · [logrotate(8)](https://man7.org/linux/man-pages/man8/logrotate.8.html).
