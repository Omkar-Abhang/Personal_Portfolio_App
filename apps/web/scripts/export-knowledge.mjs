// Exports the site's content as the grounding data for the API's recruiter assistant.
// The API answers only from this file, so re-run `npm run knowledge:export` after editing
// src/content. lab.js is left out on purpose: it is a design study, not work history.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { education, achievements, recognition } from '../src/content/education.js';
import { experience } from '../src/content/experience.js';
import { profile, impact } from '../src/content/profile.js';
import { githubProfile, projectGroups } from '../src/content/projects.js';
import { skills } from '../src/content/skills.js';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '../../../services/api/app/knowledge/profile.json');

const knowledge = {
  profile,
  impact,
  projectGroups,
  githubProfile,
  experience,
  skills,
  education,
  achievements,
  recognition,
};

await mkdir(dirname(out), { recursive: true });
await writeFile(out, `${JSON.stringify(knowledge, null, 2)}\n`);
console.log(`Wrote ${out}`);
