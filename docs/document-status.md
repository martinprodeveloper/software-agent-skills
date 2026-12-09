# Document status

Some files that agents and skills save carry a status line, so that another agent or skill can tell whether the file is ready for its next step. This document is the single source of the status values and of how to read them.

Who writes or reads a status copies the canonical block below verbatim and takes the values from it, because only the skill or agent file is installed and it cannot read this document at runtime. A skill puts the block under a heading of its own; an agent puts it inside the step that saves or reads the file, because the sections of an agent are fixed. `scripts/validate-skills.sh` fails when a copy differs.

For example, `prompt-architect` copies the block in its Save step and saves every prompt as Approved, because the user approves the prompt before it is saved.

## Canonical block: Status

````markdown
A file's status is one line of its header, in English: `> **Status:** <value>`. The values, in the order of their lifecycle:

| Status (en) | Status (es) | Status (pt) | Meaning |
| --- | --- | --- | --- |
| Draft | Borrador | Rascunho | Being written; not ready for review. |
| In review | En revisión | Em revisão | Ready for review; not approved yet. |
| Approved | Aprobado | Aprovado | Approved; ready for its next step. |
| Implemented | Implementado | Implementado | Its next step is done. |
| Obsolete | Obsoleto | Obsoleto | Replaced or no longer valid; never used again. |

1. Write the value in English. Show it to the user in the configured language, from the columns of this table.
2. When reading, accept the value in any of the three languages, ignoring case.
3. Continue only when the status is the one your step needs. Otherwise, do not use the file, and say its status and what it needs first; for example, a Draft needs to be reviewed and approved. A step that cannot go on without the file stops there.
4. If the status line is missing, or its value is not in this table, stop and say that the file does not follow the expected format.
````
