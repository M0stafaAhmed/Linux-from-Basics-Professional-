### Storage (disks, mounts)

#### Learning objectives

- Map block devices, partitions, filesystems and mountpoints without conflating them.
- Distinguish block exhaustion, inode exhaustion, quotas, deleted-open files and read-only mounts.
- Plan a verified mount or recovery procedure without selecting an ambiguous device.

#### What’s mounted and what’s full

Storage has layers: physical or virtual devices, partition tables, optional RAID/LVM/encryption, filesystems and mounts. A mount attaches a filesystem to a path in the process's mount namespace; it can cover pre-existing directory entries. Device names can change between boots. Persistent identifiers such as filesystem UUIDs help identify a volume, but cloned UUIDs can also collide. Never select a device based on a name or size alone.

```bash
lsblk -o NAME,TYPE,SIZE,FSTYPE,UUID,MOUNTPOINTS
lsblk -f
findmnt -T /
findmnt -T /var
df -hT
df -i
cat /proc/self/mountinfo | head -n 5
```

df reports filesystem accounting; du walks reachable files and reports allocated space by default. They can disagree because of metadata, reserved space, inaccessible directories, snapshots, mounts or unlinked open files. Sparse files can have a large apparent size and little allocation. Filesystem type and mount options matter.

#### Find large files

```bash
du -xh /var 2>/dev/null | sort -h | tail -n 20
find /var/log -xdev -type f -size +100M -print
# When authorized and needed:
# sudo lsof +L1
```

The -x option limits du to a filesystem; find -xdev limits traversal across devices. Suppressing errors makes the inventory potentially incomplete; record that limitation. Deleted-open files can retain blocks until the last reference closes. Do not truncate active logs or kill a process blindly; coordinate a safe reopen or service action with its owner.

#### Mounting

mount and umount change the active namespace. Before a real mount, verify the exact device identity and data ownership, filesystem type, target directory, existing mount and desired options. A read-only mount is not a universal forensic guarantee: filesystem-specific recovery behavior can still write. Never run mkfs, partitioning, destructive repair, or a generic example mount on a disk of uncertain identity.

```bash
# Read-only inventory of the intended mount target:
findmnt -T /mnt
ls -ld /mnt
# Templates for an approved, separately identified disposable volume:
# sudo mount -o ro /dev/disk/by-uuid/VERIFIED_UUID /mnt/linuxlab
# findmnt --mountpoint /mnt/linuxlab
# sudo umount /mnt/linuxlab
```

Do not execute the placeholder commands literally. Create and verify an empty authorized mountpoint first. If unmount is busy, identify open handles and working directories, coordinate their release, and retry; forced or lazy unmount is not the default recovery. LVM extends logical volumes separately from resizing filesystems; shrinking support and ordering vary. RAID provides redundancy, not independent backup.

#### Persistent mounts and boot recovery

fstab fields describe source, target, type, options, dump and filesystem-check order. Validate syntax and source identity, account for systemd-generated units and retain console access and a backup. A syntactically valid entry can still fail at boot due to missing hardware, permissions or timing. nofail changes failure handling and should be used only when missing storage is acceptable to dependent services.

```bash
findmnt --fstab
findmnt --verify --verbose
# Review installed manual and current configuration:
# man fstab
# man mount
# man systemd.mount
```

Do not use mount -a as an indiscriminate validation step on an unfamiliar production host. After an authorized fstab change, validate then test the exact mount in a maintenance window with a rollback plan.

#### Independent lab — apparent size and allocation

```bash
lab=$(mktemp -d)
cd "$lab" || exit 1
truncate -s 16M sparse.bin
printf 'small file\n' > small.txt
stat -c 'size=%s blocks=%b unit=%B name=%n' sparse.bin small.txt
du -h sparse.bin small.txt
du -h --apparent-size sparse.bin small.txt
df -hT .
df -i .
test "$(stat -c %s sparse.bin)" -eq 16777216 &&
  printf 'PASS: apparent size\n'
```

On a filesystem supporting sparse files, the 16 MiB apparent size usually has much smaller allocated space. Filesystem allocation, compression and accounting vary. No physical device is modified. Record the filesystem type and explain any difference rather than forcing a particular du output.

#### Operational recovery checklist

- Check exact failing path and mount; distinguish ENOSPC from EDQUOT, EROFS and EACCES.
- Check blocks and inodes, then bounded directory usage and deleted-open files.
- Inspect service logs and kernel errors before changing filesystems. Preserve evidence and avoid write-heavy operations on suspect hardware.
- Choose a narrow recovery action: approved rotation, verified cleanup, restore, or planned expansion; compare before/after usage and application behavior.

#### Knowledge checks

1. Can df report full while du sees less? 2. Is /dev/sdb1 a stable identity? 3. Does fstab syntax verification prove boot success? 4. Does RAID replace backups? Answer key: yes; no; no; no.

#### Primary references

[findmnt(8)](https://man7.org/linux/man-pages/man8/findmnt.8.html) · [lsblk(8)](https://man7.org/linux/man-pages/man8/lsblk.8.html) · [fstab(5)](https://man7.org/linux/man-pages/man5/fstab.5.html) · [mount(8)](https://man7.org/linux/man-pages/man8/mount.8.html).
