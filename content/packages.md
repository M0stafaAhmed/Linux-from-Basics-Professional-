### Packages (Debian/Ubuntu)

#### Learning objectives

- Distinguish dpkg installed state, APT metadata, candidate versions and dependencies.
- Preview an upgrade or removal and identify trust and compatibility risks.
- Plan patch validation and recovery without assuming package downgrade is a full rollback.

#### Package model and trust

dpkg manages local Debian package state; APT resolves dependencies and retrieves packages using configured repositories. apt update refreshes available-package metadata; it does not upgrade installed software. Signed repository metadata anchors authenticity when trusted keys and source policy are configured correctly. A valid signature does not prove that mixing suites or third-party repositories is compatible. Use the distribution's supported repository configuration and keyring mechanisms. Do not bypass signature checks or import arbitrary keys to silence an error.

```bash
cat /etc/os-release
apt-cache policy
apt-cache policy bash
dpkg-query -W -f='${Package}\t${Version}\t${db:Status-Abbrev}\n' bash
dpkg -S /bin/bash
apt-mark showhold
```

Expected: installed and candidate versions may differ; dpkg -S may use a different recorded path on merged-/usr systems. Inspect exact package status, not merely an executable's presence. apt-cache metadata can be stale or absent.

#### Plan installations and updates

Use apt for interactive work and apt-get/apt-cache for more stable scripting interfaces. Review proposed downloads, dependency changes, removals, service restarts and disk requirements. apt upgrade and full-upgrade differ in what dependency changes/removals they may allow; use the specific installed command's manual. Kali rolling, Debian stable and Ubuntu releases have different upgrade policies. Do not mix their repositories.

```bash
apt-get -s install nginx
apt-get -s upgrade
apt-get -s dist-upgrade
apt-get -s autoremove
# After review, approved window and backup on the target system:
# sudo apt update
# sudo apt install nginx
# sudo apt upgrade
```

Simulation does not download or install the requested packages, but its output depends on local metadata and privileges; a later transaction may change. Re-run the plan before committing. Avoid blanket -y on unfamiliar maintenance changes. Review package maintainer-script effects and service availability.

#### Inspect package ownership and failures

```bash
dpkg --audit
dpkg-query -L bash | head -n 15
apt-cache depends bash
apt-cache rdepends --installed bash
apt-cache policy nginx
# Inspect APT history if present:
# less /var/log/apt/history.log
# less /var/log/dpkg.log
```

An interrupted transaction may leave unpacked or unconfigured packages. Do not remove lock files to force concurrency. Identify whether the owner is still running, inspect status and logs, and then plan repair with approved commands such as dpkg --configure -a or apt-get -f install. These modify system state; they are not universal one-line fixes.

#### Removal, purge and recovery

remove normally leaves package-managed configuration files; purge removes them as handled by package policy, not necessarily every application-generated datum or user file. autoremove targets automatically installed packages considered no longer needed. Review every removal. Downgrade may be unavailable, incompatible with data migrations or blocked by dependencies. Recovery should include application-consistent data/config backup and a tested restore or VM recovery plan.

```bash
apt-get -s remove nginx
apt-get -s purge nginx
# No live package removal in this lesson.
# Verify running service and application health after an approved transaction.
```

#### Independent lab — read-only package evidence

```bash
lab=$(mktemp -d)
dpkg-query -W -f='${Package}\t${Version}\n' bash > "$lab/before.txt"
apt-cache policy bash > "$lab/policy.txt"
apt-get -s install bash > "$lab/plan.txt" 2>&1
rc=$?
dpkg-query -W -f='${Package}\t${Version}\n' bash > "$lab/after.txt"
cmp "$lab/before.txt" "$lab/after.txt" &&
  printf 'PASS: installed bash record unchanged\n'
printf 'Simulation status: %s\nEvidence: %s\n' "$rc" "$lab"
```

Pass: package record remains unchanged, and student can identify whether the simulated plan succeeds or fails and why. An unavailable candidate, stale cache or missing apt tool is a limitation, not a failure to hide. No apt update or install is needed for this exercise.

#### Knowledge checks

1. Does apt update patch installed files? 2. Does signed metadata guarantee mixed repositories work? 3. Is purge a complete application-data erasure? 4. Why simulate again before deployment? Answer key: no; no; no; local state and available versions can change.

#### Primary references

[Debian package management](https://www.debian.org/doc/manuals/debian-reference/ch02.en.html) · [Debian Administrator's Handbook — APT](https://www.debian.org/doc/manuals/debian-handbook/sect.apt-get.html) · [SecureApt](https://wiki.debian.org/SecureApt) · local man apt-get, apt-secure and dpkg.
