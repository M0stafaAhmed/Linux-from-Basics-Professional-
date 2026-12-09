### Security & Access

#### SSH

**ssh-keygen** — *Generate SSH keys.*

- **Use when:** You want key-based auth instead of passwords.

```bash
ssh-keygen -t ed25519 -C "admin"
```

**ssh** — *Remote login / command execution.*

- **Use when:** Admin access, jumping into a host, or running remote tasks.

```bash
ssh -i ~/.ssh/id_ed25519 user@host
```

#### sudo

**sudo -l** — *Show allowed commands for the current user.*

- **Use when:** Checking privileges and debugging permission issues.

```bash
sudo -l
```

##### Interactive practice — Sudoers Rule Explorer

After reviewing users, groups, file permissions and `sudo -l`, open the [Sudoers Rule Explorer](../tools/sudoers-rule-explorer.html) (download the HTML or serve this repository locally; GitHub's file viewer does not execute it).

- **Learning objective:** Identify who may run which command, on which host, under which user/group identity, with which tags; recognize unsafe broad grants.
- **Practice:** Inspect the five rule components, work through the examples, then attempt the interpretation exercise before revealing its feedback.
- **Verify:** Consult `man sudoers` and `man visudo`; check syntax with `visudo -c` and validate allowed and denied operations in a disposable authorized lab. The explorer does not evaluate effective policy or execute commands. Syntax checks alone do not prove least privilege.

See [Users, Groups, and Permissions](./users-groups-permissions.md#users-groups-and-permissions) for prerequisites and [sudoers(5)](https://man7.org/linux/man-pages/man5/sudoers.5.html) for authoritative semantics.

#### Firewall

**ufw** — *Simple firewall management.*

- **Use when:** You need quick host firewall rules without writing raw nftables rules.

```bash
sudo ufw status verbose
sudo ufw allow 22/tcp
```

---

