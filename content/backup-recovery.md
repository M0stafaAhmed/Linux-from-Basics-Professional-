### Backup, Recovery & Maintenance

#### Learning objectives

- Translate recovery point and recovery time objectives into a backup plan.
- Distinguish copy, snapshot, versioned backup and application-consistent recovery.
- Validate restored bytes, required permissions and application-level behavior.

#### Recovery requirements

RPO defines acceptable data loss measured in time; RTO defines acceptable recovery time. These are business requirements, not guarantees from a schedule. A daily backup can miss its RPO if jobs fail or snapshots are inconsistent. A synchronized mirror can propagate accidental deletion; a snapshot on the same storage does not cover device loss; RAID is not backup. Keep independent, protected copies, retention policies and a tested recovery procedure. The 3-2-1 heuristic is useful but must fit actual threat and recovery requirements.

#### Consistency, scope and evidence

Inventory application data, configuration, keys, permissions, dependencies and version requirements. Use application-supported exports or coordinated snapshots for active databases; a tar copy of changing database files may be unusable. Encrypt sensitive backups and protect recovery keys separately. Record source, time, scope, tool version and outcome. Test that a backup can be accessed with the intended recovery credentials without exposing secrets.

#### Independent lab — versioned backup and failure detection

```bash
(
set -eu
umask 077
lab=$(mktemp -d)
cd "$lab"
mkdir -p source/config source/data backups restored
printf 'port=8080\n' > source/config/app.conf
printf 'record=alpha\n' > source/data/records.txt
chmod 640 source/config/app.conf
sha256sum source/config/app.conf source/data/records.txt > backups/source.sha256
tar -czf backups/v1.tgz -C source .
sha256sum backups/v1.tgz > backups/archive.sha256
sha256sum -c backups/archive.sha256
tar -tzf backups/v1.tgz
tar -xpzf backups/v1.tgz -C restored
cmp source/config/app.conf restored/config/app.conf
cmp source/data/records.txt restored/data/records.txt
test "$(stat -c %a restored/config/app.conf)" = 640
sha256sum -c backups/source.sha256
printf 'PASS: verified restore\n'
cp backups/v1.tgz backups/broken.tgz
printf 'extra' >> backups/broken.tgz
if cmp -s backups/v1.tgz backups/broken.tgz; then
  printf 'FAIL: changed copy was not detected\n' >&2
  exit 1
fi
printf 'PASS: changed archive detected\n'
printf 'Evidence: %s\n' "$lab"
)
```

Expected: checksum checks pass, both restored files match, required mode is 640, and the altered copy differs. The explicit -p option preserves permissions for this trusted local archive even with restrictive umask. Without that option, extraction permissions can differ.

```bash
# In your own fresh lab, after inspecting a trusted archive:
# tar -xpzf backups/v1.tgz -C restored
# stat -c '%a %n' restored/config/app.conf
```

Never extract an untrusted archive with elevated privileges or into live paths. Metadata such as ACLs, xattrs, ownership and sparse layout requires appropriate tools and additional checks. A file hash does not prove the application can open its data. The exercise only verifies its synthetic fixtures.

#### Restore strategy and change management

- Declare the incident and stop destructive propagation if authorized; preserve the affected state.
- Select a known-good version by timestamp and scope, verify integrity and restore into isolation first.
- Validate configuration, permissions, versions and application-specific checks before cutover.
- Measure elapsed recovery and actual recovered timestamp against RTO/RPO.
- Document rollback limits and remaining data loss; perform a periodic recovery drill.

#### Maintenance runbook

Before patching or changing storage, verify capacity, dependencies, backups, health checks and recovery access. During the change record times, commands and outcomes. Afterward compare the same health indicators, check logs and test an authorized transaction. Stop if evidence conflicts with the expected result; do not continue through a failed gate. Retain the previous state until the acceptance window closes.

#### Knowledge checks

1. Can a snapshot on the failed disk restore lost storage? 2. Does an archive hash prove database consistency? 3. What does RPO measure? 4. Why restore to a separate directory first? Answer key: not generally; no; acceptable data loss in time; verify without overwriting live data.

#### Primary references

[GNU tar manual](https://www.gnu.org/software/tar/manual/html_node/index.html) · [rsync manual](https://download.samba.org/pub/rsync/rsync.1) · local man tar, sha256sum and your application's backup documentation.
