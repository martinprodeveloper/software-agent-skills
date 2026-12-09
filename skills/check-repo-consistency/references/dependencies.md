# Dependencies

What depends on each kind of change, for the last-change mode of `check-repo-consistency` (Step 3). Find the kind of each changed text, search the texts that depend on it for its old and new anchors, and walk the categories it triggers in `references/checklist.md`.

| Changed text | Texts that depend on it | Categories it triggers |
| --- | --- | --- |
| A canonical block line | Copies: verbatim lines are the validator's job. The skill checks the parts it does not compare: notes under key tables and restatements in docs, rules, templates and agents | C1, C2, C3, and the category of the line's subject, such as C7, C8, C17 or C18 for the chat language and style step |
| A note under a key table, or the docs prose around a canonical block | The step it cites; the same note in other skills; restatements of the decision in rules, docs, templates and agents | C1, C2, C3, C11, C16 |
| A rule of the conventions file | Skills, agents and templates that apply it; docs and READMEs that restate it; every "rule N" citation, when the rules are renumbered | C1, C2, C3, C4 when the rule describes a script, C5 when the rules are renumbered |
| A skill, section, key or file name | Every old-name hit outside migration steps; registrations; README tables; installer text | C5, C6, C9 |
| A label row | The same label in other tables; examples and sample chat; agents that quote it, such as the "Translation for review" line that `prompt-architect` takes from `prompt-draft-structure` | C7, C8, C9 |
| A config key row | Every table that declares the key; the docs schema, such as the Schema section of `docs/onboarding.md`; installer text that reads the key, such as the uninstaller, which reads `notesDir` | C1, C6, C16 |
| A step (added, removed, renumbered or renamed) | Every "step N", "Step N" and "as … says" in the same file and in callers, such as an agent that names a skill's step or section | C10, C11, C12, C13, C17, C18 |
| An agent source | Generated files (validator); the Agents table and README rows; "how to call" tables | C2, C6, C10, C12, C13, C15, C17, C18 |
| A skill description or invocation | README skills tables (Argument column); installer text; the skill's group in the skills manifest | C6 |
| The validator or the build script | Rules and docs that describe it (C4); the checks the skill leaves to it | C4 |

A transcript, when the user gives one, always triggers C14, and confirms the categories that say so.
