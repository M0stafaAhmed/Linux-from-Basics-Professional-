### Text Processing (logs + configs)

#### View and follow

**less** — *Interactive file viewer (safe for huge logs).*

- **Use when:** You need to read long files without loading everything into an editor.

```bash
less /var/log/syslog
```

**tail** — *Show last lines (and follow updates with `-f`).*

- **Use when:** You are watching logs during a restart, deployment, or login test.

```bash
sudo tail -n 200 -f /var/log/auth.log
```

#### Search

**grep** — *Search text using patterns.*

- **Use when:** You are hunting config directives, error strings, IPs, usernames, or request paths.

```bash
grep -RIn "Listen" /etc/apache2/
grep -RIn -C 2 "error" /var/log/
```

#### Quick parsing

**awk** — *Field-oriented text processing.*

- **Use when:** You need to extract columns from command output quickly (logs, CSV-ish text, `ps`, etc.).

```bash
awk '{print $1}' file
```

**sed** — *Stream editor (search/replace).*

- **Use when:** You need quick, repeatable replacements (and you understand the blast radius).

```bash
sed -i 's/old/new/g' file
```

---

