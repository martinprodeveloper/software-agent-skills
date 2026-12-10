// Chooses the lint path and runs markdownlint-cli2, so that the model never composes a command
// that could run the project's own code.
// Usage: node lint.js --linter <auto|npx> -- <files or folders>, from the working folder.
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const VERSION = '0.24.2';
const TOOL = 'markdownlint-cli2';
const RULES = path.join(__dirname, '..', 'assets', 'rules.markdownlint.jsonc');
const CODE_CONFIG = /^(\.markdownlint-cli2\..+|\.markdownlint\.(cjs|mjs))$/;
const DATA_CONFIG = /^\.markdownlint\.(json|jsonc|yaml|yml)$/;
// macOS and Windows open ".MarkdownLint.cjs" when the tool asks for ".markdownlint.cjs", and macOS also
// takes some letters as others, such as the long s as "s". Upper then lower case folds both.
const fold = (name) => name.toUpperCase().toLowerCase();
const windows = process.platform === 'win32';
const cwd = fs.realpathSync(process.cwd());

function manual(reason, files = []) {
  console.log(`path: manual\nreason: ${reason}`);
  for (const file of files) console.log(`file: ${inside(file) ? path.relative(cwd, file) : file}`);
  process.exit(0);
}

// Markdown files of a folder, without .git, node_modules, hidden folders or symbolic links.
function markdownIn(target) {
  const stat = fs.lstatSync(target);
  if (stat.isSymbolicLink()) return [];
  if (!stat.isDirectory()) return target.toLowerCase().endsWith('.md') ? [target] : [];
  return fs.readdirSync(target, { withFileTypes: true })
    .filter((entry) => !entry.isSymbolicLink())
    .filter((entry) => !entry.isDirectory() || (entry.name !== 'node_modules' && !entry.name.startsWith('.')))
    .flatMap((entry) => markdownIn(path.join(target, entry.name)));
}

function ancestors(folder) {
  const parent = path.dirname(folder);
  return parent === folder ? [folder] : [folder, ...ancestors(parent)];
}

function hasPackageKey(file) {
  try {
    return TOOL in JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    // A package.json that cannot be read or parsed counts if it names the tool.
    try { return fs.readFileSync(file, 'utf8').includes(TOOL); } catch { return false; }
  }
}

function projectFiles(files) {
  const risky = new Set();
  const notes = new Set();
  const folders = new Set(files.flatMap((file) => ancestors(path.dirname(file))));
  const above = ancestors(cwd);
  for (const folder of new Set([...folders, ...above])) {
    // Config files count between each file and the working folder; outside it, up to the root.
    if (folder !== cwd && above.includes(folder)) continue;
    let names = [];
    try { names = fs.readdirSync(folder); } catch { continue; }
    for (const name of names) {
      const file = path.join(folder, name);
      const folded = fold(name);
      if (CODE_CONFIG.test(folded) || (folded === 'package.json' && hasPackageKey(file))) risky.add(file);
      if (DATA_CONFIG.test(folded)) notes.add(file);
    }
  }
  // The project's own copy of the tool, which npx would run.
  for (const folder of above) {
    for (const copy of [path.join('.bin', TOOL), path.join('.bin', `${TOOL}.cmd`), TOOL]) {
      const file = path.join(folder, 'node_modules', copy);
      if (fs.existsSync(file)) risky.add(file);
    }
  }
  return { risky: [...risky], notes: [...notes] };
}

const home = (() => { try { return fs.realpathSync(os.homedir()); } catch { return os.homedir(); } })();
// The home folder is not a project: what it holds, such as an nvm install, is the user's own.
const inside = (file) => cwd !== home && (file === cwd || file.startsWith(cwd + path.sep));

// PATH without relative entries, node_modules/.bin folders and folders of the project.
function safePath() {
  return (process.env.PATH || '').split(path.delimiter).filter((entry) => {
    if (!path.isAbsolute(entry)) return false;
    if (/node_modules[\\/]\.bin[\\/]?$/.test(entry)) return false;
    try { return !inside(fs.realpathSync(entry)); } catch { return false; }
  });
}

