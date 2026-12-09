### Users, Groups, and Permissions

#### Learning objectives

- Interpret UID, GID, supplementary groups and account databases.
- Predict discretionary access for regular files and directories; distinguish modes, umask and ACLs.
- Create narrowly scoped permissions, verify both allowed and denied behavior and avoid broad privilege changes.

#### Identity

Linux identifies users and groups by numeric IDs. Usernames are resolved through Name Service Switch (NSS), which may include local files or remote identity providers. UID 0 is traditionally privileged, but capabilities, namespaces and mandatory access controls also matter. Real and effective identities can differ. Processes inherit credentials, and group changes may not affect an existing session until new credentials are established.

```bash
id
id -u
id -un
whoami
groups
getent passwd "$(id -un)"
getent group "$(id -gn)"
grep -E '^(Uid|Gid|Groups):' /proc/self/status
```

Expected: numeric and named identities and the current primary/supplementary groups. getent reflects configured NSS; it is not necessarily equivalent to reading /etc/passwd. /etc/passwd stores account metadata, /etc/group group mappings, and /etc/shadow restricted password information. Do not read or share password hashes for this lesson.

#### Create / manage

Account creation is a system mutation. The following is a supervised disposable-VM exercise only, not part of the unprivileged automated labs. Confirm names are unused, record a snapshot, inspect the distribution's useradd defaults and do not grant sudo or privileged groups for a simple account test. Some systems use adduser as a higher-level front end.

```bash
# Disposable VM only; check both lookups return no existing entry first.
getent passwd linuxlab_demo
getent group linuxlab_readers
# After confirming both names are absent and you have authorization:
# sudo groupadd linuxlab_readers
# sudo useradd -m -s /bin/bash linuxlab_demo
# sudo passwd linuxlab_demo
# sudo usermod -aG linuxlab_readers linuxlab_demo
# id linuxlab_demo
```

The modifying commands are commented deliberately. Run individually only in your own disposable VM after checking names, and avoid a password copied from examples. usermod -aG appends supplementary group membership; -G without -a can remove existing supplementary groups. A new login may be required. Never add someone to sudo, wheel or docker as a routine permission fix; these groups can confer substantial privilege. Restore the VM snapshot after the exercise rather than deleting an account of uncertain ownership.

#### Permissions

Mode bits are interpreted for owner, group and others. Read = 4, write = 2, execute = 1; 640 means owner read/write, group read, others none. For regular files, read means read bytes, write means modify bytes, execute requests execution subject to other policy. For directories, read lists names, write changes directory entries, and execute permits traversal/search. Removing a file is governed largely by its parent directory and sticky-bit rules, not simply its file write bit. The kernel uses the applicable permission class and ACL rules, not a union of all three mode classes.

```bash
lab=$(mktemp -d)
cd "$lab" || exit 1
printf 'private data\n' > report.txt
chmod 640 report.txt
stat -c '%a %A %U %G %n' report.txt
chmod u=rw,g=r,o= report.txt
stat -c '%a %A %n' report.txt
mkdir shared
chmod 750 shared
ls -ld shared
```

Expected: 640 (-rw-r-----) for the file, 750 (drwxr-x---) for the directory. Recursive chmod can remove required execute/search permissions; use a deliberate file/directory distinction. Capital X in a symbolic recursive mode sets execute/search on directories and on files already executable, unlike lowercase x.

```bash
cd "$lab" || exit 1
touch shared/document.txt
chmod 640 shared/document.txt
chmod -R u=rwX,g=rX,o= shared
stat -c '%a %n' shared shared/document.txt
```

Expected: directory 750 and non-executable document 640. chown changes ownership, typically requiring privileged authority when transferring to another user. chgrp changes group subject to policy and membership. Inspect with stat and namei -l; do not recursively assign root ownership to arbitrary trees.

```bash
id -gn
chgrp -- "$(id -gn)" report.txt
stat -c '%a %U %G %n' report.txt
namei -l "$lab/report.txt"
# Template only for an authorized exact path:
# sudo chown root:root /path/to/approved-file
```

#### Default permissions and umask

Creation modes are requested by the program and filtered by umask (and potentially default ACLs). Common requested modes are 666 for ordinary files and 777 for directories; umask 027 typically produces 640 and 750 respectively. Umask does not change existing files. Use a subshell to limit the effect to the demonstration.

```bash
(
  umask 027
  d=$(mktemp -d)
  touch "$d/newfile"
  mkdir "$d/newdir"
  stat -c '%a %n' "$d/newfile" "$d/newdir"
)
```

Expected on a filesystem with ordinary mode semantics and no overriding default ACL: file 640, directory 750. mktemp itself uses restrictive creation modes, so do not infer ordinary default modes from the temporary root.

#### Special bits and additional enforcement

Set-user-ID on an executable can change effective identity on execution, subject to restrictions; set-group-ID can affect effective group, and on directories commonly makes new entries inherit the directory group. Sticky bit on a shared directory restricts removal/rename by non-owners under the applicable policy. Do not create setuid executables as a beginner exercise. ACLs can grant named users/groups beyond simple modes; the ACL mask limits effective rights for named users and group entries. Mandatory access controls, mount options and capabilities may further constrain access.

```bash
find "$lab" -type f -perm -4000 -print
find "$lab" -type f -perm -2000 -print
ls -ld /tmp
if command -v getfacl >/dev/null; then
  getfacl -p "$lab/report.txt"
fi
```

Expected: normally no special-bit files in this lab; /tmp commonly shows a trailing t but check the actual host. Inventory authorized system paths separately; suppressed permission errors mean incomplete coverage. Do not exploit or alter special permissions merely because they are present.

#### Independent lab — positive and negative access tests

Use a non-root user and a fresh temporary directory. The test deliberately removes your own read permission from a disposable file, then restores it. It does not modify another account or any system directory.

```bash
lab=$(mktemp -d)
cd "$lab" || exit 1
test "$(id -u)" -ne 0 || { printf 'Use a non-root shell\n'; exit 1; }
printf 'sample\n' > private.txt
chmod 600 private.txt
cat private.txt
chmod 200 private.txt
if cat private.txt > denied-output.txt 2> denied-error.txt; then
  printf 'FAIL: read unexpectedly succeeded\n'
else
  printf 'PASS: read denied\n'
fi
chmod 600 private.txt
test "$(cat private.txt)" = sample && printf 'PASS: recovery\n'
stat -c '%a %n' private.txt
```

Pass: the positive read succeeds, denied read fails, mode is restored to 600 and contents remain sample. An unexpectedly successful read indicates different credentials or policy; investigate rather than marking a pass. File write permission does not imply read permission.

#### Knowledge checks

1. What does directory execute mean? 2. Does chmod 777 solve an ACL or read-only mount issue safely? 3. What mode usually results from umask 027 and requested 666? 4. Why might a new group not be visible in your existing session?

Answer key: directory traversal; no, diagnose the effective policy; 640; existing process credentials persist until refreshed.

#### Next step and primary references

[Sudo lesson](./security-access.md#sudo) · [GNU Coreutils file permissions](https://www.gnu.org/software/coreutils/manual/html_node/File-permissions.html) · [credentials(7)](https://man7.org/linux/man-pages/man7/credentials.7.html) · [path_resolution(7)](https://man7.org/linux/man-pages/man7/path_resolution.7.html) · local man 5 passwd, man 8 usermod, man 5 acl.
