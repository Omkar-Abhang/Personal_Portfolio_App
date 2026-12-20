// Outbound links for a project, live site first: the card shows the first, the case study all.
export function projectLinks({ url, repo }) {
  return [
    url && { href: url, text: `Visit ${new URL(url).hostname.replace(/^www\./, '')} ↗` },
    repo && { href: repo, text: 'View the code ↗' },
  ].filter(Boolean);
}
