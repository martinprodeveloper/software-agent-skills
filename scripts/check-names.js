// Coherence of option names across files. Called by scripts/validate-skills.sh; it changes nothing.
// Usage: node scripts/check-names.js [root]   (default: current directory)
// Prints one "<path><TAB><reason>" line per problem and nothing when everything is coherent.
//
// An "option row" is a row of a labels table whose English cell lists option names: two or more
// short capitalized names separated by commas, such as "Fix all, Cancel".
//   1. Count: every language cell of an option row lists as many names as the English one.
//   2. Used: every option name of a question (an option row that ends in Cancel, as AGENTS.md says every
//      question with options does) is written in the text of its skill (SKILL.md, references and the
//      other assets). For an agent, in its text outside the table rows. Other option rows, such as the
//      column headers of a report, are not checked here.
//   3. Spelling: a bold or quoted name in a skill, a README, the examples or the regression cases
//      that is not an option name but is almost the same as one (shares at least 75% of its words,
//      and not all of them, because a different article or word order is not a misspelling) is a stale
//      or misspelled copy, and is reported with the name it looks like.
const fs = require("fs");
const path = require("path");

const root = path.resolve(process.argv[2] || ".");
const problems = [];
const fail = (file, reason) => problems.push(`${file}\t${reason}`);

const read = (file) => {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return null;
  }
};
const list = (dir) => {
  try {
    return fs.readdirSync(dir).map((name) => path.join(dir, name));
  } catch {
    return [];
  }
};

const splitList = (cell) => cell.split(/,\s*/).map((part) => part.trim());
const isName = (part) => /^\p{Lu}/u.test(part) && !/[.?!`<:;()]/.test(part) && part.split(/\s+/).length <= 8;
// One column per language of the canonical Language question in docs/onboarding.md.
const languages = new Set((read(path.join(root, "docs", "onboarding.md")) ?? "").match(/^   - `[a-z-]+`: label "/gm) ?? []).size || 3;
const optionRows = (text) => {
  const rows = [];
  for (const line of text.split("\n")) {
    if (!line.startsWith("| ") || line.startsWith("| ---")) continue;
    const cells = line.replace(/^\|\s*|\s*\|\s*$/g, "").split(" | ").map((cell) => cell.trim());
    if (cells.length !== languages) continue;
    const names = splitList(cells[0]);
    if (names.length >= 2 && names.every(isName)) rows.push({ cells, names });
  }
  return rows;
};

// One unit per skill (its labels table lives in assets/labels.md) and per agent source.
const units = [];
for (const dir of list(path.join(root, "skills"))) {
  const skill = read(path.join(dir, "SKILL.md"));
  const labels = read(path.join(dir, "assets", "labels.md"));
  if (skill === null || labels === null) continue;
  const texts = [path.join(dir, "SKILL.md")];
  for (const sub of ["references", "assets"]) {
    for (const file of list(path.join(dir, sub))) {
      if (file.endsWith(".md") && path.basename(file) !== "labels.md") texts.push(file);
    }
  }
  units.push({ labelsFile: path.join(dir, "assets", "labels.md"), labels, texts });
}
const assets = path.join(root, "skills", "software-agent-skills", "assets");
for (const file of list(assets)) {
  const base = path.basename(file);
  if (!base.endsWith(".md") || base.split(".").length !== 2 || base === "labels.md") continue;
  const source = read(file);
  const withoutTables = source.split("\n").filter((line) => !line.startsWith("|")).join("\n");
  units.push({ labelsFile: file, labels: source, texts: [], inline: withoutTables });
}

const index = new Set();
for (const unit of units) {
  // A label of a single name, such as "Static and overlap", is a valid spelling too.
  for (const line of unit.labels.split("\n")) {
    if (!line.startsWith("| ") || line.startsWith("| ---")) continue;
    const first = line.replace(/^\|\s*/, "").split(" | ")[0].trim();
    if (isName(first)) index.add(first);
  }
  const rows = optionRows(unit.labels);
  const text = (unit.inline ?? unit.texts.map((file) => read(file) ?? "").join("\n")).toLowerCase();
  for (const { cells, names } of rows) {
    names.forEach((name) => index.add(name));
    cells.slice(1).forEach((cell, k) => {
      const count = splitList(cell).length;
      if (count !== names.length) {
        fail(unit.labelsFile, `the option row "${cells[0]}" lists ${names.length} names in English but ${count} in column ${k + 2}`);
      }
    });
    if (names[names.length - 1] !== "Cancel") continue;
    for (const name of names) {
      if (!text.includes(name.toLowerCase())) {
        fail(unit.labelsFile, `the option name "${name}" is in the labels table but the text of its skill never uses it`);
      }
    }
  }
}

const stop = new Set(["a", "an", "the", "your"]);
const words = (phrase) => new Set(phrase.toLowerCase().replace(/[^\p{L} ]/gu, "").split(/\s+/).filter((w) => w && !stop.has(w)));
const similarity = (a, b) => {
  const inter = [...a].filter((w) => b.has(w)).length;
  return inter / (a.size + b.size - inter);
};
const documents = [
  ...units.flatMap((unit) => unit.texts),
  ...units.filter((unit) => unit.inline !== undefined).map((unit) => unit.labelsFile),
  path.join(root, "docs", "regression-cases.md"),
  ...["README.md", "README-es.md", "README-pt.md"].map((name) => path.join(root, name)),
];
for (const file of documents) {
  const text = read(file);
  if (text === null) continue;
  const seen = new Set();
  for (const match of text.matchAll(/\*\*([^*\n]{3,50})\*\*|"(\p{Lu}[^"\n]{2,45})"/gu)) {
    const phrase = (match[1] ?? match[2]).trim().replace(/[:.]$/, "");
    if (seen.has(phrase) || index.has(phrase) || phrase.split(/\s+/).length > 6 || !/^\p{Lu}/u.test(phrase)) continue;
    seen.add(phrase);
    const mine = words(phrase);
    for (const name of index) {
      const other = words(name);
      const score = mine.size && other.size ? similarity(mine, other) : 0;
      if (score >= 0.75 && score < 1) {
        fail(file, `"${phrase}" looks like the option name "${name}"; write it as it is in the labels table`);
        break;
      }
    }
  }
}

if (problems.length) console.log(problems.join("\n"));
