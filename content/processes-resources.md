### Processes & Resources

#### Process triage

**ps** — *Process list snapshot.*

- **Use when:** You need to see what’s running, CPU/mem hogs, or command lines.

```bash
ps aux --sort=-%cpu | head
```

**pgrep** — *Find process IDs by name/pattern.*

- **Use when:** You want to script checks or quickly locate a daemon’s PID.

```bash
pgrep -a sshd
```

**lsof** — *List open files and network sockets.*

- **Use when:** A port is “already in use” or you need to know which process owns a connection.

```bash
sudo lsof -i -P -n | head
```

#### Signals

**kill** — *Send a signal to a PID.*

- **Use when:** You need to stop a specific process cleanly (TERM) or forcefully (KILL).

```bash
kill -TERM 1234
```

**pkill** — *Send a signal by process name/pattern.*

- **Use when:** You need to terminate a family of processes (be careful with patterns).

```bash
pkill -f "python3.*http.server"
```

#### Resource snapshot

**free** — *Memory usage.*

- **Use when:** You suspect OOM, swapping, or memory pressure.

```bash
free -h
```

**uptime** — *Load averages + uptime.*

- **Use when:** You want a quick “is this host overloaded” signal.

```bash
uptime
```

**vmstat** — *CPU, memory, IO overview over time.*

- **Use when:** You need quick visibility into IO wait, runnable processes, and swap activity.

```bash
vmstat 1 5
```

---

