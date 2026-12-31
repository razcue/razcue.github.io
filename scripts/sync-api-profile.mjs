// @summary: Regenerate api/lib/profile.json for the chat and Alexa from the resume config and i18n
// @usage: node scripts/sync-api-profile.mjs [--check]
//
// Generates api/lib/profile.json, the profile the chat and Alexa endpoints
// answer from, out of the same sources as the resume and the site:
//   - resume-build/configs/default.json  (summary, experience, skills, education, contact)
//   - src/i18n/en.ts                     (availability, target roles, projects)
//   - src/data/social.ts                 (public profiles)
// Run after changing either source: `npm run sync:api-profile`.
// `--check` exits with an error if the committed file is out of date (used in CI).
// Needs Node 22.18+ (imports the .ts i18n file with built-in type stripping).

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = join(root, 'api/lib/profile.json');

const resume = JSON.parse(
  readFileSync(join(root, 'resume-build/configs/default.json'), 'utf8')
);
const { default: en } = await import(join(root, 'src/i18n/en.ts'));
const { SOCIAL_URLS } = await import(join(root, 'src/data/social.ts'));

const profile = {
  name: 'Rayko Azcue',
  headline:
    'Software Engineer: reliable software designed to boost conversions and meet business objectives',
  yearsOfExperience: 8,
  summary: resume.summary,
  location: resume.contactInfo.location,
  languages: resume.skills.languages,
  openTo: {
    status: en.openTo.title,
    targetRoles: en.openTo.roles,
    availability: en.openTo.availability,
  },
  contact: {
    email: resume.contactInfo.email,
    phone: resume.contactInfo.phone,
    ...SOCIAL_URLS,
    website: 'https://razcue.github.io',
  },
  highlights: resume.experienceHighlights,
  experience: resume.experience.map((job) => ({
    company: job.company,
    role: job.title,
    location: job.location,
    period: job.dateRange,
    highlights: job.bullets,
  })),
  skills: {
    technical: resume.skills.technical,
    additional: resume.skills.additional,
  },
  education: resume.education.map(
    ({ institution, degree, location, date }) => ({
      institution,
      degree,
      location,
      date,
    })
  ),
  projects: en.projects.items.map((project) => ({
    title: project.title,
    description: project.description,
    technologies: project.technologies,
    status: en.projects.status[project.status] ?? project.status,
    openSource: project.license === 'MIT',
    url: project.liveUrl ?? project.githubUrl,
  })),
};

const json = `${JSON.stringify(profile, null, 2)}\n`;

if (process.argv.includes('--check')) {
  const current = existsSync(outputPath)
    ? readFileSync(outputPath, 'utf8')
    : '';
  if (current !== json) {
    console.error(
      'api/lib/profile.json is out of date. Run `npm run sync:api-profile` and commit it.'
    );
    process.exit(1);
  }
  console.log('api/lib/profile.json is up to date.');
} else {
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, json);
  console.log(`Wrote ${outputPath}`);
}
