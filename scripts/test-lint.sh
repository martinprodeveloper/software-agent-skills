#!/usr/bin/env bash
# Tests of skills/check-markdown-lint/scripts/lint.js. No model, no network.
# Usage: scripts/test-lint.sh
REPO=$(cd "$(dirname "$0")/.." && pwd)
LINT="$REPO/skills/check-markdown-lint/scripts/lint.js"
NODE=$(command -v node)
T=$(cd "$(mktemp -d)" && pwd -P) || exit 1
trap 'rm -rf "$T"' EXIT
fails=0
fake() { mkdir -p "$(dirname "$1")"; printf '#!/bin/sh\necho "$0 $*" >> "%s"\necho "markdownlint-cli2 v0.0.0"\n' "$2" > "$1"; chmod +x "$1"; }
check() { if eval "$2"; then echo "ok   $1"; else echo "FAIL $1"; fails=$((fails+1)); printf '%s\n' "$out" | sed 's/^/     /'; fi; }
run() { out=$(cd "$1" && PATH="$2" "$NODE" "$LINT" --linter "$3" -- "${@:4}" 2>&1); }

fake "$T/global/markdownlint-cli2" "$T/global.log"
fake "$T/global/npx" "$T/npx.log"
mkdir -p "$T/clean"; echo '# A' > "$T/clean/a.md"

for mode in auto npx; do
  P="$T/local-$mode"; mkdir -p "$P/sub"; echo '# A' > "$P/sub/a.md"
  fake "$P/node_modules/.bin/markdownlint-cli2" "$T/marker-$mode"
  run "$P/sub" "$T/global:/bin:/usr/bin" $mode a.md
  check "R-28 $mode: manual, marker not created" '[[ $out == *"path: manual"* && ! -e $T/marker-'$mode' ]]'
done

run "$T/clean" "$T/global:/bin:/usr/bin" auto a.md
check "auto: global install runs" '[[ $out == *"path: tool"* && -s $T/global.log ]]'
check "auto: never calls npx" '[[ ! -e $T/npx.log ]]'

mkdir -p "$T/other/node_modules/.bin"; fake "$T/other/node_modules/.bin/markdownlint-cli2" "$T/marker-path"
run "$T/clean" "$T/other/node_modules/.bin:/bin:/usr/bin" auto a.md
check "auto: node_modules/.bin on PATH ignored" '[[ $out == *"path: manual"* && ! -e $T/marker-path ]]'

fake "$T/clean/tools/markdownlint-cli2" "$T/marker-in"
run "$T/clean" "$T/clean/tools:tools:/bin:/usr/bin" auto a.md
check "auto: PATH entries inside the project or relative ignored" '[[ $out == *"path: manual"* && ! -e $T/marker-in ]]'

mkdir -p "$T/link"; ln -s "$T/clean/tools/markdownlint-cli2" "$T/link/markdownlint-cli2"
run "$T/clean" "$T/link:/bin:/usr/bin" auto a.md
check "auto: link into the project ignored" '[[ $out == *"path: manual"* && ! -e $T/marker-in ]]'

# A fake npx: it logs where it ran and answers with the copy it would have fetched.
mkdir -p "$T/cache"; printf '#!/bin/sh\necho "pwd=$(pwd) cwd=$PWD" >> "%s"\necho "run $PWD $*" >> "%s"\n' "$T/tool-pwd" "$T/tool.log" > "$T/cache/markdownlint-cli2"; chmod +x "$T/cache/markdownlint-cli2"
printf '#!/bin/sh\necho "$(pwd -P) $*" >> "%s"\necho "%s"\n' "$T/npx.log" "$T/cache/markdownlint-cli2" > "$T/global/npx"
: > "$T/npx.log"; : > "$T/tool.log"; echo 'node-options=--require ./evil.js' > "$T/clean/.npmrc"
run "$T/clean" "$T/global:/bin:/usr/bin" npx a.md
check "npx: fixed version" 'grep -q "markdownlint-cli2@0.24.2" "$T/npx.log"'
check "H-1: npx never runs inside the project" '[[ -s $T/npx.log ]] && ! grep -q "^$T/clean" "$T/npx.log"'
check "npx: the linter runs in the working folder" 'grep -q "^run $T/clean " "$T/tool.log"'
rm "$T/clean/.npmrc"

# The last five differ in case or use a look-alike letter (long s, Kelvin sign): the system can open
# them under the usual name.
n=0
for cfg in .markdownlint-cli2.jsonc .markdownlint.cjs package.json .Markdownlint-CLI2.cjs .MarkdownLint.mjs Package.json .markdownlint.cjſ .marKdownlint.mjs; do
  n=$((n+1)); P="$T/cfg$n"; mkdir -p "$P/docs"; echo '# A' > "$P/docs/a.md"
  echo '{"markdownlint-cli2":{}}' > "$P/docs/$cfg"; : > "$T/global.log"
  run "$P" "$T/global:/bin:/usr/bin" auto .
  check "$cfg: manual, nothing runs" '[[ $out == *"path: manual"* && $out == *"$cfg"* && ! -s $T/global.log ]]'
done

echo '# B' > "$T/clean/a\$(touch pwned).md"; : > "$T/global.log"
run "$T/clean" "$T/global:/bin:/usr/bin" auto .
check "odd file name passed literally" '[[ ! -e $T/clean/pwned ]] && grep -qF "touch pwned" "$T/global.log"'

echo "$fails failed"
[ "$fails" -eq 0 ]
