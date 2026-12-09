### Troubleshooting playbook (fast)

1. **Confirm symptoms** (what fails, when, and for whom).
2. **Service health**

```bash
systemctl status <service>
```

1. **Logs**

```bash
journalctl -u <service> -n 200 --no-pager
```

1. **Ports**

```bash
ss -lntp | grep <port>
```

1. **Disk + permissions** (`df -hT`, `ls -l`, `stat`).

---

