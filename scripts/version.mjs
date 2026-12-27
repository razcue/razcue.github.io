// @summary: Print, bump or check the single version shared by the site and the API
// @usage: node scripts/version.mjs [patch|minor|major|X.Y.Z|--check]
//
// One version for the whole repo: the site (package.json) and the API
// (api/package.json), plus both lockfiles. See "Versioning & Releases" in
// AGENTS.md for the release process.
//
//   node scripts/version.mjs                    print the current version
//   node scripts/version.mjs patch|minor|major  bump and print the new version
//   node scripts/version.mjs 1.4.0              set an explicit version
//   node scripts/version.mjs --check            fail if the versions disagree
//                                               or CHANGELOG.md lacks the entry
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (file) => JSON.parse(readFileSync(join(root, file), 'utf8'));

const versions = () => ({
  'package.json': read('package.json').version,
  'package-lock.json': read('package-lock.json').version,
  'api/package.json': read('api/package.json').version,
  'api/package-lock.json': read('api/package-lock.json').version,
});

const arg = process.argv[2];

if (arg === '--check') {
  const found = versions();
  const unique = [...new Set(Object.values(found))];
  const problems = [];
  if (unique.length > 1) {
    problems.push(`versions differ: ${JSON.stringify(found)}`);
  }
  const changelogPath = join(root, 'CHANGELOG.md');
  const changelog = existsSync(changelogPath)
    ? readFileSync(changelogPath, 'utf8')
    : '';
  if (!changelog.includes(`## [${unique[0]}]`)) {
    problems.push(`CHANGELOG.md has no "## [${unique[0]}]" entry`);
  }
  if (problems.length) {
    console.error(`version check failed:\n- ${problems.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`version ${unique[0]} is consistent`);
} else if (!arg) {
  console.log(read('package.json').version);
} else if (/^(patch|minor|major|\d+\.\d+\.\d+)$/.test(arg)) {
  // npm updates package.json and its lockfile; no git commit or tag here,
  // the release commit and tag are made by hand (see AGENTS.md)
  const npm = (cwd, version) =>
    execFileSync(
      'npm',
      ['version', version, '--no-git-tag-version', '--allow-same-version'],
      { cwd: join(root, cwd), stdio: 'pipe' }
    );
  npm('.', arg);
  const next = read('package.json').version;
  npm('api', next);
  console.log(next);
} else {
  console.error(
    'usage: node scripts/version.mjs [patch|minor|major|X.Y.Z|--check]'
  );
  process.exit(1);
}
