### Processes & Resources

#### Learning objectives

- Identify a task by PID, parent, command, owner and state.
- Distinguish process lifetime, job control, signals and service supervision.
- Read resource snapshots and time-series data; form and test a diagnostic hypothesis.

#### Process triage

A program is executable code; a process is a running instance with identity, memory, open descriptors and execution state. Threads share many process resources. PID and PPID identify a task and parent at a moment in time; PIDs can be reused. ps is a snapshot, top is an interactive monitor, pgrep locates matching process names or command lines, and lsof lists accessible open files/sockets. Restrict process searches to the intended user and workload.

```bash
ps -p "$$" -o pid,ppid,user,stat,etime,comm,args
ps aux --sort=-%cpu | head -n 8
ps -eo pid,ppid,user,stat,%cpu,%mem,comm --sort=-%mem | head -n 8
pgrep -a -x bash
if command -v lsof >/dev/null; then
  lsof -p "$$" | head -n 10
fi
```

Expected: current shell and process snapshots. ps %CPU is often a lifetime average, not instantaneous CPU utilization. RSS includes shared resident pages and cannot be summed as unique physical usage. lsof and /proc visibility depend on permission and namespace. No matching process from pgrep is not necessarily an error.

#### Process state and resource ownership

- R: running or runnable; S: interruptible sleep; D: uninterruptible sleep, commonly waiting for I/O; T: stopped or traced; Z: terminated but not yet reaped.
- A zombie has already exited; its parent must reap its status. Killing the zombie is not a remedy.
- Open file descriptors can keep a deleted file's storage allocated. Inspect the process and service before deciding on recovery.
- Foreground and background jobs are shell concepts; a service manager controls service lifecycle across sessions.

```bash
sleep 120 &
demo_pid=$!
ps -p "$demo_pid" -o pid,ppid,user,stat,comm
ls -l "/proc/$demo_pid/fd"
jobs -l
kill -STOP "$demo_pid"
ps -p "$demo_pid" -o pid,stat,comm
kill -CONT "$demo_pid"
kill -TERM "$demo_pid"
wait "$demo_pid"
rc=$?
printf 'wait status: %s\n' "$rc"
```

Expected: the newly created sleep process stops and resumes; TERM terminates it, commonly giving Bash wait status 143 (128 + 15). A race or environment restriction can affect observations; inspect errors. Do not reuse this variable in a later unrelated session.

#### Signals

kill sends a signal, not necessarily termination. TERM requests normal termination and can be handled or ignored. INT usually represents terminal interruption; HUP behavior is application-specific, not universally reload. KILL and STOP cannot be caught or ignored. SIGKILL prevents application cleanup and may not immediately remove a task blocked in uninterruptible kernel work. Use a service manager to stop managed services when appropriate.

Before sending a signal, identify the exact owner, command, start time and purpose, and confirm authorization. Avoid pkill -f on broad patterns; a full-command-line match may include unintended jobs. Use pgrep to inspect candidates, then target a known test process. Never send arbitrary example PIDs to kill.

```bash
sleep 60 &
target=$!
ps -p "$target" -o pid,user,lstart,comm
kill -TERM "$target"
wait "$target"
printf 'Exit status: %s\n' "$?"
```

#### Resource snapshot

free reports memory accounting; available estimates capacity for new workloads without swapping, not merely completely unused RAM. Page cache can be reclaimed. Swap usage alone does not demonstrate active memory pressure. uptime reports load averages across 1, 5 and 15 minutes; Linux load includes runnable and uninterruptible tasks, and is not a CPU percentage.

```bash
free -h
grep -E '^(MemTotal|MemFree|MemAvailable|SwapTotal|SwapFree):' /proc/meminfo
uptime
getconf _NPROCESSORS_ONLN
vmstat 1 5
```

Expected: memory fields, CPU count and five vmstat rows. In typical procps vmstat, the first report includes averages since boot; later rows describe sampling intervals. r is runnable work; b blocked tasks; si/so swap activity; bi/bo block I/O; us/sy/id/wa are CPU time categories. Read headings and units for your installed version. Containers can expose host-wide counts or limits that differ from the workload's entitlement.

#### Diagnose using multiple observations

- CPU pressure hypothesis: compare runnable tasks, CPU use and effective CPU allocation over time; inspect the responsible process.
- Memory pressure hypothesis: compare available memory, repeated swap-in/out, application behavior and OOM evidence; do not clear caches as a reflex.
- I/O pressure hypothesis: compare blocked tasks, I/O counters and device/service evidence. I/O wait by itself is not a device diagnosis.
- Do not infer causation from one sample. Establish a baseline, identify the workload and repeat a bounded measurement.

#### Independent lab — capture and validate a bounded observation

```bash
lab=$(mktemp -d)
date -u > "$lab/time.txt"
free -h > "$lab/memory.txt"
uptime > "$lab/load.txt"
vmstat 1 3 > "$lab/samples.txt"
test -s "$lab/memory.txt" && test -s "$lab/samples.txt" &&
  printf 'PASS: observations captured\n'
printf 'Evidence: %s\n' "$lab"
```

Pass: explain available memory versus free, interpret the three intervals correctly, distinguish host measurements from container limits, and write one hypothesis with a next check. Do not intentionally stress a shared system.

#### Knowledge checks

1. Can load average be high while CPU utilization is not saturated? 2. Does a zombie consume CPU like a running process? 3. Why send TERM before KILL? 4. Why not compare the first vmstat row directly with interval rows?

Answer key: yes, blocked work can contribute; no, it is an exited task awaiting reaping; TERM allows application cleanup when handled; first-row time basis differs.

#### Primary references

[signal(7)](https://man7.org/linux/man-pages/man7/signal.7.html) · [free(1)](https://man7.org/linux/man-pages/man1/free.1.html) · [vmstat(8)](https://man7.org/linux/man-pages/man8/vmstat.8.html) · [uptime(1)](https://man7.org/linux/man-pages/man1/uptime.1.html) · local man ps, pgrep and lsof.
