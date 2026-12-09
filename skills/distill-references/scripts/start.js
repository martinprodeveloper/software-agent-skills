// Source of every skill's scripts/start.js. Never edit the copies: run scripts/build-agents.sh.
// Prints the shared config and the skill's labels in the configured language. It changes nothing.
const fs = require("fs");
const path = require("path");
const os = require("os");

const COLUMNS = { en: "English", es: "Spanish", pt: "Portuguese" };

let raw = "{}";
try {
  raw = fs.readFileSync(path.join(os.homedir(), ".config", "software-agent-skills", "config.json"), "utf8");
} catch (error) {
  // Only a missing file is an empty config: any other error must not look like one, or it would be overwritten.
  if (error.code !== "ENOENT") raw = "(could not be read: " + error.code + ")";
}
let language;
try {
  language = JSON.parse(raw).language;
} catch {}
console.log("Config:\n" + raw.trim());

const wanted = COLUMNS[language];
console.log("\nLabels (" + (wanted || "every language: " + Object.values(COLUMNS).join(" | ")) + "):");

let column = -1;
let header = true;
for (const line of fs.readFileSync(path.join(__dirname, "..", "assets", "labels.md"), "utf8").split("\n")) {
  if (!line.startsWith("|")) {
    header = true;
    continue;
  }
  const cells = line.slice(1, -1).split(/(?<!\\)\|/).map((cell) => cell.trim());
  if (header) {
    column = cells.indexOf(wanted);
    header = false;
    continue;
  }
  if (/^-+$/.test(cells[0])) continue;
  // A short label keeps its English name, so it can be matched; a sentence is clear on its own.
  if (!wanted || column < 0) console.log("- " + cells.join(" | "));
  else if (column === 0 || cells[0].length > 40) console.log("- " + cells[column]);
  else console.log("- " + cells[0] + " = " + cells[column]);
}
