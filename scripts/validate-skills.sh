#!/usr/bin/env bash
# Validates the skills in this repository.
#
# Usage: scripts/validate-skills.sh [root]   (default: current directory)
#
# Prints "OK <path>" or "FAIL <path>: <reason>" for each checked file, then
# "N skills checked, K agents checked, M errors". Exits 0 when there are no errors, 1 otherwise.
# Compatible with the macOS /bin/bash 3.2: no associative arrays, no mapfile.

set -u

ROOT="${1:-.}"
case "$ROOT" in
  */) [ "$ROOT" != "/" ] && ROOT="${ROOT%/}" ;;
esac

NAME_RE='^[a-z0-9]+(-[a-z0-9]+)*$'
# Shell directives (AGENTS.md rule 9), with the patterns of skills/check-shell-directives/references/patterns.md:
# the inline form (an exclamation mark followed by a backtick) and the block form (a fence opened with an exclamation mark).
DIRECTIVE_RE='![`]|^[[:space:]]*[`]{3,}!'
# Frontmatter keys allowed by the Agent Skills spec (claude.ai and the Skills API reject any other key).
ALLOWED_KEYS=' name description license compatibility metadata allowed-tools '
errors=0
checked=0

fail() {
  echo "FAIL $1: $2"
  errors=$((errors + 1))
}

ok() {
  echo "OK $1"
}

# Prints the frontmatter of file $1: the lines between the opening "---"
# (first line) and the closing "---". Exits 1 if there is no such block.
# Prints the skills named in the "Skills you use:" line of agent file $1.
used_skills() {
  grep -m 1 '^- Skills you use:' "$1" | grep -oE '`[a-z0-9-]+`' | tr -d '`'
}

frontmatter() {
  awk '
    { sub(/\r$/, "") }
    NR == 1 { if ($0 != "---") exit 1; next }
    $0 == "---" { closed = 1; exit }
    { print }
    END { if (!closed) exit 1 }
  ' "$1"
}

# Prints the trimmed value of the top-level key $2 in the frontmatter text $1.
# Exits 1 if the key is not present.
get_key() {
  printf '%s\n' "$1" | awk -v key="$2" '
    index($0, key ":") == 1 {
      value = substr($0, length(key) + 2)
      sub(/^[ \t]+/, "", value)
      sub(/[ \t]+$/, "", value)
      print value
      found = 1
      exit
    }
    END { if (!found) exit 1 }
  '
}

if [ ! -d "$ROOT" ]; then
  echo "FAIL $ROOT: not a directory"
  exit 1
fi

# 1. No SKILL.md at the repository root.
if [ -f "$ROOT/SKILL.md" ]; then
  fail "$ROOT/SKILL.md" "SKILL.md is not allowed at the repository root; skills live in skills/<name>/SKILL.md"
fi

# Canonical Step 0 (single source: docs/onboarding.md). Lines every skill copies verbatim
# (steps 1, 2, 4 with its options, 7 and 8), and the parts agents copy too: step 8 and the
# options of the Language question. Steps 3, 5 and 6 depend on the skill: a skill with a keys
# table ("Keys of this skill") copies them from the canonical block; a skill with the line
# "This skill has no keys of its own." copies the no-keys variant, which the paragraph under the
# "Canonical block: Step 0" heading gives as: step 3 reads "…", step 5 reads "…", and step 6 reads "…".
canon_lines=""
canon_style=""
canon_lang_opts=""
canon_keyed=""
canon_nokeys=""
if [ -f "$ROOT/docs/onboarding.md" ]; then
  canon_block=$(awk '/^````markdown/ { f = 1; next } /^````/ { f = 0 } f' "$ROOT/docs/onboarding.md")
  canon_lines=$(printf '%s\n' "$canon_block" | grep -E '^(1|2|4|7|8)\. |^   - `[a-z-]+`: label ')
  canon_style=$(printf '%s\n' "$canon_block" | sed -n 's/^8\. //p')
  canon_lang_opts=$(printf '%s\n' "$canon_block" | sed -n 's/^   \(- `[a-z-]*`: label .*\)/\1/p')
  canon_keyed=$(printf '%s\n' "$canon_block" | grep -E '^(3|5|6)\. ')
  variant=$(grep -m 1 'no-keys variant of the block' "$ROOT/docs/onboarding.md")
  nokeys3=$(printf '%s\n' "$variant" | sed -n 's/.*step 3 reads "\(.*\)", step 5 reads ".*/\1/p')
  nokeys5=$(printf '%s\n' "$variant" | sed -n 's/.*step 5 reads "\(.*\)", and step 6 reads ".*/\1/p')
  nokeys6=$(printf '%s\n' "$variant" | sed -n 's/.*step 6 reads "\(.*\)" A key that .*/\1/p')
  if [ -n "$nokeys3" ] && [ -n "$nokeys5" ] && [ -n "$nokeys6" ]; then
    canon_nokeys=$(printf '3. %s\n5. %s\n6. %s' "$nokeys3" "$nokeys5" "$nokeys6")
  else
    fail "$ROOT/docs/onboarding.md" "cannot read the no-keys variant of Step 0 (expected: step 3 reads \"…\", step 5 reads \"…\", and step 6 reads \"…\")"
  fi
