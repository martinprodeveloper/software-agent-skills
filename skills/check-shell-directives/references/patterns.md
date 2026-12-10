# Patterns

Detection rules and rewrite examples for `check-shell-directives`. The directive characters are described in words on purpose: this file must not contain them.

## Directive forms

| Form | What it looks like | When Claude Code runs it |
| --- | --- | --- |
| Inline | An exclamation mark, immediately followed by a backtick, a command and a closing backtick. | At the start of a line, or right after a space or a tab. |
| Block | A code fence whose opening backticks are immediately followed by an exclamation mark. Each line until the closing fence is a command. | Always. |

Claude Code runs both forms when it loads the skill, before the model reads it, and replaces each one with the output of its command. A command that fails stops the skill from loading. Skills synced from claude.ai never run them, and the `disableSkillShellExecution` setting replaces them with a placeholder.

skills.sh shows "Contains shell commands" on skills with directives, but it does not publish the rules of that check. That is why mentions are reported too.

## How to search

Search each line of each file in scope:

- **Inline:** An exclamation mark immediately followed by a backtick. As an extended regular expression: `` ![`] ``.
- **Block:** A line that starts, after optional spaces, with three or more backticks immediately followed by an exclamation mark. As an extended regular expression: `` ^[[:space:]]*[`]{3,}! ``.

Then classify each inline match by the character before the exclamation mark:

- Start of the line, a space or a tab: **Live**.
- Any other character: **Mention**.

A block match is always **Live**.

It is not documented whether Claude Code or skills.sh skip matches inside inline code or a normal code fence. Report those matches too.

## Where to put the rewritten step

Put the step where the skill first needs the output, usually at the start of the workflow step that used it, not in a separate section that runs before everything else. If several directives fed one section, turn them into one numbered step with a sub-item for each command.

## Rewrite examples

These examples are original. Each one describes the directive in words and shows the rewritten step.

### Inline directive with a fallback

- **Before:** Line 12 of a skill runs the inline form with `git branch --show-current || echo "no git"`, so the model sees the branch name, or "no git".
- **After:** "Run `git branch --show-current` with your shell tool to get the current branch. If the folder is not a git repository, say "no git" and continue."

### Block directive that reads files

- **Before:** A block-form fence runs `cat package.json` and `ls src/`, so the model sees the package file and the source folder before it starts.
- **After:** "Read `package.json` and list `src/` with your file tools. If either is missing, say which one and continue without it."

### Mention in an explanation

- **Before:** A line warns authors about directives and shows the inline form inside inline code, as an example.
- **After:** "Do not use shell command directives (an exclamation mark followed by a command in backticks): they run when the skill loads."
