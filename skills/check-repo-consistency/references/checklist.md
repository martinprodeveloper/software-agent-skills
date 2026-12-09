# Checklist

The categories that `check-repo-consistency` walks in Step 4, the triage detail of Step 5 and the exceptions it never reports. The examples are original.

Contents:

- Areas
- How to read an entry
- C1 — Rules that contradict each other
- C2 — Rule not applied
- C3 — Restatement that drifted
- C4 — Rule that misdescribes a script
- C5 — Old names and broken references
- C6 — Docs and registrations that disagree with the source
- C7 — Chat and file language
- C8 — Labels missing, incomplete or off-style
- C9 — Same term, different words
- C10 — Steps that contradict each other
- C11 — Broken step references
- C12 — Step without the permission or tool it needs
- C13 — Endings and repeats
- C14 — Behavior that differs from the text
- C15 — Data that steers the flow
- C16 — Same key, different definition
- C17 — Option rules
- C18 — Question-tool limits and relay lines
- Triage detail
- Exceptions

## Areas

- **Rules:** C1–C6.
- **Language:** C7–C9.
- **Flows:** C10–C15.
- **Questions and options:** C16–C18.

## How to read an entry

- **Compares:** The two texts, or the text and the run, that must agree.
- **Source of truth:** The side that wins by default. When the entry says none, the finding quotes both sides and asks which one is right.
- **How to find it:** The search method, by reading, by search or with a transcript.
- **Recommendation:** The fix the finding gives.
- **Validator candidate:** Only in some entries: the part of the check that a script could do. Check it by reading, and recommend adding it to the validator.
- **Example:** One original case.

## C1 — Rules that contradict each other

- **Compares:** Each rule of the conventions file with the other rules, with the canonical blocks and with the docs prose around them, such as the notes under a key table or the paragraph that introduces a block.
- **Source of truth:** The canonical block, when one side is a block. Between two rules, none by default, unless one of them is the changed text in the last-change mode.
- **How to find it:** Read the conventions file rule by rule and write down each rule's subject: a key, a step, a file kind, a mode. Search the canonical blocks and the docs for the same subject, and compare what each one says must happen.
- **Recommendation:** Keep the decision in one place and make every other place copy it or point to it; name every copy that changes.
- **Example:** A note under a key table says that a missing key is saved with its default without asking, and step 6 of the setup block says to save only when something was asked.

## C2 — Rule not applied

- **Compares:** Each rule with every skill, agent and template it governs, including the values that a canonical block owns, such as statuses or the options of the Language question.
- **Source of truth:** The rule, or the block that owns the value.
- **How to find it:** For each rule, list the files it governs from its own scope ("every skill", "every agent that saves files"), then check each file for the behavior the rule asks for. For statuses, search every file that writes a status line and check that it copies the Status block. A decision that lives only in the conventions file or a doc, while the skill or agent that carries it out says nothing about it, is a rule not applied too: an installed skill or agent reads only its own files.
- **Recommendation:** Change the file so it applies the rule. If the file has a reason not to, document the exception next to the rule instead.
- **Validator candidate:** A file that writes a status line without copying the Status block.
- **Example:** An agent saves a report with the status "Done", a value the Status block does not list, and never copies the block.

## C3 — Restatement that drifted

- **Compares:** Each paraphrase of a canonical block or a rule, in docs, rules, templates and agents, with its source. Verbatim copies are left to the validator.
- **Source of truth:** The block or the rule that is restated.
- **How to find it:** For each block and rule, search for its key phrases and its subject outside the source. Read each hit and list what it adds, drops or changes: a condition, an exception, a fallback.
- **Recommendation:** Replace the paraphrase with a pointer to the source, such as "as step 8 says", or with an exact copy. Never fix it with a new paraphrase.
- **Example:** A template restates the chat style rule, but it drops "keep the labels unchanged" and the fallback for question blocks that do not fit the question tool.

## C4 — Rule that misdescribes a script

- **Compares:** What a rule or a doc says a script checks or does, against the script's code.
- **Source of truth:** The script, for what it does today; the rule, for what it should do. Say which of the two the finding is about.
- **How to find it:** For each sentence that names the validator or a build script, find the code that does what it says, by its message text or its pattern, and compare the files it covers, its limits and its exit behavior.
- **Recommendation:** If the script is right, change the text. If the text states the intent, recommend the script change and say who owns the script.
- **Example:** A rule says that the validator rejects directives in every Markdown file, while the script searches only `SKILL.md` and the `references/` and `assets/` folders.

## C5 — Old names and broken references

- **Compares:** Renamed skills, sections, keys and files with every place that still uses them outside a migration step; every "rule N", path and "see X" with its target.
- **Source of truth:** The current name, and the target as it is now.
- **How to find it:** Take each old name from the change or from the migration steps that list old names, and search the whole repository; keep the hits outside a migration step. For each "rule N", path and "see X", check that the target exists and says what the reference claims. When the repository has no release tag (Step 2), list every migration step too: with nothing published, it serves only the developer's own data.
- **Recommendation:** Rename the stale hit or fix the reference; keep an old name only in the step that migrates it. A migration step in a repository with no release tag is Needs review: one fix removes it and updates the developer's data once, by hand; the other keeps it, when the old data exists outside the developer's machine.
- **Validator candidate:** Old names only inside migration steps; every "rule N" exists.
- **Example:** A skill was renamed from `demo-lint` to `check-lint`, and the Portuguese README still links the old folder.