fi

# 2. Every skills/<name>/SKILL.md.
for file in "$ROOT"/skills/*/SKILL.md; do
  [ -f "$file" ] || continue
  checked=$((checked + 1))
  before=$errors
  folder=$(basename "$(dirname "$file")")

  if fm=$(frontmatter "$file"); then
    for key in $(printf '%s\n' "$fm" | awk -F: '/^[A-Za-z0-9_-]+:/ { print $1 }'); do
      case "$ALLOWED_KEYS" in
        *" $key "*) ;;
        *) fail "$file" "frontmatter key \"$key\" is not in the Agent Skills spec (allowed: name, description, license, compatibility, metadata, allowed-tools)" ;;
      esac
    done
    if name=$(get_key "$fm" name); then
      if ! [[ $name =~ $NAME_RE ]]; then
        fail "$file" "name \"$name\" is not kebab-case (lowercase letters, digits and single hyphens)"
      fi
      if [ ${#name} -gt 64 ]; then
        fail "$file" "name is longer than 64 characters (${#name})"
      fi
      if [ "$name" != "$folder" ]; then
        fail "$file" "name \"$name\" does not match the folder name \"$folder\""
      fi
    else
      fail "$file" "name is missing"
    fi

    if desc=$(get_key "$fm" description); then
      case "$desc" in
        \"*\")
          inner=${desc#\"}
          inner=${inner%\"}
          if [ -z "$(printf '%s' "$inner" | tr -d '[:space:]')" ]; then
            fail "$file" "description is empty"
          elif [ ${#inner} -gt 1024 ]; then
            fail "$file" "description is longer than 1024 characters (${#inner})"
          fi
          ;;
        *)
          fail "$file" "description must be a single line wrapped in double quotes"
          ;;
      esac
    else
      fail "$file" "description is missing"
    fi
  else
    fail "$file" "frontmatter is missing (the file must start with a --- block)"
  fi

  if [ -n "$canon_lines" ]; then
    while IFS= read -r line; do
      [ -n "$line" ] || continue
      if ! grep -qxF -- "$line" "$file"; then
        fail "$file" "Step 0 differs from the canonical block in docs/onboarding.md (missing: \"${line:0:60}...\")"
      fi
    done <<CANON
$canon_lines
CANON

    if grep -qxF 'This skill has no keys of its own.' "$file"; then
      step_lines=$canon_nokeys
      source_name="the no-keys variant"
    elif grep -q '^Keys of this skill' "$file"; then
      step_lines=$canon_keyed
      source_name="the canonical block"
    else
      step_lines=""
      fail "$file" "Step 0 has neither a keys table (\"Keys of this skill\") nor the line \"This skill has no keys of its own.\""
    fi
    while IFS= read -r line; do
      [ -n "$line" ] || continue
      if ! grep -qxF -- "$line" "$file"; then
        fail "$file" "step ${line%%.*} of Step 0 differs from $source_name in docs/onboarding.md (missing: \"${line:0:60}...\")"
      fi
    done <<STEPS
$step_lines
STEPS
  fi

  lines=$(awk 'END { print NR }' "$file")
  if [ "$lines" -gt 500 ]; then
    fail "$file" "has $lines lines (maximum 500)"
  fi

  for target in "$file" "$(dirname "$file")"/references/*.md "$(dirname "$file")"/assets/*.md; do
    [ -f "$target" ] || continue
    for num in $(grep -nE -- "$DIRECTIVE_RE" "$target" | cut -d: -f1); do
      fail "$target" "line $num has a shell directive; rewrite it with check-shell-directives"
    done
  done

  if [ "$errors" -eq "$before" ]; then
    ok "$file"
  fi
done

# 3. Every skill listed in skills.sh.json has a folder in skills/.
manifest="$ROOT/skills.sh.json"
if [ -f "$manifest" ]; then
  before=$errors
  listed=$(tr '\r\n\t' '   ' < "$manifest" \
    | grep -o '"skills"[[:space:]]*:[[:space:]]*\[[^]]*\]' \
    | sed 's/^[^[]*\[//' \
    | grep -o '"[^"]*"' \
    | tr -d '"')
  while IFS= read -r skill; do
    [ -n "$skill" ] || continue
    if [ ! -d "$ROOT/skills/$skill" ]; then
      fail "$manifest" "lists \"$skill\" but $ROOT/skills/$skill/ does not exist"
    fi
  done <<EOF
$listed
EOF
  if [ "$errors" -eq "$before" ]; then
    ok "$manifest"
  fi
fi

# 4. The "Repository skills:" line of the installer lists exactly the folders in skills/.
installer_file="$ROOT/skills/software-agent-skills/SKILL.md"
if [ -f "$installer_file" ]; then
  before=$errors
  repo_line=$(grep -m 1 '^Repository skills: ' "$installer_file")
  if [ -z "$repo_line" ]; then
    fail "$installer_file" "missing the \"Repository skills:\" line that uninstall uses"
  else
    listed_skills=$(printf '%s\n' "$repo_line" | grep -o '`[a-z0-9-]*`' | tr -d '`')
    for dir in "$ROOT"/skills/*/; do
      [ -f "$dir/SKILL.md" ] || continue
      skill=$(basename "$dir")
      if ! printf '%s\n' "$listed_skills" | grep -qxF -- "$skill"; then
        fail "$installer_file" "\"Repository skills:\" does not list \"$skill\""
      fi
    done
    while IFS= read -r skill; do
      [ -n "$skill" ] || continue
      if [ ! -f "$ROOT/skills/$skill/SKILL.md" ]; then
        fail "$installer_file" "\"Repository skills:\" lists \"$skill\", but skills/$skill/SKILL.md does not exist"
      fi
    done <<EOF
