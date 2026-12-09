### Navigation & File Ops

#### Learning objectives

- Resolve absolute and relative paths, inspect file types and inode identity.
- Create, copy, rename, link and locate files safely inside a workspace.
- Verify a backup or archive without overwriting unrelated data.

#### Inspect

pwd prints the working directory; pwd -P resolves physical directory links. ls lists directory entries; -a includes hidden names, -l shows metadata and -h formats sizes. stat exposes file metadata, inode and link count; file uses content signatures, not just extensions. Inspect before any mutation. Accessing a directory entry may require search permission on every parent.

```bash
lab=$(mktemp -d)
cd "$lab" || exit 1
mkdir -p project/config project/logs
printf 'port=8080\n' > project/config/app.conf
touch project/.hidden
pwd
pwd -P
ls -lah project
stat project/config/app.conf
file project/config/app.conf
cd project/config
pwd
cd ../..
```

Expected: directories and a small text configuration file. Relative names depend on the current working directory; a leading slash begins from the process's visible root. A filename beginning with a dot is hidden by listing convention, not by security policy.

#### Pathnames, links and metadata

A directory maps names to filesystem objects. A regular file's inode stores metadata and references to its contents; inode numbers are meaningful within a filesystem. Hard links are multiple names for the same inode, usually on one filesystem. A symbolic link stores a target pathname and may become dangling. Changing a target via one hard link affects the same object; deleting one name does not necessarily delete its data. Modification time tracks content changes; ctime records inode metadata changes, not creation time. Birth time may be unavailable.

```bash
cd "$lab" || exit 1
ln project/config/app.conf project/config/app-hard.conf
ln -s config/app.conf project/current.conf
ls -li project/config
ls -l project/current.conf
readlink project/current.conf
stat -c '%d %i %h %n' project/config/app.conf project/config/app-hard.conf
stat -L project/current.conf
```

Expected: the hard-link pair has identical device/inode and link count at least two; the symlink resolves to the target. A relative symbolic link is interpreted relative to the link's containing directory.

#### Create, rename and remove within scope

mkdir creates directories; touch creates an absent file or changes timestamps. mv renames within one filesystem and can become copy-and-remove across filesystems. rm removes names; it is not a recycle bin. Avoid recursive deletion in beginner labs. Use -- for supported utilities when a name might start with a dash. Verify the target directory first.

```bash
cd "$lab" || exit 1
mkdir project/scratch
touch -- 'project/scratch/-draft'
mv -i -- 'project/scratch/-draft' project/scratch/draft.txt
ls -l -- project/scratch/draft.txt
rm -i -- project/scratch/draft.txt
rmdir project/scratch
```

Answer y to the interactive removal prompt only if the displayed path is your test file. If you decline, rmdir fails because the directory is not empty. This is an intentional safety control, not an error to force past.

#### Search

find walks a selected tree; quote its patterns so Bash does not expand them prematurely. -type f selects regular files, -name matches basenames, -mtime counts completed 24-hour periods (not calendar days), and -mmin works in minutes. Prefer a bounded search root. Searching /etc or /var/log is read-only but may hit inaccessible files; an omitted permission error means incomplete coverage, not absence of files.

```bash
find "$lab/project" -type f -name '*.conf' -print
find "$lab/project" -type f -mmin -60 -print
find /etc -type f -name '*.conf' -print | head -n 10
find /var/log -type f -mtime -1 -print
```

Do not use find -delete on a broad or unverified path. For automated filename handling, use NUL-delimited find -print0 with a compatible consumer; whitespace and newline are valid filename characters.

#### Copy / sync

cp copies file contents; -a requests archive-like preservation. Ownership, hard-link, ACL and extended attribute preservation depend on the tool, permissions and destination filesystem. rsync is useful for differential copies. Its source trailing slash changes whether the directory itself or its contents are copied. Preview changes and avoid --delete unless removal is explicitly part of the plan. rsync may require installation.

```bash
cd "$lab" || exit 1
mkdir -p backup
cp -av project/config/. backup/
cmp project/config/app.conf backup/app.conf
rsync -an --itemize-changes project/config/ backup/
rsync -a --itemize-changes project/config/ backup/
rsync -an --itemize-changes project/config/ backup/
```

Expected: cmp succeeds silently and a repeat dry-run has no unexpected changes. For GNU/Linux filesystems with appropriate privileges, rsync -aHAX additionally requests hard links, ACLs and extended attributes; verify preservation rather than assuming it. The original -aHAX --info=progress2 pattern is useful for larger authorized copies but is not required for this small lab.

#### Archive

tar bundles multiple files; gzip compression can reduce size. Creating an archive is not equivalent to proving a restore. Archive relative paths from a known root; list entries before extraction, restore into an empty directory, and avoid restoring untrusted archives as root.

```bash
cd "$lab" || exit 1
tar -czf project.tgz project
tar -tzf project.tgz
mkdir restored
tar -xzf project.tgz -C restored
cmp project/config/app.conf restored/project/config/app.conf
sha256sum project.tgz
```

Expected: project-relative archive entries, a verified identical restored configuration and an archive digest. Digest alone does not prove a usable backup. In production, consider application consistency, permissions, encryption and retention.

#### Independent lab — prove a restore

Create a new nested directory with a file whose name contains a space. Record its content and mode, copy it, create an archive, extract into a separate directory, and compare source/restored bytes and mode. Keep your archive and observations. Pass if no existing files outside the workspace were changed and the restored file matches the required attributes.

#### Knowledge checks

1. Does a symlink share an inode with its target? 2. Why quote a find pattern? 3. What changes if the rsync source has a trailing slash? 4. Does successful archive creation prove recovery?

Answer key: no; prevent shell glob expansion; copy contents rather than the containing directory; no, test a restore.

#### Primary references

[GNU Coreutils manual](https://www.gnu.org/software/coreutils/manual/coreutils.html) · [GNU Findutils manual](https://www.gnu.org/software/findutils/manual/html_mono/find.html) · [GNU tar manual](https://www.gnu.org/software/tar/manual/html_node/index.html) · [rsync manual](https://download.samba.org/pub/rsync/rsync.1) · [path_resolution(7)](https://man7.org/linux/man-pages/man7/path_resolution.7.html).
