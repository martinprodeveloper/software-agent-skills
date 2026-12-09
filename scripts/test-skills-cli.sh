#!/usr/bin/env bash
# Tests of skills/software-agent-skills/scripts/skills-cli.js (and the home folder case of lint.js). No model, no network.
# Usage: scripts/test-skills-cli.sh
REPO=$(cd "$(dirname "$0")/.." && pwd)
CLI="$REPO/skills/software-agent-skills/scripts/skills-cli.js"
LINT="$REPO/skills/check-markdown-lint/scripts/lint.js"
NODE=$(command -v node)
T=$(cd "$(mktemp -d)" && pwd -P) || exit 1
trap 'rm -rf "$T"' EXIT
fails=0
check() { if eval "$2"; then echo "ok   $1"; else echo "FAIL $1"; fails=$((fails+1)); printf '%s\n' "$out" | sed 's/^/     /'; fi; }
tool() { mkdir -p "$(dirname "$1")"; printf '#!/bin/sh\necho "$PWD $*" >> "%s"\nexit ${FAKE_EXIT:-0}\n' "$2" > "$1"; chmod +x "$1"; }
npx() { mkdir -p "$(dirname "$1")"; printf '#!/bin/sh\necho "$(pwd -P) $*" >> "%s"\necho "%s"\n' "$2" "$3" > "$1"; chmod +x "$1"; }
run() { out=$(cd "$1" && HOME="$T/home" PATH="$2" "$NODE" "$CLI" "${@:3}" 2>&1); code=$?; }

mkdir -p "$T/proj" "$T/home"
tool "$T/cache/skills" "$T/skills.log"; npx "$T/global/npx" "$T/npx.log" "$T/cache/skills"
run "$T/proj" "$T/global:/bin:/usr/bin" add owner/repo --skill a -a claude-code -y
check "npx asks for skills@latest" 'grep -q "package=skills@latest" "$T/npx.log"'
check "npx never runs inside the project" '[[ -s $T/npx.log ]] && ! grep -q "^$T/proj" "$T/npx.log"'
check "skills runs in the project with the arguments" 'grep -qx "$T/proj add owner/repo --skill a -a claude-code -y" "$T/skills.log"'
FAKE_EXIT=3 run "$T/proj" "$T/global:/bin:/usr/bin" list
check "exit code passes through" '[[ $code == 3 ]]'

npx "$T/proj/bin/npx" "$T/marker" "$T/cache/skills"
run "$T/proj" "$T/proj/bin:/bin:/usr/bin" list
check "npx of the project is not used" '[[ $code != 0 && ! -e $T/marker ]]'

tool "$T/home/.nvm/skills" "$T/home.log"; npx "$T/home/.nvm/npx" "$T/home-npx.log" "$T/home/.nvm/skills"
run "$T/home" "$T/home/.nvm:/bin:/usr/bin" list -g
check "from HOME, a tool inside HOME works" '[[ $code == 0 && -s $T/home.log ]]'
echo '# A' > "$T/home/a.md"
out=$(cd "$T/home" && HOME="$T/home" PATH="$T/home/.nvm:/bin:/usr/bin" "$NODE" "$LINT" --linter npx -- a.md 2>&1)
check "lint from HOME, npx inside HOME works" '[[ $out == *"path: tool"* ]]'
echo "$fails failed"
[ "$fails" -eq 0 ]
