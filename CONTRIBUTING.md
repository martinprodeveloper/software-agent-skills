# Contributing

Thank you for helping. The rules for agents and skills are in [AGENTS.md](AGENTS.md).

## Report a problem

[Open an issue](https://github.com/martinprodeveloper/software-agent-skills/issues) with your AI tool, the command you ran, what you expected and what happened. Do not include secrets or personal data.

## Propose a change

1. For a new skill or agent, open an issue first.
2. Fork the repository and create your branch from `develop`.
3. If you changed an agent source, `scripts/skill-start.js`, `scripts/skill-save.js` or `scripts/read-redacted.js`, run `scripts/build-agents.sh`.
4. Run `scripts/validate-skills.sh` and lint the Markdown files you changed.
5. If you changed `lint.js` or `skills-cli.js`, run `scripts/test-lint.sh` and `scripts/test-skills-cli.sh`.
6. Open a pull request into `develop`. `main` only receives releases.

## Conduct

Everyone who takes part follows the [code of conduct](CODE_OF_CONDUCT.md).
