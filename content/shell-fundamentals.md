### Shell Fundamentals

#### Learning objectives

- Predict quoting, expansion, command lookup and environment inheritance.
- Connect standard input, output and error without confusing their streams.
- Use explicit exit-status checks and simple Bash control flow to validate operations.

#### Shell, terminal and command lookup

A terminal provides an interface to a session. Bash interprets command syntax; programs receive arguments after expansion. A command name may resolve to a function, alias, builtin or executable on PATH. PATH is ordered; do not put untrusted writable directories before trusted programs. For an exact executable, inspect its location and use a trusted absolute path when needed.

```bash
type -a printf
command -v ls
printf '%s\n' "$PATH"
printf 'Current directory: %s\n' "$PWD"
pwd -P
```

#### Quoting and expansion

Single quotes preserve literal characters. Double quotes allow parameter and command substitution while preventing ordinary word splitting and filename expansion of the resulting words. Unquoted expansion can produce multiple arguments or expand wildcard characters. A wildcard in a quoted argument is passed to the command; find and grep can interpret their own pattern languages. Use printf with a constant format string instead of using uncontrolled text as the format.

```bash
lab=$(mktemp -d)
cd "$lab" || exit 1
touch -- 'report final.txt' 'report draft.txt'
name='report final.txt'
printf 'Literal: %s\n' '$name'
printf 'Expanded: %s\n' "$name"
printf 'Matches: %s\n' report*.txt
ls -l -- "$name"
```

Expected: literal $name, a single argument containing a space, and two matching filenames. Quoting the filename protects spaces; it does not authorize its content. Tilde expansion, brace expansion and globbing have different rules; consult the shell manual before relying on them.

#### Environment and scope

Shell variables are local to the shell unless exported; child processes inherit exported environment entries, not arbitrary unexported variables. Changes in a child cannot directly change its parent's environment. Environment variables are not a suitable secret-sharing mechanism without considering process and logging exposure.

```bash
unset COURSE_DEMO
COURSE_DEMO=local
bash -c 'printf "Child before export: %s\n" "${COURSE_DEMO-unset}"'
export COURSE_DEMO
bash -c 'printf "Child after export: %s\n" "$COURSE_DEMO"'
unset COURSE_DEMO
```

Expected: unset before export, local afterwards. The exercise affects the current shell only. Never export real credentials for this exercise.

#### Streams and redirection

Descriptor 0 is standard input, 1 standard output and 2 standard error. A pipe connects one command's standard output to the next command's standard input. Redirection is processed by the shell; > truncates or creates a file, >> appends, < reads input, and 2> redirects errors. The order matters: > file 2>&1 sends both to the file, whereas 2>&1 > file leaves stderr pointing to the original stdout destination.

```bash
lab=$(mktemp -d)
cd "$lab" || exit 1
printf 'alpha\nbeta\nalpha\n' > input.txt
printf 'gamma\n' >> input.txt
sort < input.txt | uniq -c
ls -- input.txt missing.txt > out.txt 2> err.txt
rc=$?
printf 'ls status: %s\n' "$rc"
cat out.txt
cat err.txt
```

Expected: alpha occurs twice; beta and gamma once each. The ls operation has partial valid output and a nonzero status because missing.txt does not exist. A stream containing useful data is not proof of full success.

#### Exit status and control flow

Zero usually denotes success; nonzero values are command-specific. Capture $? immediately. grep uses 1 for no matches and 2 for errors; do not classify every nonzero status as the same failure. Bash normally returns the last command's pipeline status. pipefail makes a pipeline fail if any stage fails, with the status of the rightmost failing stage. Use it in a subshell when demonstrating so you do not unexpectedly change the caller's settings.

```bash
( set +o pipefail; false | true; printf 'default: %s\n' "$?" )
( set -o pipefail; false | true; printf 'pipefail: %s\n' "$?" )
if test -f input.txt; then
  printf 'Input exists\n'
else
  printf 'Input missing\n' >&2
fi
for name in alpha beta gamma; do
  printf 'Item: %s\n' "$name"
done
```

Expected: default pipeline status 0; pipefail status 1. The input test assumes the preceding lab directory. && runs the next command on success; || runs it on failure. A semicolon separates commands without testing the prior result. Shell syntax is not an automatic transaction.

#### Independent lab — build a reliable local report

```bash
lab=$(mktemp -d)
cd "$lab" || exit 1
printf '%s\n' 'ok alpha' 'error beta' 'ok gamma' > events.txt
if grep -F 'error' events.txt > errors.txt; then
  printf 'Matches: '
  wc -l < errors.txt
else
  rc=$?
  printf 'grep status: %s\n' "$rc" >&2
fi
test "$(cat errors.txt)" = 'error beta' && printf 'PASS\n'
```

Pass: one matching line and PASS, then change the search term to an absent literal and explain exit status 1. Record stderr separately from stdout. Do not change a live service.

#### Knowledge checks

1. Why quote "$name"? 2. Which stream does a plain pipe carry? 3. Why inspect a failing stage in a pipeline? 4. What is the difference between > and >>?

Answer key: quoting keeps one argument; stdout is piped by default; final-stage success can hide upstream failure; > truncates, >> appends.

#### Primary references

[Bash reference manual](https://www.gnu.org/software/bash/manual/bash.html) · [bash(1)](https://man7.org/linux/man-pages/man1/bash.1.html) · local help set, help test and help printf. For shell-specific advanced material see [Zsh Mastery Academy](https://zsh-mastery-academy.vercel.app/); these labs use Bash.