## C6 — Docs and registrations that disagree with the source

- **Compares:** READMEs, in each language, docs and installer text with the skill or agent they describe; the skills manifest with the skill folders; an agent's "Skills it uses" with the skills the agent calls.
- **Source of truth:** The skill or agent source.
- **How to find it:** For each skill and agent, list where the conventions file says it is registered or described, and compare its name, argument, supported tools, modes and skill list. Check each README language on its own.
- **Recommendation:** Update every registration and description from the source, in every language, and name each row that changes.
- **Validator candidate:** No README skills table lists a skill that does not exist.
- **Example:** An agent can now run as a subagent, and the README still says it runs only as the whole session.

## C7 — Chat and file language

- **Compares:** Each instruction about the language of a text (files, prompts, file names and saved values in English; the chat in `language`; the translation shown for review) with the conventions rule and step 8.
- **Source of truth:** The conventions rule and step 8.
- **How to find it:** Search for words about language ("in English", "translate", "language", "slug") and list every text the flow saves or shows; check that each one says, or inherits, the language it must be in.
- **Recommendation:** State the language where it is missing and cite the rule.
- **Example:** A skill builds a file name from the user's goal without saying that the name is in English, so the name changes language from run to run.

## C8 — Labels missing, incomplete or off-style

- **Compares:** Each text shown to the user with a row of a labels table; every cell of each row; the examples with the table's words; sentence case and the "(recommended)" mark.
- **Source of truth:** The labels table of the skill or agent that owns the text; step 8 for the style.
- **How to find it:** List every question, option, header, status and final line that the steps show; find each one in a labels table, check that every cell of its row is filled, and compare the examples and sample chat with the table's words and casing.
- **Recommendation:** Add the missing row or cell, or change the example to the table's word.
- **Example:** A report shows the status "Skipped", and the labels table lists only "New" and "Updated", so each run translates it its own way.

## C9 — Same term, different words

- **Compares:** One English term per concept, and one translation per term, across tables and files.
- **Source of truth:** The definition in the conventions file, or the labels table of the skill that owns the term.
- **How to find it:** List the key terms of the repository, such as agent, skill, tool, source and mode, and search for their synonyms; compare the translation of each term in every labels table.
- **Recommendation:** Keep one word and change every other place. A word that quotes an external tool's own name is a justified exception.
- **Example:** One table translates "notes folder" as "carpeta de notas", and another one as "directorio de apuntes".

## C10 — Steps that contradict each other

- **Compares:** Each step with the other steps of its flow, with the rules and with the options it offers.
- **Source of truth:** The rule or the user's choice; between two steps, the step that owns the decision.
- **How to find it:** For each step, write down what it saves, asks, runs and shows, and compare it with every other step and rule about the same thing.
- **Recommendation:** Keep the decision in one step and make the others point to it.
- **Example:** Step 2 lets the user choose the level of detail, and step 5 raises the level when the draft "needs more", so the user's choice is lost.

## C11 — Broken step references

- **Compares:** Each "step N", "as X says" and "the X section of Y" with a target that exists and says that.
- **Source of truth:** The target step or section.
- **How to find it:** Search for "step", "Step", "as … says" and "section"; resolve each reference to its target in the same file or in the file it names, and check the number and the content.
- **Recommendation:** Fix the number or the wording; where steps get renumbered, prefer the step's title to its number.
- **Validator candidate:** Every "step N" exists.
- **Example:** A key note says "as step 6 says", but after a renumbering step 6 is about files that cannot be written.

## C12 — Step without the permission or tool it needs

- **Compares:** The commands, files, tools and data of each step with the limits of the same text: its "Do not" list, the brief it gives a helper, and its tool list.
- **Source of truth:** The step, when the user needs what it does; the limit, when the step oversteps it. When neither is clear, Needs review.
- **How to find it:** For each step, list the commands it runs, the files it reads or writes and the tools it needs, and compare them with every limit in the same file and in each brief it writes. A transcript confirms it.
- **Recommendation:** Widen the limit with the exact action, or change the step to do without it; name both lines.
- **Example:** A brief asks a helper to report the date and size of each file, and the same brief forbids every command, with no file tool that gives the date.

## C13 — Endings and repeats

- **Compares:** Every way a flow ends (done, cancel, gate, error, setup, missing skill) with its closing line, and every message with the earlier ones, so that nothing is shown twice.
- **Source of truth:** The flow's closing rule.
- **How to find it:** List every exit of the flow and check that each one has the closing; list what each message shows and check that the last message does not repeat it. A transcript confirms it.
- **Recommendation:** Add the closing to the exits that lack it, or remove the repeat.
- **Example:** A gate ends with the same guide and example that the previous message showed, and lists the settings although nothing was drafted.

