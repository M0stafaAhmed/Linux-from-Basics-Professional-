### Packages (Debian/Ubuntu)

**apt update/install/remove** — *Package management.*

- **Use when:** Installing software, patching, or removing services cleanly.

```bash
sudo apt update
sudo apt install -y nginx
sudo apt remove --purge nginx
```

**apt-cache policy** — *See available versions and installed version.*

- **Use when:** You need to understand why a package version is pinned or not updating.

```bash
apt-cache policy nginx
```

---

