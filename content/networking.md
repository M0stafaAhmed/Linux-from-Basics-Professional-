### Networking (ops + troubleshooting)

#### Learning objectives

- Distinguish link, addressing, routes, name resolution, transport and application failures.
- Explain how bind addresses, ports and routing affect reachability.
- Use a local endpoint to demonstrate positive and negative connectivity checks.

#### Addresses / routes

A network interface has link state and may have multiple IPv4/IPv6 addresses. CIDR specifies the prefix length; 192.0.2.10/24 belongs to the documentation network 192.0.2.0/24. Routing selects an outgoing path using routing tables, policy rules and destination prefixes. A default route handles destinations not matched by more-specific routes in the selected table. Link up does not prove address configuration or end-to-end reachability.

```bash
ip -br link
ip -br address
ip -4 route
ip -6 route
ip rule
ip route get 192.0.2.10
ip neigh
```

ip route get asks the kernel for a route decision; it does not send a test packet to the destination. Inspect dev, via and src. A missing route may be expected for an isolated VM. Neighbor state concerns local link-layer resolution; it does not prove remote application health. Persistent configuration is distribution-dependent: NetworkManager, systemd-networkd, Netplan or ifupdown may be involved. Do not change a remotely managed interface without out-of-band recovery.

#### Listening sockets

TCP listeners accept connection attempts; established sockets describe existing connections. UDP has different semantics and no TCP-style connection handshake. 127.0.0.1 binds IPv4 loopback; 0.0.0.0 binds all local IPv4 addresses; :: and dual-stack behavior depend on socket settings. A listening socket is not proof of external reachability. Process attribution depends on permissions.

```bash
ss -lntp
ss -lunp
ss -tn state established
ss -lnt '( sport = :8080 )'
```

Expected: host-dependent socket inventory. Use a numeric port filter to avoid substring matches and service-name ambiguity. If a service is bound only to loopback, external clients cannot normally connect directly through another interface.

#### Connectivity

Diagnose from near to far: local address and route, local listener, destination transport, TLS and application response. ICMP ping and traceroute are supporting observations, not universal reachability tests. A router can forward traffic while ignoring probes. Use only your approved destination; do not test arbitrary public hosts as part of the lab.

```bash
ping -c 3 127.0.0.1
# Replace the following documentation placeholder only with an approved endpoint:
# traceroute 192.0.2.10
# curl --connect-timeout 3 --max-time 10 -I https://approved.example
```

curl -I sends HEAD, which some applications handle differently from GET. A 401 or 403 can establish that an application responded even though authorization failed. Avoid disabling certificate verification to make a test pass; inspect identity, trust chain and time.

#### DNS

Name resolution can involve /etc/hosts, NSS modules, local caches, DNS and remote identity services. getent uses configured NSS; dig queries DNS directly and may not follow the same path. systemd-resolved is optional; /etc/resolv.conf may be generated or linked. Inspect ownership before editing.

```bash
getent ahosts localhost
grep '^hosts:' /etc/nsswitch.conf
ls -l /etc/resolv.conf
if command -v resolvectl >/dev/null; then
  resolvectl status
fi
# Approved lab DNS only:
# dig @LAB_DNS_SERVER lab.example A
```

Expected: localhost resolves through the host's configured mechanism. A successful DNS answer does not prove the target port is open; a direct IP connection does not prove a name-based TLS or HTTP request works.

#### Independent lab — local HTTP lifecycle

Use Python 3 and curl as a normal user. The local server binds only loopback and uses an OS-assigned port to avoid collisions. The script writes its chosen port after binding; it never publishes files outside its new directory. Run the complete block together in Bash.

```bash
(
set -eu
lab=$(mktemp -d)
cd "$lab"
printf 'linuxlab-ok\n' > index.html
python3 -u - <<'PY' > server.log 2>&1 &
from http.server import HTTPServer, SimpleHTTPRequestHandler
with HTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler) as s:
    with open("port.txt", "w") as f:
        f.write(str(s.server_port))
    s.serve_forever()
PY
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true' EXIT
for i in $(seq 1 50); do
  test -s port.txt && break
  sleep 0.1
done
port=$(cat port.txt)
url="http://127.0.0.1:$port/"
test "$(curl -fsS --max-time 3 "$url")" = linuxlab-ok
test "$(curl -sS -o /dev/null -w '%{http_code}' --max-time 3 "${url}missing")" = 404
printf 'PASS: content and missing-resource behavior\n'
kill "$pid"
wait "$pid" || true
trap - EXIT
if curl -fsS --max-time 2 "$url" >/dev/null 2>&1; then
  printf 'FAIL: unexpected endpoint response\n' >&2
  exit 1
fi
printf 'PASS: stopped endpoint no longer responds\n'
)
```

Pass: expected body, 404 for missing resource and a failed request after shutdown. If another process takes the port, treat the final result as inconclusive and rerun with a fresh workspace. The test proves local behavior, not a remote firewall policy.

#### Failure scenarios

- Connection refused: a reachable stack can reject the connection; check bind/port and rejecting policy.
- Timeout: packet loss, filtering, routing or slow application can all contribute; collect evidence rather than asserting the cause.
- Name resolution failure: compare NSS result with authorized DNS queries and configured resolver.
- HTTP error: separate successful transport from application status; inspect server logs and exact request.

#### Knowledge checks

1. Does route get send a packet? 2. Can a TCP listener be unreachable remotely? 3. Does ping failure prove a service is down? 4. Does HTTP 403 mean TCP failed? Answer key: no; yes; no; no.

#### Primary references

[ip-route(8)](https://man7.org/linux/man-pages/man8/ip-route.8.html) · [ss(8)](https://man7.org/linux/man-pages/man8/ss.8.html) · [getent(1)](https://man7.org/linux/man-pages/man1/getent.1.html) · [curl manual](https://curl.se/docs/manpage.html).
