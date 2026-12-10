[Leer en español](README-es.md) · [Ler em português](README-pt.md)

# software-agent-skills

Software agents built from reusable skills. The first one, `prompt-architect`, is for prompt engineering; more agents for software development will come in later versions.

- **Agents:** Roles that talk with you, decide the next step and call skills. They run in Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot and OpenCode.
- **Skills:** They follow the Agent Skills format (`SKILL.md`), so they also work on their own in Codex, Cursor, Gemini CLI and other AI tools that support it. They are distributed through [skills.sh](https://skills.sh).

## Requirements

- [Node.js](https://nodejs.org) 22.20 or later, for `npx`: the skills CLI runs with it.
- An AI coding tool that supports Agent Skills: Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot or OpenCode for the agents, and any compatible tool for the skills.

## Quick start

```bash
npx skills@latest add martinprodeveloper/software-agent-skills --skill '*'
```

Then:

1. Open your AI tool and run the installer: `/software-agent-skills` in Claude Code, Cursor and GitHub Copilot, `$software-agent-skills` in Codex, or ask for it by name in Gemini CLI and OpenCode.
2. Call `prompt-architect` with your idea, in the same session. In Claude Code, write `@prompt-architect` and your idea; for other tools, see [Call an agent](#call-an-agent).
3. In Claude Code you can also run it as the whole session: type `/exit`, then `claude --agent prompt-architect`, and write your idea.

## Agents

| Agent | Description | Skills it uses | Start |
| --- | --- | --- | --- |
| `prompt-architect` | Turns an idea into a structured, self-audited prompt in English (a single prompt, a prompt chain or a master prompt), ready for your approval. | `prompt-draft-structure`, `prompt-audit-quality`, `check-markdown-lint`, `distill-references` | See [Call an agent](#call-an-agent) |

### Call an agent

Agents work in Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot and OpenCode. The installer copies each one in the native format of your tool.

| Tool | Call it in any session | Run it as the whole session |
| --- | --- | --- |
| Claude Code | `@prompt-architect` | `claude --agent prompt-architect` |
| Codex | Ask for it by name: "use the prompt-architect agent" | Not available |
| Cursor | `/prompt-architect` | Not available |
| Gemini CLI | `@prompt-architect` | Not available |
| GitHub Copilot | Pick it with `/agent` | `copilot --agent prompt-architect` |
| OpenCode | Ask for it by name | Set `default_agent` to `prompt-architect` |

Gemini CLI: since June 18, 2026, it no longer serves free, Google AI Pro or Google AI Ultra accounts. It keeps working with a Gemini Code Assist Standard or Enterprise license, or with a paid API key ([Google's announcement](https://developers.googleblog.com/en/an-important-update-transitioning-gemini-cli-to-antigravity-cli/)).

Tool access: only the Claude Code and Gemini CLI agents are limited to a list of tools. In Codex, Cursor, GitHub Copilot and OpenCode, the agent can use whatever your session allows, so check your tool's permissions.

## Skills

| Skill | Description | Argument |
| --- | --- | --- |
| [`software-agent-skills`](skills/software-agent-skills/) | Installer: Installs the agents in your AI tool, with the skills they need; asks the chat language, where to install and what to install; also updates and uninstalls. | None, `setup` or `uninstall` |
| [`prompt-draft-structure`](skills/prompt-draft-structure/) | Classifies a prompt idea and drafts it in English with a fixed structure and defensive rules. | `<idea>` or `setup` |
| [`prompt-audit-quality`](skills/prompt-audit-quality/) | Audits a prompt with a fixed checklist and gives one of four verdicts, without rewriting it. | `<prompt>` or `setup` |
| [`distill-references`](skills/distill-references/) | Builds your knowledge base from the folders and web pages you saved, a full transcript and a complete summary of every file, in a notes folder on your computer, and distills, in its own words and with your permission, the principles that serve your goal from those notes, a folder, a file or a page you name, or a web search for official sources; it saves the digest only if you confirm, to reuse it. Any agent can use it. | `<goal>`, `build` or `setup` |
| [`check-markdown-lint`](skills/check-markdown-lint/) | Checks Markdown files for lint errors after they are written, with markdownlint-cli2 or a built-in rule list, and fixes them only after you confirm. Any agent can use it. | `<file-or-folder>` or `setup` |
| [`check-shell-directives`](skills/check-shell-directives/) | Finds the shell command directives that make skills.sh show "Contains shell commands" and rewrites them as normal workflow steps after you confirm. Any agent can use it. | `<skill-folder>` or `setup` |
| [`check-repo-consistency`](skills/check-repo-consistency/) | Finds inconsistencies in a repository of skills and agents, such as rules that contradict each other, restatements that drifted or labels without every language, in a full review or in the last change, and recommends how to fix each one, without changing any file of the repository. Any agent can use it. | `full` or `change`, each optionally followed by a transcript path, `setup`, or none |
| [`evaluate-skill`](skills/evaluate-skill/) | Evaluates one skill folder: its format, description, instructions, context cost, unsafe content and overlap with other skills, and writes a test plan with and without the skill for a person to run. It reports and recommends, and never edits or approves the skill. Any agent can use it. | `<skill-folder>`, optionally followed by `static`, `overlap` or `full`; `results <test-plan-file>`; or `setup` |

### Use a skill

Call a skill with its name and the argument from the table: `/<skill>` in Claude Code, Cursor and GitHub Copilot, `$<skill>` in Codex, or ask for it by name in Gemini CLI and OpenCode. The tool also uses a skill on its own when your request fits its description. For example, in Claude Code:

```text
/prompt-audit-quality <paste your prompt here>
```

The first time, a skill asks only the settings it is missing; send `setup` as its argument to change them.

## Installation

### Option 1: skills.sh + installer (recommended)

1. Install every skill of the repository. The CLI asks for which AI tools (it calls them agents) and the scope:

   ```bash
   npx skills@latest add martinprodeveloper/software-agent-skills --skill '*'
   ```

2. In your AI tool, run the installer (in Claude Code):

   ```text
   /software-agent-skills
   ```

   It asks the chat language, where to install (this project or global) and what to install: the agents with the skills they use (recommended), the agents and all the skills, or only the skills.

3. Call an agent in the same session, followed by your idea (in Claude Code; for other tools, see [Call an agent](#call-an-agent)):

   ```text
   @prompt-architect a prompt to summarize this week's support tickets
   ```

   Or run it as the whole session: type `/exit`, then:

   ```bash
   claude --agent prompt-architect
   ```

   The agent asks nothing to start: it uses the recommended settings and shows them in its first result. Call it with `setup` (`@prompt-architect setup`) to change them. For a simple one-off change, it suggests asking for it directly; you can still build the prompt.

### Option 2: Only the skills

Every skill also works on its own, without the agents.

- **All the skills:** Run the command of option 1, step 1, and skip the installer. You get every skill, but not the agents, which chain the skills for you (for example, `prompt-architect` asks one block of questions, then drafts, audits, saves and lints the prompt).

  ```bash
  npx skills@latest add martinprodeveloper/software-agent-skills --skill '*'
  ```

- **One skill:**

  ```bash
  npx skills@latest add martinprodeveloper/software-agent-skills --skill <name>
  ```

- **Several skills:** Run the command without `--skill`: the CLI shows every skill of the repository, and you select them with the space bar.

### Option 3: Manual

Clone the repository, then copy the skill folders and the agent file by hand, at the scope you want:

```bash
git clone https://github.com/martinprodeveloper/software-agent-skills.git
cd software-agent-skills

# Global: available in every project
mkdir -p ~/.claude/skills ~/.claude/agents
cp -r skills/* ~/.claude/skills/
cp skills/software-agent-skills/assets/prompt-architect.md ~/.claude/agents/

# Or project: only this project, versioned with git
mkdir -p .claude/skills .claude/agents
cp -r skills/* .claude/skills/
cp skills/software-agent-skills/assets/prompt-architect.md .claude/agents/
```

For another tool, copy that tool's file from `skills/software-agent-skills/assets/` to its agents folder instead, for example `prompt-architect.codex.toml` as `~/.codex/agents/prompt-architect.toml`. The installer's Tools table lists every file and folder.

## Project or global

| Scope | Where it goes | Use it when |
| --- | --- | --- |
| Project | The skills and agents folders of your tool, in the project (in Claude Code, `.claude/skills/` and `.claude/agents/`) | You want the agents only in one project, or you want to version them with the team in git. |
| Global | The skills and agents folders of your tool, in your user folder (in Claude Code, `~/.claude/skills/` and `~/.claude/agents/`) | You want the agents in every project. |

In Cursor, Gemini CLI, GitHub Copilot and OpenCode, global skills can be in `~/.agents/skills/`, a folder these tools also read.

Install the skills and the agents at the same scope: a global agent used in another project does not find the skills installed only in this one. The installer recommends the scope where it finds the skills.

## Language and configuration

- The first time, the installer asks one question first: **the chat language** (`en`, `es` or `pt`). Agents and skills talk with you in that language.
- Everything else (agents, skills, generated prompts and saved files) is in English, except the transcripts of your knowledge base, which keep the language of each file, and the original titles that start each section of their summaries: models give better results with English instructions, and it uses fewer tokens.
- A prompt shown for review appears in your chat language; the version that is saved or copied is in English.
- Answers are saved in `~/.config/software-agent-skills/config.json`, one file shared by every agent and skill.
- To change the chat language, run `/software-agent-skills setup`. To change an agent's settings, start it and send `setup` as the first message, or after it finishes a task.

## Update

```bash
npx skills@latest update
```

Then run `/software-agent-skills` again: it compares the agent files and asks before overwriting the ones that changed.

Skills that the installer added stay on the release it installed, so `update` leaves them as they are: run `/software-agent-skills` to see the newest release and move to it.

`update` replaces each installed skill that changed in the repository, and the edits you made inside it are lost, without a warning from the skills CLI. To keep your own version, do not edit the installed copies: make your changes in your own clone or fork and install from it. With a fork, `npx skills@latest add <your-user>/software-agent-skills --skill '*'`, and `update` then follows your fork.

If you installed from a local folder, such as your own clone, `update` skips those skills. Run `add` again with the folder, then `/software-agent-skills`:

```bash
npx skills@latest add /path/to/software-agent-skills --skill '*'
```

It replaces the installed copies, so make your changes in the folder, not in the copies.

## Uninstall

```text
/software-agent-skills uninstall
```

It shows what it found (in this project and global) and asks what to uninstall, in the same order as the installer: the agents with the skills they use and the installer (recommended), the agents and all the skills, or only the skills, when no agent is installed. It removes the skills by name, so skills from other repositories stay, and it deletes the config, your saved corrections and the cache (`~/.cache/software-agent-skills/`) only when no skill of this repository is left. It never deletes the notes of your knowledge base (`~/knowledge-notes/` by default): it tells you where they are.

To remove the skills that stay, or skills you installed without the installer, remove them by name: `npx skills@latest remove <name>`, with `-g` for global skills.

## Roadmap

- **v1.0.0:** The `prompt-architect` agent with its skills, the installer and the skills that any agent can use.
- **Next:** More agents for software development, in later versions.

## Help

Found a problem or have a question? [Open an issue](https://github.com/martinprodeveloper/software-agent-skills/issues).

## Contributing

The conventions for agents and skills are in [AGENTS.md](AGENTS.md), with the checks to run after every change; the main one is `scripts/validate-skills.sh`.

## License

[MIT](LICENSE)
