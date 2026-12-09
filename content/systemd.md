### systemd (Linux Admin II core)

#### Learning objectives

- Separate installed, loaded, active, enabled and ready states.
- Explain dependency and ordering relationships, unit precedence and controlled changes.
- Diagnose a failing unit, validate its configuration and recover without unrelated service changes.

#### Services

systemd is a service and resource manager on many Linux distributions, not a prerequisite of the Linux kernel. Units represent services, sockets, timers, mounts, targets and other resources. A service may be active without being enabled, enabled without running, or static without an enable action. Active does not prove that an application responds correctly. On Debian-family systems service names commonly include nginx.service and ssh.service; other installations differ.

```bash
ps -p 1 -o pid,comm,args
systemctl --version
systemctl status nginx.service --no-pager
systemctl is-active nginx.service
systemctl is-enabled nginx.service
systemctl show nginx.service -p LoadState -p ActiveState -p SubState -p UnitFileState -p MainPID -p Result
```

Run manager queries only where the manager is available. A missing unit, failed unit, non-systemd container, or inaccessible manager is a finding, not a reason to install or start something automatically. is-active and is-enabled have separate exit statuses. Capture each immediately when scripting.

#### Unit discovery

```bash
systemctl list-units --type=service --state=running --no-pager
systemctl list-unit-files --type=service --no-pager
systemctl --failed --no-pager
systemctl cat nginx.service
systemctl show nginx.service -p FragmentPath -p DropInPaths -p ExecStart -p User -p Group
systemctl list-dependencies nginx.service
```

list-units inventories loaded units; list-unit-files lists installed unit files and their installation state. systemctl cat shows fragments and drop-ins on disk; the loaded configuration can lag until daemon-reload. Vendor units commonly reside in /usr/lib/systemd/system or /lib/systemd/system, overrides in /etc/systemd/system, and runtime overrides in /run/systemd/system. Use systemctl edit for deliberate drop-ins rather than editing vendor files. A replacement ExecStart for a non-oneshot service generally requires clearing the existing list first.

#### Dependencies and readiness

- Wants requests another unit without making its success a strict prerequisite. Requires is stronger; inspect failure and stop propagation rather than assuming permanent liveness.
- After and Before order units when both are part of the transaction; they do not independently pull units in.
- Type=simple considers the process started very early. Type=exec waits for successful exec; Type=notify requires supported readiness notification. Type=oneshot waits for the command to exit.
- Restart=on-failure can aid recovery but cannot repair invalid configuration; inspect rate limits and avoid restart storms.
- A target groups units; socket activation can start a service on demand. Verify sockets and real application behavior, not only service state.

#### Controlled service changes

Before changing a live service, establish an approved maintenance window, dependencies, a known-good configuration and an application-level check. The following uses nginx as an example only if installed in your disposable VM. Test configuration before reload. Reload is application-specific and can be asynchronous; restart interrupts the process and may disrupt clients. daemon-reload refreshes manager unit definitions, not the application's own configuration.

```bash
# Authorized VM with nginx installed:
sudo nginx -t
# After a successful check and approved change:
# sudo systemctl reload nginx.service
# sudo systemctl restart nginx.service
# sudo systemctl start nginx.service
# sudo systemctl enable --now nginx.service
# sudo systemctl daemon-reload
systemctl status nginx.service --no-pager
journalctl -u nginx.service -n 30 --no-pager
```

Do not run all commented operations in sequence. start changes current runtime; enable changes boot linkage; enable --now does both. disable alone does not stop a running service; mask blocks activation and has wider consequences. Choose the minimum action and verify its specific effect.

#### Logs

```bash
journalctl --list-boots
journalctl -b -p warning --no-pager -n 30
journalctl -u nginx.service --since "today" --no-pager
# Follow in an interactive session, then stop with Ctrl-C:
# journalctl -u nginx.service -f
```

Journal visibility and persistence vary. A missing record may reflect permissions, rotation, a different boot or a different source. The logging module covers time normalization and evidence preservation.

#### Independent lab — validate a unit without installing it

Use a fresh directory on a system with systemd-analyze and /bin/true. These files are not installed into the live manager. First verify a valid oneshot unit, then a broken variant referencing a nonexistent executable. Static verification is not proof of actual service startup.

```bash
lab=$(mktemp -d)
cd "$lab" || exit 1
cat > linuxlab-check.service <<'EOF'
[Unit]
Description=Local curriculum validation
[Service]
Type=oneshot
ExecStart=/bin/true
EOF
systemd-analyze verify "$lab/linuxlab-check.service"
sed 's@/bin/true@/nonexistent-linuxlab-command@' linuxlab-check.service > broken.service
systemd-analyze verify "$lab/broken.service"
printf 'Broken-unit status: %s\n' "$?"
```

Expected: valid unit normally verifies successfully; broken executable produces a diagnostic and nonzero status. Version-specific dependency warnings can affect results. For runtime extension use a disposable VM with an active manager, create a uniquely named user unit, check systemctl --user status and logs, then stop and remove only the unit you created. Do not claim runtime validation from static output.

#### Failure scenarios

- 203/EXEC commonly points to executable invocation failure: check the exact path, permissions, interpreter and execution restrictions.
- A rapid restart loop requires the first meaningful error and configured restart policy, not repeated manual restarts.
- Active but unreachable: verify listen address, service protocol, dependency health and network controls.
- After editing a drop-in: verify effective fields, reload the manager if necessary, validate the application and restore the specific saved override on failure.

#### Knowledge checks

1. Does enabled mean running? 2. Does After imply Requires? 3. What does daemon-reload change? 4. Does a successful start prove the endpoint works? Answer key: no; no; loaded unit definitions and dependency state; no, test application readiness.

#### Primary references

[systemd.service](https://freedesktop.org/software/systemd/man/latest/systemd.service.html) · [systemd.unit](https://freedesktop.org/software/systemd/man/latest/systemd.unit.html) · [systemctl](https://freedesktop.org/software/systemd/man/latest/systemctl.html) · [journalctl](https://freedesktop.org/software/systemd/man/latest/journalctl.html).