$listed_skills
EOF
  fi
  if [ "$errors" -eq "$before" ]; then
    ok "$installer_file (repository skills)"
  fi
fi

# 5. Every agent source in skills/software-agent-skills/assets/. Sources have no tool suffix;
# files such as <agent>.gemini.md are built from them by scripts/build-agents.sh and checked in 7.
agents=0
installer="$ROOT/skills/software-agent-skills/SKILL.md"
for file in "$ROOT"/skills/software-agent-skills/assets/*.md; do
  [ -f "$file" ] || continue
  base=$(basename "$file" .md)
  case "$base" in
    *.* | labels) continue ;;
  esac
  agents=$((agents + 1))
  before=$errors

  if fm=$(frontmatter "$file"); then
    if name=$(get_key "$fm" name); then
      if [ "$name" != "$base" ]; then
        fail "$file" "name \"$name\" does not match the file name \"$base\""
      fi
    else
      fail "$file" "name is missing"
    fi
    for key in description tools; do
      if value=$(get_key "$fm" "$key"); then
        if [ -z "$(printf '%s' "$value" | tr -d '[:space:]"')" ]; then
          fail "$file" "$key is empty"
        fi
      else
        fail "$file" "$key is missing"
      fi
    done
    grep -q '^- Skills you use:' "$file" || fail "$file" "missing the \"Skills you use:\" line (AGENTS.md rule 13)"
    for skill in $(used_skills "$file"); do
      if [ ! -f "$ROOT/skills/$skill/SKILL.md" ]; then
        fail "$file" "uses the skill \"$skill\", but skills/$skill/SKILL.md does not exist"
      fi
    done
  else
    fail "$file" "frontmatter is missing (the file must start with a --- block)"
  fi

  if [ -n "$canon_style" ] && ! grep -qF -- "$canon_style" "$file"; then
    fail "$file" "does not copy step 8 of the canonical Step 0 block (chat language and style) verbatim"
  fi

  while IFS= read -r option; do
    [ -n "$option" ] || continue
    if ! grep -qF -- "$option" "$file"; then
      fail "$file" "does not copy the Language option of the canonical Step 0 block: \"${option:0:60}...\""
    fi
  done <<OPTS
$canon_lang_opts
OPTS

  if [ -f "$installer" ] && ! grep -qF "| \`$base\` |" "$installer"; then
    fail "$file" "agent \"$base\" is not in the Agents table of skills/software-agent-skills/SKILL.md"
  fi

  if [ "$errors" -eq "$before" ]; then
    ok "$file"
  fi
done

# 6. Tables by language. Every "Labels, by configured language" table has one column per language
# of the canonical Language question in docs/onboarding.md, and every table with "(en)" columns has
# as many "(<code>)" columns for each other language code. Adding a language lists every table to update.
lang_labels=$(printf '%s\n' "${canon_block:-}" | sed -n 's/^   - `[a-z-]*`: label "\([^"]*\)".*/\1/p')
lang_codes=$(printf '%s\n' "${canon_block:-}" | sed -n 's/^   - `\([a-z-]*\)`: label "[^"]*".*/\1/p')
if [ -n "$lang_labels" ]; then
  # The start script keeps its own list, because each skill installs without docs/.
  if [ -f "$ROOT/scripts/skill-start.js" ]; then
    while IFS= read -r label; do
      grep -qF -- ": \"$label\"" "$ROOT/scripts/skill-start.js" || fail "$ROOT/scripts/skill-start.js" "COLUMNS has no \"$label\" column"
    done <<COLS