function find(name, folders) {
  for (const folder of folders) {
    const file = path.join(folder, windows ? `${name}.cmd` : name);
    try {
      const real = fs.realpathSync(file);
      if (!inside(real) && fs.statSync(real).isFile()) return { folder, real };
    } catch { /* not in this folder */ }
  }
  return null;
}

// [program, leading arguments] that run an installed copy without a shell; null when it cannot.
function runner(bin) {
  if (windows) {
    // The .cmd shim sits next to node_modules (global) or inside node_modules/.bin (npx cache).
    const folder = path.dirname(bin);
    const script = [path.join(folder, 'node_modules'), path.dirname(folder)]
      .map((modules) => path.join(modules, TOOL, `${TOOL}-bin.mjs`))
      .find((file) => fs.existsSync(file));
    return script ? [process.execPath, [script]] : null;
  }
  return /\.[cm]?js$/.test(bin) ? [process.execPath, [bin]] : [bin, []];
}

// Downloads the fixed version through npx and returns where it is. npx runs in an empty private
// folder: from the project, its .npmrc could change the download or inject code into the run.
function fetchWithNpx(folders) {
  const npx = find('npx', folders);
  if (!npx) manual('not-installed');
  const program = windows
    ? [process.execPath, path.join(npx.folder, 'node_modules', 'npm', 'bin', 'npx-cli.js')]
    : [npx.real];
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'lint-'));
  let result;
  try {
    // Its own package.json stops npm from looking for a project in the folders above.
    fs.writeFileSync(path.join(empty, 'package.json'), '{}');
    result = spawnSync(program[0], [...program.slice(1), '--yes', `--package=${TOOL}@${VERSION}`,
      '-c', windows ? `where ${TOOL}` : `command -v ${TOOL}`], {
      cwd: empty,
      encoding: 'utf8',
      env: { ...process.env, PATH: folders.join(path.delimiter) },
    });
  } finally {
    fs.rmSync(empty, { recursive: true, force: true });
  }
  const found = (result.stdout || '').split(/\r?\n/).find((line) => path.isAbsolute(line));
  if (result.status !== 0 || !found) {
    process.stderr.write(result.stderr || `${result.error?.message}\n`);
    manual('tool-failed');
  }
  return fs.realpathSync(windows && !found.endsWith('.cmd') ? `${found}.cmd` : found);
}

const [flag, linter, separator, ...targets] = process.argv.slice(2);
if (flag !== '--linter' || !['auto', 'npx'].includes(linter) || separator !== '--' || !targets.length) {
  console.error('Usage: node lint.js --linter <auto|npx> -- <files or folders>');
  process.exit(2);
}

let files;
try {
  files = targets.flatMap((target) => markdownIn(path.resolve(cwd, target)));
} catch (error) {
  console.error(error.message);
  process.exit(2);
}
if (!files.length) manual('no-markdown-files');

const { risky, notes } = projectFiles(files);
if (risky.length) manual('project-code', risky);

const folders = safePath();
const bin = linter === 'npx' ? fetchWithNpx(folders) : find(TOOL, folders)?.real;
const found = bin && runner(bin);
if (!found) manual('not-installed');

// ":" makes markdownlint-cli2 take each path literally, not as a glob.
const result = spawnSync(found[0], [...found[1], '--config', RULES, ...files.map((file) => `:${file}`)], {
  cwd,
  encoding: 'utf8',
  env: { ...process.env, PATH: folders.join(path.delimiter) },
});
if (result.error || ![0, 1].includes(result.status)) {
  process.stderr.write(result.stderr || `${result.error?.message}\n`);
  manual('tool-failed');
}
console.log(`path: tool\nfiles: ${files.length}\nerrors: ${result.status ? 'yes' : 'no'}`);
for (const note of notes) console.log(`note: ${note}`);
process.stdout.write(result.stdout + result.stderr);
