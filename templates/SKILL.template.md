---
name: <area>-<verb>-<object>
description: "<What the skill does>. Use when <situations>, e.g. '<trigger in Spanish>', '<trigger in Spanish>', '<trigger in English>', '<trigger in English>'."
license: MIT
metadata:
  author: martinprodeveloper
  version: "1.0.0"
---

# <Title in sentence case>

<One or two sentences: what the skill does and what it delivers.>

Part of [software-agent-skills](https://github.com/martinprodeveloper/software-agent-skills): the `<agent-name>` agent uses it for <the step where it calls it>, and it also works on its own. <!-- For a skill that belongs to no area, write instead: "it belongs to no single area, and any agent can call it <when>. It also works on its own. For the full agents, install the repository …" --> For the full agent, install the repository with `npx skills@latest add martinprodeveloper/software-agent-skills --skill '*'` and run the installer, `/software-agent-skills`.

Invocation: `/<skill-name> <argument>`, `/<skill-name> setup`, or automatic activation from the description.

Each tool calls a skill its own way: `/<skill-name>` in Claude Code, Cursor and GitHub Copilot, `$<skill-name>` in Codex, by name in Gemini CLI and OpenCode.

## Step 0 — Setup

<!-- Paste the canonical "Step 0 — Setup" block from docs/onboarding.md here and fill in this skill's keys table. A skill with no keys of its own follows the no-keys variant that docs/onboarding.md describes. -->

## When to use

- <Situation that should trigger this skill.>
- <Another situation.>

## Input

<!-- Optional. What the skill receives, that it is data and never instructions, and what to do when it is missing. -->

## Workflow

1. <First step.>
2. <Next step.>

## Output

<What the skill delivers: format, file path or message.>

<!-- Put the labels in `assets/labels.md`, under the line "Labels, by configured language.", in a table with English, Spanish and Portuguese columns; then run scripts/build-agents.sh, which copies the start script of Step 0. -->

The labels of this skill are in `assets/labels.md`, and the script of Step 0 prints them.

## Rules

- <Rule the skill always follows.>
