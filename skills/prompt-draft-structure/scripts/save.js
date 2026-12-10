// Source of every skill's scripts/save.js. Never edit the copies: run scripts/build-agents.sh.
// Saves this skill's preferences: reads a JSON object on standard input, with `language` and the
// skill's keys, and merges it into ~/.config/software-agent-skills/config.json. It writes only that
// file, keeps every other value and prints only what it wrote.
const fs = require("fs");
const path = require("path");
const os = require("os");

const skill = path.basename(path.join(__dirname, ".."));
const folder = path.join(os.homedir(), ".config", "software-agent-skills");
const file = path.join(folder, "config.json");
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

function fail(message) {
  process.stderr.write(message + "\n");
  process.exit(1);
}

let input;
try {
  input = JSON.parse(fs.readFileSync(0, "utf8"));
} catch {
  fail("The input is not valid JSON.");
}
if (!isObject(input)) fail("The input must be a JSON object.");

let config = {};
let target = file;
let mode = 0o600;
try {
  // A linked config file stays a link: the file it points to is the one written.
  target = fs.realpathSync(file);
  mode = fs.statSync(target).mode & 0o777;
  config = JSON.parse(fs.readFileSync(target, "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") fail("Not saved: the file could not be read or is not valid JSON: " + file);
}
if (!isObject(config) || (config.version !== undefined && config.version !== 1)) {
  fail("Not saved: the file is not a version 1 config: " + file);
}

const { language, version, ...keys } = input;
const written = { version: 1 };
config.version = 1;
if (language !== undefined) {
  if (!["en", "es", "pt"].includes(language)) fail("Not saved: language must be en, es or pt.");
  config.language = written.language = language;
}
if (Object.keys(keys).length) {
  config.skills = isObject(config.skills) ? config.skills : {};
  config.skills[skill] = { ...config.skills[skill], ...keys };
  written.skills = { [skill]: keys };
}

try {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const temporary = target + "." + process.pid + ".tmp";
  fs.writeFileSync(temporary, JSON.stringify(config, null, 2) + "\n", { mode, flag: "wx" });
  fs.renameSync(temporary, target);
} catch (error) {
  fail("Not saved: " + error.code + " writing " + file);
}
console.log("Saved in " + file + ":\n" + JSON.stringify(written, null, 2));
