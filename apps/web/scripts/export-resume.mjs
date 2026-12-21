// Generates public/resume.json (JSON Resume shape, https://jsonresume.org/schema) from src/content,
// so `curl <site>/resume.json` returns the same facts as the page. Runs before every build
// (`prebuild`); run `npm run resume:export` by hand after editing content. Only fields the content
// files actually hold are written; anything missing is left out rather than guessed.
// lab.js is excluded on purpose: the System design lab is a design study, not work history.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { achievements, education } from '../src/content/education.js';
import { experience } from '../src/content/experience.js';
import { profile } from '../src/content/profile.js';
import { projectGroups } from '../src/content/projects.js';
import { skills } from '../src/content/skills.js';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '../public/resume.json');

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// "May 2025" → "2025-05", "2023" → "2023"; anything else (e.g. "Present") → undefined.
function isoDate(text) {
  const t = text.trim();
  const monthYear = /^([A-Za-z]{3})[a-z]*\.? (\d{4})$/.exec(t);
  if (monthYear) {
    const m = MONTHS.indexOf(monthYear[1].toLowerCase());
    return m === -1 ? undefined : `${monthYear[2]}-${String(m + 1).padStart(2, '0')}`;
  }
  return /^\d{4}$/.test(t) ? t : undefined;
}

// "May 2025 – Present" → { startDate: '2025-05' } (no endDate while current).
function period(text = '') {
  const [start = '', end = ''] = text.split(/\s*[–-]\s*/);
  return { startDate: isoDate(start), endDate: isoDate(end) };
}

// "Pune, India" → { city: 'Pune', countryCode: 'IN' }.
const COUNTRY_CODES = { India: 'IN' };
function location(text = '') {
  const [city, country] = text.split(',').map((s) => s.trim());
  return { city: city || undefined, countryCode: COUNTRY_CODES[country] };
}

const lastPathPart = (url) => new URL(url).pathname.split('/').filter(Boolean).pop();

const { links } = profile;
const profiles = [
  links.github && { network: 'GitHub', username: lastPathPart(links.github), url: links.github },
  links.linkedin && { network: 'LinkedIn', username: lastPathPart(links.linkedin), url: links.linkedin },
].filter(Boolean);

const resume = {
  $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
  basics: {
    name: profile.name,
    label: profile.title,
    email: links.email,
    summary: profile.intro,
    location: location(profile.location),
    profiles,
  },
  work: experience.map((job) => ({
    name: job.company,
    position: job.role,
    location: job.location,
    ...period(job.period),
    summary: job.context,
    highlights: job.highlights,
  })),
  education: education.map((e) => ({
    institution: e.school,
    studyType: e.degree,
    ...period(e.period),
    score: e.cgpa ? `${e.cgpa} CGPA` : undefined,
  })),
  awards: achievements
    .filter((a) => a.type === 'award')
    .map((a) => ({ title: a.title, awarder: a.issuer, summary: a.detail })),
  certificates: achievements
    .filter((a) => a.type === 'certificate')
    .map((a) => ({ name: a.title, issuer: a.issuer })),
  skills: skills.map((s) => ({ name: s.group, keywords: s.items })),
  projects: projectGroups.flatMap((g) =>
    g.projects.map((p) => ({
      name: p.name,
      description: [p.kind, p.problem].filter(Boolean).join('. '),
      highlights: p.contribution,
      keywords: p.stack,
      url: p.url ?? p.repo,
    })),
  ),
};

// JSON.stringify drops undefined values, which is how missing fields are left out.
await mkdir(dirname(out), { recursive: true });
await writeFile(out, `${JSON.stringify(resume, null, 2)}\n`);
console.log(`Wrote ${out}`);
