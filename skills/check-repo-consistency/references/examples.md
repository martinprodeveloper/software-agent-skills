# Examples

One sample finding per area, in English and in the format of the report's details. They are original: each one rewrites a kind of case found while building a repository of skills and agents, with invented files and lines.

## Rules — A note that contradicts the setup block

**F1 · Rules that contradict each other · High · Confirmed**

- Side A, `skills/demo-notes/SKILL.md:31`: `When this key is missing, save its suggested default without asking.`
- Side B, `skills/demo-notes/SKILL.md:44`: `If you asked anything, and step 2 did not apply, save`
- Why: the note writes a value the user never chose, while step 6 of the setup block saves only what was asked. A first run that follows the note writes the config without a question.
- Source of truth: step 6, a line of the canonical block; the note lags behind.
- Recommendation: change the note to "When this key is missing, use its suggested default without saving it, as step 6 says." Search the other skills for the same note. A script cannot check this.

## Language — A status without a label

**F2 · Labels missing, incomplete or off-style · Low · Confirmed**

- Side A, `skills/demo-sync/SKILL.md:68`: `Show the status of each file: New, Updated or Skipped.`
- Side B, `skills/demo-sync/SKILL.md:121`: `| New, Updated | Nuevo, Actualizado | Novo, Atualizado |`
- Why: "Skipped" is shown to the user, but no row of the labels table has it, so each run translates it its own way.
- Source of truth: the labels table, because every label shown to the user lives in it.
- Recommendation: change the row at line 121 to `| New, Updated, Skipped | Nuevo, Actualizado, Omitido | Novo, Atualizado, Ignorado |`. A script can check only that every cell is filled; this needs reading.

## Flows — A gate that repeats itself

**F3 · Endings and repeats · Medium · Inferred**

- Side A, `agents/demo-writer.md:58`: `If the idea still has no goal, end: show the guide, the example and the current settings.`
- Side B, `agents/demo-writer.md:12`: `Show each result once; never repeat what an earlier message showed.`
- Why: the guide and the example were shown one message earlier, and the settings shaped nothing, because nothing was drafted. Whether the rule covers an ending depends on interpretation, and there is no transcript.
- Source of truth: the rule at line 12.
- Recommendation: end with one line that says what a usable idea needs, without the guide, the example or the settings. A script cannot check this.

## Questions and options — An option that needs typed text

**F4 · Option rules · Medium · Confirmed**

- Side A, `skills/demo-export/SKILL.md:40`: `- **Other folder:** The user types the folder.`
- Side B, `skills/demo-export/SKILL.md:96`: `Never offer a fixed option that needs typed text: say in the question that the text field takes another answer.`
- Why: a fixed option cannot take text. Picking it returns only its label, and the user has to type the folder in one more turn.
- Source of truth: the rule at line 96, which the skill's Rules section states.
- Recommendation: remove the option and add to the question "To use another folder, type it in the text field." Check the other questions of the file for the same pattern. A script cannot check this.
