### Navigation & File Ops

#### Inspect

**pwd** — *Print working directory.*

- **Use when:** You need to confirm where you are before editing configs, running scripts, or writing output files.

```bash
pwd
```

**ls** — *List directory contents.*

- **Use when:** You want a quick inventory of files, permissions, sizes, and hidden entries.

```bash
ls -lah
```

**stat** — *Show detailed file metadata (mode, owner, timestamps).*

- **Use when:** You are debugging permissions, ownership, or “why didn’t this change apply” issues.

```bash
stat file
```

**file** — *Detect file type by content.*

- **Use when:** You are not sure if something is text, a binary, a compressed archive, or a certificate/key.

```bash
file file
```

#### Search

**find** — *Search the filesystem with powerful filters.*

- **Use when:** You need to locate configs, logs, keys, or recently modified files.

```bash
find /etc -type f -name "*.conf"
find /var/log -type f -mtime -1 -print
```

#### Copy / sync

**cp** — *Copy files/directories.*

- **Use when:** You are making a quick backup before editing, or copying a known-small set of files.

```bash
cp -av src/ dst/
```

**rsync** — *Efficient, reliable copy/sync (supports resume + attributes).*

- **Use when:** You are copying lots of data, syncing between servers, preserving permissions, or doing “backup-like” copies.

```bash
rsync -aHAX --info=progress2 src/ dst/
```

#### Archive

**tar** — *Create/extract archives (often with gzip).*

- **Use when:** You want to bundle directories for backup, transfer, or snapshotting `/etc` before changes.

```bash
tar -czf backup_etc.tgz /etc
#### Archive & Compression
tar -tzf backup_etc.tgz | head
```

---

