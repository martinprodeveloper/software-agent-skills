# Rules

The rule set of this skill. The manual path applies these rules; the tool path enables the same ones through `assets/rules.markdownlint.jsonc`. Keep both files in sync.

Apply each rule outside fenced code blocks, except MD031 and MD040, which are about the fences themselves.

## Rules that are on

| ID | Alias | What it checks | Fix example |
| --- | --- | --- | --- |
| MD001 | `heading-increment` | Heading levels go up one at a time (no `#` followed by `###`). | Change `### Usage` under `# Tool` to `## Usage`. |
| MD003 | `heading-style` | Every heading uses `#` (ATX), never underlined text. | Replace `Usage` + `=====` with `# Usage`. |
| MD004 | `ul-style` | All unordered lists of a file use the same marker. | Change the `*` items to `-` when the rest of the file uses `-`. |
| MD009 | `no-trailing-spaces` | No line ends with spaces. | Remove the spaces at the end of the line. |
| MD010 | `no-hard-tabs` | No tab characters; use spaces. | Replace the tab before `- item` with two spaces. |
| MD012 | `no-multiple-blanks` | Never two or more blank lines in a row. | Keep one blank line between the two paragraphs. |
| MD022 | `blanks-around-headings` | A blank line before and after every heading. | Add a blank line between `## Install` and the next line. |
| MD025 | `single-h1` | Only one `#` heading per file. | Change the second `# Notes` to `## Notes`. |
| MD031 | `blanks-around-fences` | A blank line before and after every fenced code block. | Add a blank line between the paragraph and the opening fence. |
| MD032 | `blanks-around-lists` | A blank line before and after every list. | Add a blank line between the paragraph and the first `- item`. |
| MD040 | `fenced-code-language` | Every opening code fence declares a language. | Change the opening fence to `` ```json ``. |
| MD047 | `single-trailing-newline` | The file ends with exactly one newline. | Remove the extra blank lines at the end, keeping one newline. |

## Rules that are off

| ID | Alias | Why it is off |
| --- | --- | --- |
| MD013 | `line-length` | Tables and long sentences are normal in docs and skills. |
| MD033 | `no-inline-html` | Prompts and skills use tags such as `<example>` and `<input>`. |
| MD041 | `first-line-heading` | Some files start with something else, such as a link to another language version. |

Every other markdownlint rule is off as well.
