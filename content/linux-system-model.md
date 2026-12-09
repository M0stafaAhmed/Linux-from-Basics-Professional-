### Linux System Model

#### Learning objectives

- Explain the boundary between kernel, userspace, shell and applications.
- Identify distribution, kernel, architecture, init process and isolation context.
- Map common administrative questions to filesystem locations and evidence sources.

#### From hardware to command execution

Hardware and firmware initialize the machine. A bootloader commonly loads a kernel and an initial RAM filesystem. The kernel initializes devices and mounts or hands off to the root filesystem. Userspace starts an init process (often systemd on general-purpose Debian-family installations), then services and login sessions. A shell is a userspace program, not the kernel. A distribution combines kernel packages, utilities, libraries, package management, policy and documentation. Containers often share a host kernel and may not run a full init system; their visible resources can differ from the physical machine.

```bash
uname -srmo
cat /etc/os-release
getconf LONG_BIT
ps -p 1 -o pid,comm,args
printf 'Shell process: %s\n' "$$"
ps -p "$$" -o pid,ppid,comm
cat /proc/version
```

Expected: kernel and distribution values need not have the same version. PID 1 may be systemd, an init wrapper or a workload. Do not infer the distribution from uname alone. getconf LONG_BIT describes the running userspace environment, not necessarily every capability of the CPU.

#### Kernel interfaces and isolation

The kernel schedules tasks, manages memory, enforces access controls and mediates devices, files and network connections through system calls. Libraries wrap many system calls. A program may run without root yet still ask the kernel to open a file; the kernel evaluates the credentials and path. Namespaces alter what processes see; control groups constrain or account for resources. Neither a container nor a virtual machine is identified reliably by a single command in every environment.

```bash
ls -ld /proc /sys /dev /run
cat /proc/self/status | head -n 12
readlink /proc/self/ns/mnt
cat /proc/self/cgroup
findmnt -T /
```

Interpretation: procfs is a kernel-generated view, sysfs exposes kernel objects, /dev exposes device interfaces and /run holds volatile runtime state. These views can be restricted or virtualized. Do not write to their control files merely to explore.

#### Filesystem hierarchy — an operational map

- Root (/) is the start of the visible absolute pathname hierarchy, not root's home directory.
- /etc contains host configuration; inspect a service's effective configuration before editing.
- /usr contains most installed programs and libraries; merged-/usr distributions may link /bin, /sbin and /lib there.
- /var holds changing persistent data such as logs, caches and application state; exact locations vary.
- /home holds ordinary home directories by convention; /root is usually the privileged user's home.
- /run holds runtime state; /tmp contains temporary files subject to cleanup policies; never treat it as durable storage.
- /boot contains boot-related files; /proc and /sys are kernel interfaces; /dev includes device nodes.
- /opt and /usr/local may contain separately installed or locally managed software; follow local policy.

```bash
ls -ld / /etc /usr /var /home /root /run /tmp /boot /opt /usr/local
readlink /bin
findmnt -T /tmp
df -hT / /tmp
ls -ld /var/log /var/lib
```

Expected: directory types, links, backing mounts and filesystem capacity; /bin may not be a symlink on every installation. df reports a filesystem, not the size of a directory.

#### Worked case: where would you look?

A service reports that it cannot read its config. Begin with the service's configured path, inspect the path and permissions under /etc, verify effective service identity, then read the relevant logs. A write failure could instead involve the filesystem backing /var, a full inode table or a read-only mount. The same symptom may have multiple causes. Do not restart as a diagnostic substitute for evidence.

#### Independent lab — host profile

```bash
lab=$(mktemp -d)
{
  uname -srmo
  cat /etc/os-release
  ps -p 1 -o pid,comm
  findmnt -T /
  df -hT /
} > "$lab/host-profile.txt"
test -s "$lab/host-profile.txt"
wc -l "$lab/host-profile.txt"
printf 'Report: %s\n' "$lab/host-profile.txt"
```

Pass: explain each observation, distinguish kernel and distribution, and identify the backing root mount. Outputs are host-specific; the report is local and may contain system details. Do not publish it without review.

#### Knowledge checks

1. Why can uname report a different version from /etc/os-release? 2. Why might PID 1 not be systemd? 3. Where would you investigate volatile socket state versus persistent logs?

Answer key: kernel and distribution are separate release layers; different init systems or isolation contexts change PID 1; runtime state often lives in /run and persistent logs commonly under /var/log or the journal, subject to configuration.

#### Primary references

[Filesystem Hierarchy Standard](https://specifications.freedesktop.org/fhs/latest/) · [Debian filesystem hierarchy](https://www.debian.org/doc/manuals/debian-handbook/sect.filesystem-hierarchy.en.html) · [path_resolution(7)](https://man7.org/linux/man-pages/man7/path_resolution.7.html) · [Linux kernel documentation](https://docs.kernel.org/).
