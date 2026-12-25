import { getCollection } from 'astro:content';

export const site = {
  name: 'Kyle Stanley',
  role: 'Security engineer',
  tagline:
    'I write KQL detections for Microsoft Sentinel and Defender XDR, then test them against real attack data from my own lab.',
  description:
    'Security engineer. KQL detections for Microsoft Sentinel and Defender XDR, an Azure honeypot, a malware analysis pipeline and the home lab behind them.',
  email: 'kayjay18m@gmail.com',
  github: 'https://github.com/kyhomelab',
  linkedin: 'https://www.linkedin.com/in/kyle-stanley-homelab',
  resume: '/assets/kyle-resume.pdf',
  dashboard: 'https://grafana.kyhomelab.com',
  kqlRepo: 'https://github.com/kyhomelab/kql-queries',
};

export const nav = [
  { href: '/detections/', label: 'Detections' },
  { href: '/work/', label: 'Work' },
  { href: '/lab/', label: 'Lab' },
  { href: '/blog/', label: 'Writing' },
  { href: '/about/', label: 'About' },
];

const DATE_PREFIX = /^(\d{4}-\d{2}-\d{2})-/;

/** Posts, newest first. Slug and fallback date come from the Jekyll file name. */
export async function getPosts() {
  const entries = await getCollection('blog');
  return entries
    .map((entry) => {
      const fromName = entry.id.match(DATE_PREFIX)?.[1];
      return {
        entry,
        slug: entry.id.replace(DATE_PREFIX, ''),
        date: entry.data.date ?? new Date(`${fromName}T12:00:00Z`),
        title: entry.data.title.trim(),
        description: entry.data.description ?? entry.data.excerpt ?? '',
        tags: entry.data.tags.filter(Boolean),
        categories: entry.data.categories,
        image: entry.data['post-image'],
      };
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

export async function getWork() {
  return (await getCollection('work')).sort((a, b) => a.data.order - b.data.order);
}

export const isoDay = (d: Date) => d.toISOString().slice(0, 10);

export const longDate = (d: Date) =>
  d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
