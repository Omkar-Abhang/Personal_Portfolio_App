import { labPanels } from '../content/lab.js';
import { profile } from '../content/profile.js';
import { projectGroups } from '../content/projects.js';
import { projectLinks } from './projectLinks.js';
import { SECTIONS } from './sections.js';
import { applyTheme, currentTheme } from './theme.js';

// Command palette commands, built from the site content so they never drift from it.
// Each command: { id, group, label, hint?, keywords?, run(origin?) }. `keepOpen` commands stay in
// the palette and resolve to a status message; the rest run after the palette has closed.

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scroll to a section and move focus to its heading, so screen readers and Tab continue there.
function goToSection(id) {
  const section = document.getElementById(id);
  if (!section) return;
  section.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  const target = section.querySelector('h1, h2') ?? section;
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}

// SystemDesignLab selects the tab and scrolls on hashchange. Re-selecting the current hash fires
// no event (picking a tab also rewrites the hash silently), so dispatch one ourselves.
function openLabPanel(id) {
  const hash = `#lab-${id}`;
  if (window.location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else window.location.hash = hash;
  requestAnimationFrame(() => document.getElementById(`t-${id}`)?.focus({ preventScroll: true }));
}

function download(href) {
  const a = document.createElement('a');
  a.href = href;
  a.download = '';
  document.body.append(a);
  a.click();
  a.remove();
}

function openInNewTab(href) {
  window.open(href, '_blank', 'noopener');
}

async function copy(text, done, failed) {
  try {
    await navigator.clipboard.writeText(text);
    return done;
  } catch {
    // No clipboard API (insecure context) or permission denied: show the text instead.
    return failed;
  }
}

export function buildCommands() {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  const { email, github, linkedin } = profile.links;
  const curl = `curl -s ${window.location.origin}/resume.json`;
  const projects = projectGroups.flatMap((g) => g.projects);

  return [
    ...SECTIONS.map((s) => ({
      id: `go-${s.id}`,
      group: 'Go to',
      label: s.label,
      hint: 'Section',
      run: () => goToSection(s.id),
    })),
    ...labPanels.map((p) => ({
      id: `lab-${p.id}`,
      group: 'System design lab',
      label: p.tab,
      keywords: `${p.title} system design`,
      run: () => openLabPanel(p.id),
    })),
    ...projects.map((p) => ({
      id: `case-${p.name}`,
      group: 'Projects',
      label: p.name,
      hint: 'Case study',
      keywords: `${p.kind} ${p.stack.join(' ')} case study`,
      run: () => window.dispatchEvent(new CustomEvent('open-case', { detail: { name: p.name } })),
    })),
    {
      id: 'resume-primary',
      group: 'Actions',
      label: `Download ${profile.resume.primary.label}`,
      hint: 'PDF',
      keywords: 'cv',
      run: () => download(profile.resume.primary.href),
    },
    {
      id: 'resume-secondary',
      group: 'Actions',
      label: `Download ${profile.resume.secondary.label}`,
      hint: 'PDF',
      keywords: 'cv',
      run: () => download(profile.resume.secondary.href),
    },
    {
      id: 'copy-email',
      group: 'Actions',
      label: 'Copy email address',
      hint: email,
      keywords: 'contact mail',
      keepOpen: true,
      run: () => copy(email, 'Email copied', `Couldn't copy. The email is ${email}`),
    },
    {
      id: 'theme',
      group: 'Actions',
      label: `Switch to ${next} theme`,
      keywords: 'theme appearance mode light dark',
      run: (origin) => applyTheme(next, origin),
    },
    {
      id: 'assistant',
      group: 'Actions',
      label: 'Ask the recruiter assistant',
      keywords: 'chat questions ai bot',
      run: () => window.dispatchEvent(new CustomEvent('open-assistant')),
    },
    {
      id: 'copy-curl',
      group: 'Actions',
      label: 'Copy resume.json curl command',
      keywords: 'api json cli terminal',
      keepOpen: true,
      run: () => copy(curl, 'Command copied', `Couldn't copy. The command is ${curl}`),
    },
    { id: 'github', group: 'Links', label: 'GitHub profile', hint: 'New tab', keywords: 'code repositories', run: () => openInNewTab(github) },
    { id: 'linkedin', group: 'Links', label: 'LinkedIn profile', hint: 'New tab', run: () => openInNewTab(linkedin) },
    // Live sites only (a project's `url`); code repositories are in its case study.
    ...projects
      .filter((p) => p.url)
      .map((p) => ({
        id: `site-${p.name}`,
        group: 'Links',
        label: projectLinks(p)[0].text.replace(/\s*↗$/, ''),
        hint: 'New tab',
        keywords: `${p.name} live site`,
        run: () => openInNewTab(p.url),
      })),
  ];
}

// Every query word must match the label or keywords. Scores: label starts with the word >
// a label word starts with it > label contains it > keywords contain it. Best first; ties keep
// content order.
const score = (cmd, words) => {
  const label = cmd.label.toLowerCase();
  const keywords = `${cmd.group} ${cmd.keywords ?? ''}`.toLowerCase();
  let total = 0;
  for (const w of words) {
    if (label.startsWith(w)) total += 4;
    else if (label.split(/[\s(/·.-]+/).some((part) => part.startsWith(w))) total += 3;
    else if (label.includes(w)) total += 2;
    else if (keywords.includes(w)) total += 1;
    else return 0;
  }
  return total;
};

export function filterCommands(commands, query) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return commands;
  return commands
    .map((cmd, i) => ({ cmd, i, s: score(cmd, words) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((r) => r.cmd);
}
