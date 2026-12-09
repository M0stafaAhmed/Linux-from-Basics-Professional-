### Conventions

#### Start here — working safely

This course is a practical Linux Admin I → Linux Admin II learning path. Phase 3 teaches the foundations; later modules are reference material that will be expanded separately. Commands are demonstrations, not instructions to change an unfamiliar production system. Start in a disposable VM with a normal user, a snapshot, and no valuable files. Use Bash and GNU utilities for these labs. Debian, Ubuntu and Kali are the primary examples; other distributions can differ in packages, init systems, log locations and defaults.

#### Learning objectives

- Identify the active shell, user and operating-system version.
- Distinguish inspection from mutation, and predict command side effects.
- Find the applicable manual section; record and verify results.

#### Lab workspace

Run each labelled lab in a fresh Bash shell. A command block is not necessarily safe to run on an arbitrary host; read its surrounding explanation. Commands containing example paths, usernames or PIDs are templates, not literal targets. Each lab uses its own temporary directory and leaves artifacts there for review unless it explicitly removes its own test objects.

```bash
bash --version | head -n 1
id
uname -sr
cat /etc/os-release
lab=$(mktemp -d)
printf 'Lab directory: %s\n' "$lab"
cd "$lab" || exit 1
pwd
```

Expected: a Bash version, your real identity, kernel and distribution metadata, then a newly created directory. If running as UID 0, switch to a normal user for permission exercises; root can bypass many discretionary restrictions. Do not paste sensitive environment output into public reports.

#### Reading commands and documentation

A command has a name, options and operands. Options are program-specific, not universal; GNU long options often make scripts easier to review. A double dash can terminate options in utilities that support it. Manual section 1 describes commands; section 2 system calls; section 5 file formats; section 7 conventions; section 8 administration.

```bash
type printf
command -v bash
help cd
man 1 ls
man 5 passwd
man 7 signal
```

Use q to leave a manual pager. Builtins such as cd and Bash's printf may differ from standalone executables. If the relevant manual is missing, install documentation through the distribution's approved package process or consult its official documentation. Do not assume an internet example matches the installed version.

#### Inspect → plan → change → verify → recover

- Inspect: collect current state and scope; record the actual user, working directory and target.
- Plan: explain the expected change and a negative test; check authorization, dependencies and backup.
- Change: choose the narrowest reversible operation; do not introduce unrelated changes.
- Verify: repeat the original observation and test a nearby case that should remain unchanged.
- Recover: restore the known-good state if verification fails; retain useful evidence.

Commands that require elevated permissions use sudo in this reference. Do not prefix every failed command with sudo. Establish why it failed first. Prefer an inspect-first service workflow: systemctl status → journalctl -u → config check → restart/reload only when appropriate.

#### Practice and checks

Task: create a fresh workspace, identify your effective identity and locate the documentation for a command you do not know. Record what you expect before you run it. Pass if your evidence identifies the actual path, UID and tool documentation, and no system configuration changed.

Self-check: (1) Does a successful exit status prove the intended result? (2) Is $ in a shell prompt part of a command? (3) Should you use root for ordinary file exercises?

Answer key: (1) No; verify resulting state. (2) No; it is generally a prompt convention. (3) No; use least privilege.

#### Primary references

[Bash manual](https://www.gnu.org/software/bash/manual/bash.html) · [Debian Administrator's Handbook](https://www.debian.org/doc/manuals/debian-handbook/) · local man and help output.
