import { useState } from 'react';
import { profile } from '../content/profile.js';
import { ArrowIcon, DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon } from './Icons.jsx';
import Section from './Section.jsx';

// Roadmap step 6 adds a contact form backed by FastAPI (POST /api/contact).
function CopyEmail({ email }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="rounded-lg border border-line px-4 py-3 font-mono text-sm text-slate transition-colors hover:border-blue-ink hover:text-blue-ink"
    >
      <span aria-live="polite">{copied ? 'Copied ✓' : 'Copy email'}</span>
    </button>
  );
}

function LinkRow({ href, Icon, label, detail, ...rest }) {
  return (
    <a
      href={href}
      className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-white p-5 transition-colors hover:border-blue-ink"
      {...rest}
    >
      <span className="flex items-center gap-4">
        <span className="grid size-10 place-items-center rounded-lg bg-paper text-ink ring-1 ring-line">
          <Icon />
        </span>
        <span>
          <span className="block font-medium text-ink">{label}</span>
          <span className="block font-mono text-xs text-slate">{detail}</span>
        </span>
      </span>
      <ArrowIcon className="text-slate transition-colors group-hover:text-blue-ink" />
    </a>
  );
}

export default function ContactSection() {
  const { links, resume } = profile;
  return (
    <Section id="contact" title="Have a system that needs to be reliable? Let's talk." tone="paper">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <p className="max-w-xl text-lg leading-relaxed text-slate">
            Whether it's a role, a project or a question about APIs, data pipelines or IoT, email is the fastest way to
            reach me.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${links.email}`}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue"
            >
              <MailIcon /> {links.email}
            </a>
            <CopyEmail email={links.email} />
          </div>
          <p className="mt-6 text-sm text-slate">Based in {profile.location}</p>
        </div>

        <div className="grid gap-3">
          <LinkRow href={links.github} Icon={GitHubIcon} label="GitHub" detail="github.com/Omkar-Abhang" target="_blank" rel="noreferrer" />
          <LinkRow href={links.linkedin} Icon={LinkedInIcon} label="LinkedIn" detail="linkedin.com/in/omkar-abhang" target="_blank" rel="noreferrer" />
          <LinkRow href={resume.primary.href} Icon={DownloadIcon} label={resume.primary.label} detail="PDF" download />
          <LinkRow href={resume.secondary.href} Icon={DownloadIcon} label={resume.secondary.label} detail="PDF" download />
        </div>
      </div>
    </Section>
  );
}
