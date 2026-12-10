// Source of the scripts/read-redacted.js copies. Never edit the copies: run scripts/build-agents.sh.
// Prints a text file with line numbers and replaces every value that looks like a secret, so it does
// not reach the model. It refuses credential files and binary files, and it changes nothing.
const fs = require("fs");
const path = require("path");
const os = require("os");

function fail(message) {
  process.stderr.write(message + "\n");
  process.exit(1);
}

const asked = process.argv[2];
if (!asked) fail("Usage: node read-redacted.js <file>");

let file;
let content;
try {
  file = fs.realpathSync(asked);
  content = fs.readFileSync(file);
} catch (error) {
  fail("Could not read " + asked + ": " + error.code);
}

const name = path.basename(file).toLowerCase();
// Compared in lowercase, because macOS and Windows open ".SSH" as ".ssh", and against both the home
// path and what it links to.
const homes = [os.homedir()];
try {
  homes.push(fs.realpathSync(os.homedir()));
} catch {}
const credential =
  /^\.env(\..+)?$|\.env$|^\.envrc$/.test(name) && !/\.(example|sample|template)(\.env)?$/.test(name) ||
  /\.(pem|key|p12|pfx|jks|keystore)$/.test(name) ||
  /^(id_(rsa|dsa|ecdsa|ed25519)|\.npmrc|\.netrc|\.pgpass|\.pypirc|\.git-credentials|credentials(\.json)?)$/.test(name) ||
  homes.some((home) => [".ssh", ".aws", ".gnupg", ".kube", ".docker", ".terraform.d", ".config/gh", ".config/gcloud"]
    .some((folder) => file.toLowerCase().startsWith(path.join(home, folder).toLowerCase() + path.sep)));
if (credential) fail("Credential file, not opened: " + asked);
if (content.includes(0)) fail("Not a text file, not opened: " + asked);

const mask = (kind) => "[API_KEY] (" + kind + ")";
let text = content.toString("utf8");

// A private key keeps its number of lines, so the line numbers below it do not move.
text = text.replace(/-----BEGIN [A-Z0-9 ]*PRIVATE KEY(?: BLOCK)?-----[\s\S]*?(-----END [A-Z0-9 ]*PRIVATE KEY(?: BLOCK)?-----|$)/g,
  (block) => mask("private key") + "\n".repeat(block.split("\n").length - 1));

const KNOWN = [
  ["provider token", /\b(sk-[A-Za-z0-9_-]{16,}|[sr]k_(live|test)_[A-Za-z0-9]{12,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|glpat-[A-Za-z0-9_-]{16,}|npm_[A-Za-z0-9]{20,}|xox[abprs]-[A-Za-z0-9-]{10,}|AIza[A-Za-z0-9_-]{30,}|SG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,})/g],
  ["access key id", /\b(AKIA|ASIA)[A-Z0-9]{16}\b/g],
  ["web token", /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{5,}/g],
];
for (const [kind, pattern] of KNOWN) text = text.replace(pattern, mask(kind));

// A password inside an address, up to the last "@" before the host, and the value after "Bearer".
text = text.replace(/\b([a-z][a-z0-9+.-]*:\/\/[^\s/:@]+:)([^\s/]+)(@)/gi, (all, before, password, at) =>
  /^(\$\{\w+\}|\$[A-Z_][A-Z0-9_]*)$/.test(password) ? all : before + mask("password") + at);
text = text.replace(/\b(Bearer\s+)[A-Za-z0-9._~+/-]{16,}=*/g, "$1" + mask("token"));

// A value assigned to a name such as key, token, secret or password, on the same line or below it.
// The value is only looked ahead, never consumed, so a name inside another one is still found. Only
// the exact placeholder forms stay: code that reads a value is masked too, because a password can look
// like code. A variable is a placeholder only in capitals or inside ${}: "$ecret..." can be a password.
const ASSIGNED = new RegExp(
  String.raw`(?:api[_-]?key|access[_-]?key|secret|token|passw(?:or)?d|pwd|private[_-]?key|client[_-]?secret|key-data|auth(?![a-z]))` +
    String.raw`[A-Za-z0-9_.-]*["'\x60]?\s*[:=]>?=?(\s*(?:[|>][+-]?\s+)?)` +
    String.raw`(?=("[^"\n]{8,}|'[^'\n]{8,}|\x60[^\x60\n]{8,}|[^\s"'\x60]{8,}))`,
  "gi");
const VARIABLE = /^(\$\{\w+\}|\$[A-Z_][A-Z0-9_]*)$/;
const MARKER =
  /^(<[a-z _-]+>|\{\{[\w. ]*\}\}|\[API_KEY\]( \([a-z ]+\))?|change[_-]?me|example|placeholder|your[_-]([a-z]+[_-])*(key|token|secret|password|here)|x{8,}|\*{8,})$/i;
// The name of the next field, such as "username:", is not a value.
const FIELD = /^[A-Za-z_-]+:$/;

const hidden = [];
for (const match of text.matchAll(ASSIGNED)) {
  const [all, gap, found] = match;
  const quoted = /^["'\x60]/.test(found);
  const start = match.index + all.length + (quoted ? 1 : 0);
  const value = quoted ? found.slice(1) : found.replace(/[,;)}\]]+$/, "");
  if (VARIABLE.test(value) || MARKER.test(value) || VARIABLE.test(found) || MARKER.test(found) || FIELD.test(value)) continue;
  // A word followed by more words on the same line is a sentence: "Token: whatever the server sends".
  const rest = text.slice(start + value.length).split("\n", 1)[0];
  if (!quoted && !gap.includes("\n") && /^[A-Za-z_-]+$/.test(value) && /^[ \t]+[A-Za-z]/.test(rest)) continue;
  if (value.startsWith("[API_KEY]")) continue;
  hidden.push([start, start + value.length]);
}
// Overlapping values become one, so no end of a longer value stays. The matches come in order, but a
// value can start before the one found before it ends.
const merged = [];
for (const [from, to] of hidden.sort((x, y) => x[0] - y[0])) {
  const last = merged[merged.length - 1];
  if (last && from <= last[1]) last[1] = Math.max(last[1], to);
  else merged.push([from, to]);
}
for (const [from, to] of merged.reverse()) text = text.slice(0, from) + mask("secret value") + text.slice(to);

console.log(text.split("\n").map((line, index) => index + 1 + "\t" + line).join("\n"));
