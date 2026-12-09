### Users, Groups, and Permissions

#### Identity

**id** — *Show UID/GID and groups.*

- **Use when:** Permissions fail and you need to confirm group membership.

```bash
id
```

**whoami** — *Print the effective user name.*

- **Use when:** You want to verify whether you are root or which account is active.

```bash
whoami
```

**groups** — *Show a user’s groups.*

- **Use when:** Access depends on group membership (e.g., `docker`, `sudo`, app-specific groups).

```bash
groups
```

#### Create / manage

**useradd** — *Create a user (low-level tool).*

- **Use when:** You are provisioning local accounts on servers.

```bash
sudo useradd -m -s /bin/bash alice
```

**passwd** — *Set or change a password.*

- **Use when:** You need to set initial credentials or reset access.

```bash
sudo passwd alice
```

**usermod** — *Modify user account properties.*

- **Use when:** You need to add users to groups (common) or change login shell/home.

```bash
sudo usermod -aG sudo alice
```

#### Permissions

**chmod** — *Change file mode bits.*

- **Use when:** Scripts are not executable, private keys are too open, or you need sane defaults on app dirs.

```bash
chmod 640 file
chmod -R u=rwX,g=rX,o= dir/
```

**chown** — *Change owner/group.*

- **Use when:** Services cannot read/write because files belong to the wrong user (very common after copying).

```bash
sudo chown -R root:root /etc/someapp/
```

**find (SUID/SGID audit)** — *Locate special-permission files.*

- **Use when:** You are auditing for privilege escalation paths or hardening.

```bash
find / -perm -4000 -type f 2>/dev/null
find / -perm -2000 -type f 2>/dev/null
```

---

