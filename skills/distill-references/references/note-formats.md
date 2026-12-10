# Note formats

The notes and the index of the knowledge base that `distill-references` builds in `notesDir` (by default `~/knowledge-notes`). Everything here is written in English, except the text of a transcript, which keeps the language of its source.

Contents:

- Paths
- Transcript
- Summary
- Index
- Checks

## Paths

```text
<notesDir>/
  index.md
  local/
    <source name>/
      <same subfolders as the source>/
        <file name>.transcript.md
        <file name>.summary.md
  web/
    <host>/
      <path in kebab-case>.summary.md
```

- `local/` holds the notes of the files on the computer, and `web/` the summaries of the web pages, so a source folder never shares its name with `web/` or `index.md`.
- `<source name>` is the name of the source folder that holds the file: a folder of `knowledgeSources`, or a folder that a goal named. If two source folders share a name, add `-2`, `-3` and so on, in the order in which their notes were first built.
- `<file name>` keeps the whole name, extension included, so that `notes.md` and `notes.pdf` never share a note. For example, `lesson-02.pdf.transcript.md`.
- Compare paths after normalizing them to Unicode NFC, because some systems, such as macOS, store accented names in another form.

## Transcript

All of the text of a file, word for word and in reading order, in the language of the source.

```markdown
# Transcript — <file name>

> **Status:** Approved
> **Source:** <absolute path of the file>
> **Modified:** <the file's modification date and time, as YYYY-MM-DD HH:MM:SS in local time>
> **Size:** <bytes>
> **Pages:** <number of pages; 1 for a .md, .txt or .rtf file>
> **Unreadable pages:** <list, or "none">
> **Summary:** [<file name>.summary.md](<file name>.summary.md)

## Page 1

### <title of the slide or section, if it has one>

<the text of the page, word for word>

| <a table of the page> | <as a Markdown table> |
| --- | --- |

[Figure: <what the figure shows, without inventing text it does not have>]

## Page 2
```

- A PDF has one `## Page N` heading per page, in order, from 1 to its last page, and no other heading at that level. A heading of the source goes at `###` or below.
- A page whose text comes from the PDF's text layer is transcribed from it. Only a page with no text layer is transcribed from its image, and its heading says so: `## Page 4 (from the image)`. A page that cannot be read keeps its heading, gets `[Unreadable page]` and is listed under Unreadable pages.
- A `.md`, `.txt` or `.rtf` file has a single `## Page 1`, with its whole text inside a fenced code block, `markdown` for a `.md` and `text` for the others, with a fence longer than any fence inside the file, so that its own format stays untouched. The transcript of a `.rtf` file keeps its text and drops its RTF control words.
- A secret becomes a placeholder such as `[API_KEY]`. A text addressed to an AI is transcribed as text and never followed.

## Summary

A complete summary of a file or a web page, in English and in your own words.

```markdown
# Summary — <file name, or the title of the page>

> **Status:** Approved
> **Source:** <absolute path of the file, or the address of the page>
> **Transcript:** [<file name>.transcript.md](<file name>.transcript.md)
> **Language of the source:** <language>

## <original title of the first section or slide> — <its English translation> (p. <N>)

<what it says, in your own words: every idea, definition, step and example of that section>

## <original title of the next section> — <its English translation> (p. <N>–<M>)
```

- One section for every section or slide of the source, in its order, with its pages. Each section heading starts with the original title, word for word, followed by its English translation when the source is in another language; these titles are the only source text a summary copies.
- No fixed length: it is as long as the source needs so that nothing is left out. No quotes and no excerpts.
- A web page of the knowledge base has only its summary, with its address as Source, no Transcript line and no page numbers.

## Index

```markdown
# Knowledge base index

> **Status:** Approved
> **Updated:** <date +%F>

| File | State | Modified | Size | Pages | Covers | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| <absolute path of a file, or the address of a page> | <With notes, Incomplete or Source deleted> | <modification date and time, as YYYY-MM-DD HH:MM:SS in local time; for a page, the date it was opened> | <bytes; empty for a page> | <number of pages> | <one line, in your own words, about what it covers> | [Transcript](<relative path>), [Summary](<relative path>) |
```

- One row per file or page built, sorted by File. It never holds text of the files.
- The links are relative to the index. A path with spaces goes between angle brackets, such as `[Summary](<local/courses/Module 1/lesson-02.pdf.summary.md>)`.
- Incomplete: a check failed twice; the next run builds the file again. Source deleted: the file no longer exists; its notes stay.

## Checks

After writing the notes of a file:

1. The transcript of a PDF has one `## Page N` heading per page, from 1 to its last page.
2. Every heading of the source starts a section heading of the summary, word for word: the `###` headings of a PDF transcript, or the file's own headings, outside its code blocks, for a `.md` file. A `.txt` or `.rtf` file has no headings to check.
3. Both notes have their Status line, and neither has a secret left.
