### Storage (disks, mounts)

#### What’s mounted and what’s full

**df** — *Filesystem usage.*

- **Use when:** A service fails due to “no space left on device.”

```bash
df -hT
```

**lsblk** — *Block devices and filesystems.*

- **Use when:** You attach a new disk or need to map devices to mountpoints.

```bash
lsblk -f
```

#### Find large files

**du** — *Directory usage.*

- **Use when:** You need to identify which directory is eating space.

```bash
sudo du -xh /var | sort -h | tail -n 20
```

**find (size filter)** — *Locate large files quickly.*

- **Use when:** Logs or dumps explode and you need exact filenames.

```bash
sudo find /var/log -type f -size +100M -print
```

#### Mounting

**mount / umount** — *Attach/detach filesystems.*

- **Use when:** Working with removable disks, recovery, or manual mounts.

```bash
sudo mount /dev/sdb1 /mnt/data
sudo umount /mnt/data
```

**findmnt** — *Inspect mounts and verify `/etc/fstab`.*

- **Use when:** Troubleshooting boot mount failures and fstab errors.

```bash
sudo findmnt --verify
```

---

