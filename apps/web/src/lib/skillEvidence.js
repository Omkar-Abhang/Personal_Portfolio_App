// "Where I used it": maps a skill name to the projects and roles in src/content that show it.
// Pure and content-only. lab.js is left out on purpose: the System design lab is a design study,
// not evidence of production use.
import { experience } from '../content/experience.js';
import { projectGroups } from '../content/projects.js';
import { skillAliases, skillExclusions } from '../content/skills.js';

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Whole-word. Boundaries are "not a letter or digit" rather than \b, so terms that start or end with
// punctuation (C++, Node.js, TCP/IP) work and "Java" does not match "JavaScript". Terms with a capital
// letter (acronyms, proper nouns) are case-sensitive so "REST" and "React" skip "at rest" and
// "react to"; all-lowercase terms match any case.
const wordRegExp = (term) =>
  new RegExp(`(^|[^A-Za-z0-9])${escapeRegExp(term)}(?![A-Za-z0-9])`, /[A-Z]/.test(term) ? '' : 'i');

const termsFor = (skill) => [skill, ...(skillAliases[skill] ?? [])];

function firstMention(bullets, patterns) {
  return bullets.find((text) => patterns.some((re) => re.test(text))) ?? null;
}

const allProjects = projectGroups.flatMap((g) => g.projects);

/**
 * Projects match when a term equals a stack entry or appears in a contribution bullet; roles match
 * by tag or by a highlight that names the term. `why` / `quote` is the first bullet naming the
 * skill, or null when it is only listed in the stack/tags. skillExclusions names projects/companies
 * that never count for a skill.
 * @returns {{ projects: {name: string, why: string | null}[], roles: {company: string, role: string, quote: string | null}[] }}
 */
export function evidenceFor(skill) {
  const terms = termsFor(skill);
  const lower = new Set(terms.map((t) => t.toLowerCase()));
  const patterns = terms.map(wordRegExp);
  const listed = (items = []) => items.some((item) => lower.has(item.toLowerCase()));
  const excluded = new Set(skillExclusions[skill] ?? []);

  const projects = [];
  for (const p of allProjects) {
    if (excluded.has(p.name)) continue;
    const why = firstMention(p.contribution ?? [], patterns);
    if (why || listed(p.stack)) projects.push({ name: p.name, why });
  }

  const roles = [];
  for (const r of experience) {
    if (excluded.has(r.company)) continue;
    const quote = firstMention(r.highlights ?? [], patterns);
    if (quote || listed(r.tags)) roles.push({ company: r.company, role: r.role, quote });
  }

  return { projects, roles };
}
