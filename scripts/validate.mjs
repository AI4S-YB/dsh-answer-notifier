// Manifest and resource validation for CI; no dependencies beyond Node.js.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let failed = false;

function fail(message) {
  console.error(`✗ ${message}`);
  failed = true;
}

function pass(message) {
  console.log(`✓ ${message}`);
}

function read(relative) {
  return readFileSync(join(root, relative), 'utf8');
}

const pkg = JSON.parse(read('package.json'));

for (const field of ['name', 'version', 'license', 'engines', 'exports', 'files', 'dsh']) {
  if (!pkg[field]) fail(`package.json is missing "${field}"`);
}
if (pkg.license !== 'MIT') fail(`expected license MIT, found ${pkg.license}`);
if (typeof pkg.engines?.dsh !== 'string' || pkg.engines.dsh.trim() === '') {
  fail('engines.dsh must be a non-empty SemVer range');
} else {
  pass(`engines.dsh = ${pkg.engines.dsh}`);
}

const patchPath = pkg.dsh?.bundle?.patch;
if (typeof patchPath !== 'string' || !existsSync(join(root, patchPath))) {
  fail('dsh.bundle.patch must point to an existing file');
} else {
  const patch = read(patchPath);
  if (!patch.includes(`name: '${pkg.name}'`) && !patch.includes(`name: "${pkg.name}"`)) {
    fail(`bundle patch must name the package ${pkg.name}`);
  } else {
    pass('bundle patch names the package');
  }
}

const client = read('client.js');
if (!client.includes('window.__ModuleLoader__.load(')) {
  fail('client.js must register through window.__ModuleLoader__.load');
}
if (!client.includes(`id: '${pkg.name}'`) && !client.includes(`id: "${pkg.name}"`)) {
  fail(`client.js module id must equal the package name ${pkg.name}`);
} else {
  pass('client module id matches package name');
}

for (const [key, target] of Object.entries(pkg.exports ?? {})) {
  if (!key.includes('*')) {
    if (!existsSync(join(root, target))) fail(`export ${key} points to missing ${target}`);
    continue;
  }
  const directory = join(root, dirname(target));
  const extension = target.slice(target.lastIndexOf('.'));
  if (!existsSync(directory) || !readdirSync(directory).some((name) => name.endsWith(extension))) {
    fail(`export ${key} has no matching file for ${target}`);
  }
}
pass('all exports resolve');

const localeDirectory = join(root, 'locale');
const locales = existsSync(localeDirectory)
  ? readdirSync(localeDirectory).filter((name) => name.endsWith('.json'))
  : [];
for (const language of ['en', 'zh']) {
  if (!locales.includes(`${language}.json`)) fail(`missing locale/${language}.json`);
}
for (const file of locales) {
  const parsed = JSON.parse(read(join('locale', file)));
  if (typeof parsed.meta?.title !== 'string' || parsed.meta.title.trim() === '') {
    fail(`locale/${file} has no meta.title`);
  }
  if (typeof parsed.meta?.description !== 'string' || parsed.meta.description.trim() === '') {
    fail(`locale/${file} has no meta.description`);
  }
}
pass(`${locales.length} locale files have meta.title and meta.description`);

const icon = join(root, 'icon.svg');
if (!existsSync(icon)) fail('icon.svg is missing');
else if (statSync(icon).size > 256 * 1024) fail('icon.svg exceeds 256 KiB');
else pass('icon.svg present and within the size limit');

for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'LICENSE']) {
  if (!existsSync(join(root, file))) fail(`${file} is missing`);
  if (!Array.isArray(pkg.files) || !pkg.files.includes(file)) fail(`package.json files must include ${file}`);
}
if (!Array.isArray(pkg.files) || !pkg.files.includes('locale/*.json')) {
  fail('package.json files must include locale/*.json');
} else {
  pass('files list covers runtime and display resources');
}

if (failed) {
  console.error('Validation failed');
  process.exit(1);
}
console.log(`Validated ${pkg.name}@${pkg.version} (engines.dsh ${pkg.engines.dsh})`);
