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
const credential =
  /^\.env(\..+)?$/.test(name) && !/\.(example|sample|template)$/.test(name) ||
  /\.(pem|key|p12|pfx|jks|keystore)$/.test(name) ||
  /^(id_(rsa|dsa|ecdsa|ed25519)|\.npmrc|\.netrc|\.pgpass|\.git-credentials|credentials(\.json)?)$/.test(name) ||
  [".ssh", ".aws", ".gnupg"].some((folder) => file.startsWith(path.join(os.homedir(), folder) + path.sep));
if (credential) fail("Credential file, not opened: " + asked);
if (content.includes(0)) fail("Not a text file, not opened: " + asked);

const mask = (kind) => "[API_KEY] (" + kind + ")";
let text = content.toString("utf8");

// A private key keeps its number of lines, so the line numbers below it do not move.
text = text.replace(/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(-----END [A-Z ]*PRIVATE KEY-----|$)/g,
  (block) => mask("private key") + "\n".repeat(block.split("\n").length - 1));

const KNOWN = [
  ["provider token", /\b(sk-[A-Za-z0-9_-]{16,}|[sr]k_(live|test)_[A-Za-z0-9]{12,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|glpat-[A-Za-z0-9_-]{16,}|npm_[A-Za-z0-9]{20,}|xox[abprs]-[A-Za-z0-9-]{10,}|AIza[A-Za-z0-9_-]{30,}|SG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,})/g],
  ["access key id", /\b(AKIA|ASIA)[A-Z0-9]{16}\b/g],
  ["web token", /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{5,}/g],
];
for (const [kind, pattern] of KNOWN) text = text.replace(pattern, mask(kind));

// A password inside an address, and the value after "Bearer".
text = text.replace(/\b([a-z][a-z0-9+.-]*:\/\/[^\s/:@]+:)(?!\$)[^\s/@]+(@)/gi, "$1" + mask("password") + "$2");
text = text.replace(/\b(Bearer\s+)(?=[A-Za-z0-9._~+/-]*\d)[A-Za-z0-9._~+/-]{16,}=*/g, "$1" + mask("token"));

// A value assigned to a name such as key, token, secret or password. Variables and placeholders stay.
const ASSIGNED = /((?:api[_-]?key|access[_-]?key|secret|token|passw(?:or)?d|pwd|private[_-]?key|client[_-]?secret)[A-Za-z0-9_.-]*["']?\s*[:=]\s*)(["']?)(?![$<{[])([^\s"'`,;]{8,})\2/gi;
text = text.replace(ASSIGNED, (all, before, quote, value) =>
  /[\d]|[^A-Za-z0-9_.()-]/.test(value) || quote ? before + quote + mask("secret value") + quote : all);

console.log(text.split("\n").map((line, index) => index + 1 + "\t" + line).join("\n"));
