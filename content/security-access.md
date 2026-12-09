### Security & Access

#### Learning objectives

- Distinguish authentication, authorization, network reachability and host policy.
- Operate SSH and sudo with least privilege and a verified rollback path.
- Inspect firewall rules without locking out administrative access.

#### SSH

SSH authenticates the server and then authenticates a user. A user public key authorizes a corresponding private key under configured policy; the private key must remain protected. A server host key establishes server identity. Verify its fingerprint using a trusted out-of-band source, especially on first connection or unexpected change. Do not disable host-key verification or automatically delete known_hosts entries to bypass an identity warning.

```bash
lab=$(mktemp -d)
chmod 700 "$lab"
# Generates a disposable key only; use a passphrase when prompted.
ssh-keygen -t ed25519 -f "$lab/id_ed25519" -C linuxlab
ssh-keygen -lf "$lab/id_ed25519.pub"
stat -c '%a %n' "$lab/id_ed25519" "$lab/id_ed25519.pub"
```

Expected: a public fingerprint and restrictive private key permissions. Do not publish or copy the private key. This lab does not install the key on any server. Ed25519 availability may depend on local cryptographic policy. A real login uses an authorized account, an independently verified host identity and approved key placement.

```bash
# Template only; substitute your authorized lab host and user:
# ssh -i "$lab/id_ed25519" labuser@labhost
# Inspect client configuration without connecting:
ssh -G localhost | head -n 15
# On an authorized server with OpenSSH installed:
# sudo sshd -t
# sudo sshd -T
```

sshd -t checks configuration validity and key sanity; sshd -T prints effective configuration, with connection-specific Match evaluation requiring appropriate -C criteria. Includes, Match blocks, PAM, keyboard-interactive authentication and distribution policy can affect behavior. Never assume disabling PasswordAuthentication alone disables every password-like login mechanism.

#### Safe remote-access change

- Verify the service name, effective configuration, console recovery and a known-good backup.
- Keep the existing authenticated administrative session open; use a second connection to test the intended account and key.
- Validate syntax and effective configuration, then reload only the appropriate service if the daemon supports it.
- Verify an authorized login and a deliberately denied case within your lab. Restore the specific saved configuration if either fails; do not close the original session prematurely.

#### sudo

sudo delegates actions according to effective policy. A successful identity check or visible interface is not proof of authorization. sudo -l lists privileges for the invoking user and can require authentication. sudo -n avoids interactive prompting but can fail because authentication is required, not necessarily because no rule allows the command. Command arguments, run-as identities, tags, groups and other matching rules all matter.

```bash
id
sudo -l
# In an authorized admin session:
# sudo visudo -c
# sudo -n -l
```

Edit sudoers with visudo, not an unvalidated direct overwrite. Never grant ALL or broad interpreters as a routine fix. A root-run program may read or write other paths, invoke child programs or accept powerful options; apparently narrow grants require actual behavior review. Syntax validation is only one gate. Test both approved and denied actions with the intended identity and keep a recovery session.

##### Interactive practice — Sudoers Rule Explorer

After reviewing users, groups, file permissions and `sudo -l`, open the [Sudoers Rule Explorer](../tools/sudoers-rule-explorer.html) (download the HTML or serve this repository locally; GitHub's file viewer does not execute it).

- **Learning objective:** Identify who may run which command, on which host, under which user/group identity, with which tags; recognize unsafe broad grants.
- **Practice:** Inspect the five rule components, work through the examples, then attempt the interpretation exercise before revealing its feedback.
- **Verify:** Consult `man sudoers` and `man visudo`; check syntax with `visudo -c` and validate allowed and denied operations in a disposable authorized lab. The explorer does not evaluate effective policy or execute commands. Syntax checks alone do not prove least privilege.

See [Users, Groups, and Permissions](./users-groups-permissions.md#users-groups-and-permissions) for prerequisites and [sudoers(5)](https://man7.org/linux/man-pages/man5/sudoers.5.html) for authoritative semantics.

#### Firewall

Host filtering is distinct from service binding, authentication and upstream network controls. UFW is an administration front end available on some distributions; nftables may underlie the ruleset. Do not operate multiple managers on the same ruleset without understanding their ownership. Default-deny inbound can be appropriate but requires explicit approved access, established-connection behavior and IPv6 review. A broad allow 22/tcp may expose SSH beyond the intended management network.

```bash
# Read-only inventory on an authorized system:
# sudo ufw status verbose
# sudo nft list ruleset
ss -lnt
# Rule template only; verify the real management source and SSH port:
# sudo ufw allow from VERIFIED_MANAGEMENT_CIDR to any port VERIFIED_SSH_PORT proto tcp
```

Do not enable, reset or flush a remote firewall just to test a lesson. Preserve a rollback rule set and console access; inspect effective rules and test a new authorized connection plus a disallowed source. Never infer a firewall defect solely from a timeout.

#### Additional access controls

Discretionary permissions are one layer. Linux capabilities divide many privileged operations; AppArmor or SELinux can impose additional mandatory controls; namespaces and service sandboxing also change access. Check enforcement and denial evidence rather than disabling protections. Group membership such as docker or sudo can convey substantial authority.

```bash
id
grep -E '^(CapInh|CapPrm|CapEff|CapBnd|NoNewPrivs):' /proc/self/status
if command -v getenforce >/dev/null; then getenforce; fi
# Authorized admin inspection, where available:
# sudo aa-status
```

#### Independent lab — identity and policy reasoning

Generate a disposable SSH key, record only its public fingerprint and mode, and open the Sudoers Explorer. Explain the difference between a trusted host key, an accepted user key, a sudo rule and a firewall allow rule. For each, specify a positive and negative test. On a VM with a second test account, design a narrowly scoped approved policy and have the instructor validate it before enabling it. Do not modify live SSH or firewall policy for this exercise.

#### Knowledge checks

1. What does a host-key change require? 2. Does sshd -t prove access works? 3. Is sudo -n failure necessarily authorization denial? 4. Does an open port imply a user is authorized? Answer key: independent identity verification; no; no; no.

#### Primary references

[sshd_config(5)](https://man7.org/linux/man-pages/man5/sshd_config.5.html) · [sshd(8)](https://man7.org/linux/man-pages/man8/sshd.8.html) · [sudoers(5)](https://man7.org/linux/man-pages/man5/sudoers.5.html) · [nftables manual](https://netfilter.org/projects/nftables/manpage.html).