$lang_labels
COLS
  fi
  for file in "$ROOT"/skills/*/SKILL.md "$ROOT"/skills/*/assets/labels.md $(ls "$ROOT"/skills/software-agent-skills/assets/*.md | grep -v '/labels\.md$'); do
    [ -f "$file" ] || continue
    case "$(basename "$file" .md)" in
      *.*) continue ;;
    esac
    label_headers=$(awk '/Labels, by configured language/ { f = 1; next } f && /^[[:space:]]*\|/ { print; f = 0 }' "$file")
    pair_headers=$(grep -E '^[[:space:]]*\|.*\(en\)' "$file" || true)
    [ -n "$label_headers$pair_headers" ] || continue
    before=$errors
    while IFS= read -r header; do
      [ -n "$header" ] || continue
      while IFS= read -r label; do
        [ -n "$label" ] || continue
        case "$header" in
          *"| $label |"*) ;;
          *) fail "$file" "a \"Labels, by configured language\" table has no \"$label\" column: $header" ;;
        esac
      done <<LANGS
$lang_labels
LANGS
    done <<HEADERS
$label_headers
HEADERS
    while IFS= read -r header; do
      [ -n "$header" ] || continue
      n_en=$(printf '%s\n' "$header" | grep -o '(en)' | wc -l | tr -d ' ')
      for code in $lang_codes; do
        n=$(printf '%s\n' "$header" | grep -o "($code)" | wc -l | tr -d ' ')
        if [ "$n" != "$n_en" ]; then
          fail "$file" "a table has $n_en \"(en)\" columns but $n \"($code)\" columns: $header"
        fi
      done
    done <<PAIRS
$pair_headers
PAIRS
    # Every cell of those tables has text.
    empty_rows=$(awk '
      /Labels, by configured language/ { want = 1; next }
      /^[[:space:]]*\|/ {
        if (!inside) { inside = 1; check = want || index($0, "(en)") > 0; want = 0 }
        row = $0
        gsub(/\\\|/, "", row)
        if (check && row ~ /\|[[:space:]]*\|/) print NR
        next
      }
      { inside = 0 }
    ' "$file")
    for line in $empty_rows; do
      fail "$file" "line $line: a table by language has an empty cell"
    done
    if [ "$errors" -eq "$before" ]; then
      ok "$file (labels by language)"
    fi
  done
fi

# 7. The agent files of every other tool are built from their sources and up to date.
if [ -f "$ROOT/scripts/build-agents.sh" ]; then
  before=$errors
  build_out=$(bash "$ROOT/scripts/build-agents.sh" --check "$ROOT" 2>&1)
  build_status=$?
  while IFS= read -r line; do
    [ -n "$line" ] || continue
    echo "$line"
    errors=$((errors + 1))
  done <<BUILD
$(printf '%s\n' "$build_out" | grep '^FAIL')
BUILD
  # A clean check prints nothing: any other line, or a failure without a FAIL line, means it did not run well.
  unexpected=$(printf '%s\n' "$build_out" | grep -v '^FAIL')
  if [ -n "$unexpected" ] || { [ "$build_status" -ne 0 ] && [ "$errors" -eq "$before" ]; }; then
    fail "$ROOT/scripts/build-agents.sh" "the check did not run to the end (status $build_status): $(printf '%s\n' "$unexpected" | tail -n 1)"
  fi
  if [ "$errors" -eq "$before" ]; then
    ok "$ROOT/skills/software-agent-skills/assets (agent files of every tool are up to date)"
  fi
fi

# 8. Copies of the canonical Status block (single source: docs/document-status.md). A skill or agent
# that reads statuses copies the block verbatim; a file that contains its first rule line is a copy.
if [ -f "$ROOT/docs/document-status.md" ]; then
  status_block=$(awk '/^````markdown/ { f = 1; next } /^````/ { f = 0 } f' "$ROOT/docs/document-status.md")
  status_marker=$(printf '%s\n' "$status_block" | grep -m 1 "^A file's status is")
  for file in "$ROOT"/skills/*/SKILL.md "$ROOT"/skills/software-agent-skills/assets/*.md; do
    [ -f "$file" ] || continue
    case "$(basename "$file" .md)" in
      *.*) continue ;;
    esac
    [ -n "$status_marker" ] && grep -qF -- "$status_marker" "$file" || continue
    while IFS= read -r line; do
      [ -n "$line" ] || continue
      if ! grep -qF -- "$line" "$file"; then
        fail "$file" "the Status block differs from docs/document-status.md (missing: \"${line:0:60}...\")"
      fi
    done <<STATUS
$status_block
STATUS
  done
fi

# 9. Every skill is registered in skills.sh.json and in every README (AGENTS.md rule 10), and the
# Agents table lists every skill that its agent uses (rule 12).
before=$errors
for dir in "$ROOT"/skills/*/; do
  [ -f "$dir/SKILL.md" ] || continue
  skill=$(basename "$dir")
  if [ -f "$manifest" ] && ! printf '%s\n' "${listed:-}" | grep -qxF -- "$skill"; then
    fail "$manifest" "does not list \"$skill\""
  fi
  for readme in "$ROOT"/README.md "$ROOT"/README-es.md "$ROOT"/README-pt.md; do
    [ -f "$readme" ] || continue
    grep -qF -- "| [\`$skill\`](skills/$skill/) |" "$readme" || fail "$readme" "the skills table does not list \"$skill\""
  done
done
for file in "$ROOT"/skills/software-agent-skills/assets/*.md; do
  [ -f "$file" ] || continue
  base=$(basename "$file" .md)
  case "$base" in
    *.* | labels) continue ;;
  esac
  row=$(grep -m 1 -F "| \`$base\` |" "$installer")
  for skill in $(used_skills "$file"); do
    case "$row" in
      *"\`$skill\`"*) ;;
      *) fail "$installer" "the Agents table row of \"$base\" does not list the skill \"$skill\"" ;;
    esac
  done
done
[ "$errors" -eq "$before" ] && ok "$ROOT (registrations)"

# 10. Copies of the canonical Git exclude block (single source: docs/git-exclude.md).
if [ -f "$ROOT/docs/git-exclude.md" ]; then
  exclude_line=$(awk '/^````markdown/ { f = 1; next } /^````/ { f = 0 } f' "$ROOT/docs/git-exclude.md")
  for file in "$ROOT"/skills/*/SKILL.md "$ROOT"/skills/software-agent-skills/assets/*.md; do
    [ -f "$file" ] || continue
    case "$(basename "$file" .md)" in
      *.*) continue ;;
    esac
    grep -qF -- "add it to git's local exclude file" "$file" || continue
    grep -qF -- "$exclude_line" "$file" || fail "$file" "the Git exclude block differs from docs/git-exclude.md"
  done
fi

# 11. Copies of the canonical prompt blocks (single source: docs/prompt-rules.md). Each copy is the
# whole block, in order and at one indentation, followed by a blank line or the end of the file.
if [ -f "$ROOT/docs/prompt-rules.md" ]; then
  prompt_block() {
    awk -v h="## Canonical block: $1" '$0 == h { s = 1; next } s && /^````markdown/ { f = 1; next } f && /^````/ { exit } f' "$ROOT/docs/prompt-rules.md"
  }
  # Succeeds when file $2 holds the lines of file $1 as one copy of the block.
  has_block() {
    awk 'NR == FNR { b[++n] = $0; next }
      { l[++m] = $0 }
      END {
        for (i = 1; i <= m - n + 1; i++) {
          p = l[i]; sub(/[^ ].*$/, "", p); same = 1
          for (j = 1; j <= n; j++) {
            if (l[i + j - 1] != (b[j] == "" ? "" : p b[j])) { same = 0; break }
          }
          if (same && (i + n > m || l[i + n] == "")) exit 0
        }
        exit 1
      }' "$1" "$2"
  }
  audit="$ROOT/skills/prompt-audit-quality/SKILL.md"
  draft="$ROOT/skills/prompt-draft-structure/SKILL.md"
  structures="$ROOT/skills/prompt-draft-structure/references/structures.md"
  for pair in "Defensive rules|$audit" "Defensive rules|$draft" "Label order|$audit" "Label order|$structures"; do
    block=${pair%%|*}
    file=${pair#*|}
    [ -f "$file" ] || continue
    if [ -z "$(prompt_block "$block")" ]; then
      fail "$ROOT/docs/prompt-rules.md" "has no \"Canonical block: $block\""
    elif ! has_block <(prompt_block "$block") "$file"; then
      fail "$file" "the $block block differs from docs/prompt-rules.md"
    fi
  done
fi

# 12. Coherence of option names across files (scripts/check-names.js): the same number of names in
# every language of an option row, every name of a question used in the text of its skill, and no
# near copy of a name in the skills, the examples, the READMEs or the regression cases.
before=$errors
if command -v node >/dev/null 2>&1; then
  names_out=$(node "$(dirname "$0")/check-names.js" "$ROOT")
  names_status=$?
  if [ "$names_status" -ne 0 ]; then
    fail "$ROOT/scripts/check-names.js" "stopped with status $names_status, so the option names were not checked"
  fi
  if [ -n "$names_out" ]; then
    while IFS=$'\t' read -r names_file names_reason; do
      fail "$names_file" "$names_reason"
    done <<< "$names_out"
  fi
else
  fail "$ROOT" "node is not installed, so the coherence of option names cannot be checked (Node.js 22.20 or later is a requirement of this project)"
fi
[ "$errors" -eq "$before" ] && ok "$ROOT (option names)"

echo "$checked skills checked, $agents agents checked, $errors errors"

if [ "$errors" -gt 0 ]; then
  exit 1
fi
exit 0
