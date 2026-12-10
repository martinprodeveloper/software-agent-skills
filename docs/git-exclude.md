# Git local exclude

A skill or agent that saves files in the user's project keeps its default folder out of git through the repository's local exclude file (AGENTS.md rule 18). Who does it copies the canonical block below verbatim, then names its own folder after `<prefix>`. `scripts/validate-skills.sh` fails when a copy differs.

## Canonical block: Git exclude

````markdown
If it went to the default folder, the working folder is inside a git repository and git does not ignore that folder yet (check with `git check-ignore`) and tracks no file in it other than the one you just wrote (check with `git ls-files`), add it to git's local exclude file, whose path `git rev-parse --git-path info/exclude` gives: one line `/<prefix>
````
