### systemd (Linux Admin II core)

#### Services

**systemctl status/start/restart/reload/enable** — *Manage services.*

- **Use when:** You are operating daemons and want consistent service control.

```bash
sudo systemctl status nginx
sudo systemctl start nginx
sudo systemctl enable --now nginx
sudo systemctl restart nginx
sudo systemctl reload nginx
```

#### Unit discovery

**systemctl list-units / list-unit-files** — *Discover what is running/enabled.*

- **Use when:** You are inventorying services or checking boot persistence.

```bash
systemctl list-units --type=service --state=running
systemctl list-unit-files | grep enabled
```

#### Logs

**journalctl** — *Query logs (by boot, by unit, follow mode).*

- **Use when:** Debugging service failures, restarts, config issues, or boot problems.

```bash
journalctl -b
journalctl -u nginx --since "today"
journalctl -u nginx -f
```

---