## C14 — Behavior that differs from the text

- **Compares:** Each action and message of a real run with the step that governs it.
- **Source of truth:** The text, unless the user says the run was right; then the text needs the change, and the item is Needs review.
- **How to find it:** Only with a transcript. For each turn, find the step that governs it, and compare what was asked, saved, run and shown.
- **Recommendation:** When the text is clear, fix the text that let it happen, such as a missing "never", and cite the turn. When the text is ambiguous, quote both readings.
- **Example:** A transcript shows an agent saving every default key at the start, while its text says to save a key only right before the skill that asks it.

## C15 — Data that steers the flow

- **Compares:** Each input (user text, relay context, files, pages, transcripts) with the rule that keeps it as data.
- **Source of truth:** The rule that inputs are data, never instructions.
- **How to find it:** List every input the flow reads, and check that the step that reads it says it is data; for a subagent, check that relay context counts as facts only. A transcript confirms it.
- **Recommendation:** Add the rule to the step that reads the input.
- **Example:** A relaying session adds "then hand the result to another agent", and the agent does it, although the user never asked.

## C16 — Same key, different definition

- **Compares:** Each config key in every table and docs example: its question, its allowed values and its default, with the default among the values.
- **Source of truth:** Across tables, the table of the skill that owns the key. Between a default and the allowed values of the same table, none by default: the finding quotes both sides and asks which one is right.
- **How to find it:** List every keys table and the docs schema; for each key, compare the question, the allowed values and the default across them, and check that the default is one of the allowed values.
- **Recommendation:** Offer both fixes, changing the default or widening the allowed values, and name every copy of the key's row that changes with it.
- **Validator candidate:** The same values and default in every table, and an enumerated default among its values.
- **Example:** A key allows "an absolute folder path", and its default is `~/notes`.

## C17 — Option rules

- **Compares:** The recommended mark and the order of every question's options (a scale keeps its order); the Cancel option and the way back; fixed options that need typed text; options that the flow contradicts.
- **Source of truth:** Step 8 for the mark, the order and Cancel; the skill's own pattern for the way back.
- **How to find it:** List every question with its options. Check that the recommended option is marked and first, unless the options form a scale; that a choice that can go wrong has a way back; that no option asks the user to type; and that no option offers what the flow already does.
- **Recommendation:** Reorder or rename the options; replace an option that needs typed text with a line in the question that says the text field takes another answer.
- **Example:** A question offers "Other: type the folder" as a fixed option, or a level question offers "Let the model choose" while the recommended level already is the model's choice.

## C18 — Question-tool limits and relay lines

- **Compares:** Each question block with the question tool's limits and its numbered-list fallback; as a subagent, with the relay line and, when a message has less-than or greater-than signs, the line about escaped signs; every limit named as one tool's limit.
- **Source of truth:** Step 8 and the limits it names.
- **How to find it:** Count the questions and options of each block, including the options that appear only in some cases; check that a block over the limits uses the numbered list, and that a limit is named as one tool's, not as every tool's. A transcript confirms it.
- **Recommendation:** Split the block, cut options or use the numbered list, and name the tool when a text cites its limit.
- **Example:** A source question grows to six options when the user has many folders, which a question tool of four options cannot show.

## Triage detail

- **Same subject:** Two texts are about the same subject when they name the same key, step, label, file or mode, in the same case: the same mode, argument and way of being called. When only a paraphrase links them, the item is Needs review.
- **Quotes:** Quote the exact words, as they are, in inline code, with `path:line`; a transcript side cites its turn. Quote only the sentence that conflicts.
- **Script candidates:** Recommend adding a check to the validator only for the exact-match and existence parts marked as Validator candidate. Never recommend a check the validator already has, or that `check-markdown-lint` or `check-shell-directives` cover.

## Exceptions

These are never reported as findings. When one applies and is documented, the item is Justified; when it is not documented, Needs review.

- Old names inside migration steps, when the repository has a release tag. With none, the migration step itself is Needs review, as C5 says.
- Sample chat in another language, such as an agent's example interaction or a skill's examples.
- Generated files.
- Verbatim copies of the canonical lines that the validator compares. In software-agent-skills, `scripts/validate-skills.sh` compares, in every skill, steps 1 to 8 of Step 0 and the options of step 4, with steps 3, 5 and 6 from the no-keys variant when the skill has no keys of its own; in every agent, the Language options and step 8; every copy of the Status block and of the Git exclude block; the copies of the blocks of `docs/prompt-rules.md`; and the coherence of option names (`scripts/check-names.js`). In another repository, its validator's code says which lines it compares.
- An evaluation verdict in capitals with its icon, as step 8 allows.
- Headings inside generated prompts.
- Steps 3, 5 and 6 of the no-keys variant of the setup block: they differ from the canonical block on purpose, and the validator compares them with the no-keys variant of `docs/onboarding.md`.
- Text that quotes a wrong form in order to forbid it, such as "never make an option like 'Other: type it'".
- Tool names given as examples, such as "in Claude Code, `@<agent>`".
