// Runs the skills CLI without letting the project's npm settings reach it.
// Usage: node skills-cli.js <add|update|remove|list> [arguments], from the project folder.
//
// npx started in a project reads its .npmrc, which can change the download or inject code. So npx
// runs in an empty private folder only to get the CLI, which then runs here with node.
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const TOOL = 'skills';
const windows = process.platform === 'win32';
const real = (folder) => { try { return fs.realpathSync(folder); } catch { return folder; } };
const cwd = real(process.cwd());
// The home folder is not a project: what it holds, such as an nvm install, is the user's own.
const inside = (file) => cwd !== real(os.homedir()) && (file === cwd || file.startsWith(cwd + path.sep));

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

// PATH without relative entries, node_modules/.bin folders and folders of the project.
const folders = (process.env.PATH || '').split(path.delimiter).filter((entry) => {
  if (!path.isAbsolute(entry)) return false;
  if (/node_modules[\\/]\.bin[\\/]?$/.test(entry)) return false;
  try { return !inside(fs.realpathSync(entry)); } catch { return false; }
});
const env = { ...process.env, PATH: folders.join(path.delimiter) };

function findNpx() {
  for (const folder of folders) {
    try {
      const file = fs.realpathSync(path.join(folder, windows ? 'npx.cmd' : 'npx'));
      if (!inside(file) && fs.statSync(file).isFile()) {
        return windows
          ? [process.execPath, path.join(folder, 'node_modules', 'npm', 'bin', 'npx-cli.js')]
          : [file];
      }
    } catch { /* not in this folder */ }
  }
  return fail('npx was not found outside this project.');
}

function fetchCli() {
  const [program, ...leading] = findNpx();
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'skills-'));
  let result;
  try {
    // Its own package.json stops npm from looking for a project in the folders above.
    fs.writeFileSync(path.join(empty, 'package.json'), '{}');
    result = spawnSync(program, [...leading, '--yes', `--package=${TOOL}@latest`,
      '-c', windows ? `where ${TOOL}` : `command -v ${TOOL}`], { cwd: empty, encoding: 'utf8', env });
  } finally {
    fs.rmSync(empty, { recursive: true, force: true });
  }
  const found = (result.stdout || '').split(/\r?\n/).find((line) => path.isAbsolute(line));
  if (result.status !== 0 || !found) fail(result.stderr || result.error?.message || 'The skills CLI could not be downloaded.');
  return fs.realpathSync(windows && !found.endsWith('.cmd') ? `${found}.cmd` : found);
}

// [program, leading arguments] that run the CLI without a shell.
function runner(bin) {
  if (windows) {
    // The .cmd shim sits next to node_modules (global) or inside node_modules/.bin (npx cache).
    const folder = path.dirname(bin);
    const script = [path.join(folder, 'node_modules'), path.dirname(folder)]
      .map((modules) => path.join(modules, TOOL, 'bin', 'cli.mjs'))
      .find((file) => fs.existsSync(file));
    return script ? [process.execPath, script] : fail('The skills CLI could not be started.');
  }
  return /\.[cm]?js$/.test(bin) ? [process.execPath, bin] : [bin];
}

const args = process.argv.slice(2);
if (!args.length) fail('Usage: node skills-cli.js <add|update|remove|list> [arguments]');

const [program, ...leading] = runner(fetchCli());
const result = spawnSync(program, [...leading, ...args], { cwd, stdio: 'inherit', env });
if (result.error) fail(result.error.message);
process.exit(result.status ?? 1);
