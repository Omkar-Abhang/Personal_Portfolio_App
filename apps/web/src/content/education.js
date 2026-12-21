export const education = [
  {
    degree: 'Master of Computer Applications',
    short: 'MCA',
    school: 'Ajeenkya DY Patil University',
    location: 'Pune',
    period: '2023 – 2025',
    cgpa: '9.23',
  },
  {
    degree: 'Bachelor of Computer Applications',
    short: 'BCA',
    school: 'Savitribai Phule Pune University',
    location: 'Pune',
    period: '2020 – 2023',
    cgpa: '8.52',
  },
];

export const achievements = [
  {
    type: 'award',
    title: 'Best In-house Product Development Award',
    issuer: 'IESG Labs, 2025–26',
    detail: 'Won by Ginti.ai in my first year, for product architecture, delivery and engineering quality.',
  },
  {
    type: 'certificate',
    title: 'Machine Learning A–Z',
    issuer: 'Udemy, 2026',
    detail: 'ML, DL and AI with AWS, Python and R',
  },
  {
    type: 'certificate',
    title: 'Java Full Stack Development',
    issuer: 'Besant Technologies',
    detail: 'Full-stack Java certification',
  },
];

// Award ceremony photo (supplied by Omkar). Wording matches the plaque and the event screen.
export const recognition = {
  title: 'Best In-house Product Development Award',
  product: 'Ginti.ai',
  year: '2025–26',
  summary:
    'Ginti.ai, the footfall analytics platform I build ingestion pipelines and APIs for, was named the best in-house designed product of 2025–26.',
  image: {
    src: '/images/award-ginti-1600.webp',
    srcSet: '/images/award-ginti-900.webp 900w, /images/award-ginti-1600.webp 1600w',
    width: 1600,
    height: 1068,
    alt: 'Omkar receiving the Best In-house Product Development Award for Ginti.ai on stage with the team, in front of a screen reading "Best in-house designed product in 2025-26".',
  },
};
