### Networking (ops + troubleshooting)

#### Addresses / routes

**ip** — *Modern network interface + routing tool.*

- **Use when:** You need to validate IPs, gateways, and routes.

```bash
ip a
ip r
```

#### Listening sockets

**ss** — *Inspect listening ports and owning processes.*

- **Use when:** You need to confirm a service is bound to the right port/interface.

```bash
ss -lntp
ss -lunp
```

#### Connectivity

**ping** — *Basic reachability.*

- **Use when:** You need a fast check for packet loss and connectivity.

```bash
ping -c 3 8.8.8.8
```

**traceroute** — *Path analysis.*

- **Use when:** You suspect routing issues or where connectivity breaks.

```bash
traceroute 1.1.1.1
```

**curl** — *HTTP(S) requests and headers.*

- **Use when:** Testing endpoints, checking redirects/TLS, or doing quick API calls.

```bash
curl -I https://example.com
```

#### DNS

**resolvectl** — *Resolver status and DNS troubleshooting (systemd-resolved).*

- **Use when:** DNS fails and you need to confirm upstream servers and search domains.

```bash
resolvectl status
```

**getent** — *Query NSS (DNS, files, LDAP) consistently.*

- **Use when:** You want the same name resolution path applications use.

```bash
getent hosts example.com
```

---

