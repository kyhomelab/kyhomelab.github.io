import rss from '@astrojs/rss';
import { site, getPosts } from '../lib/site';

export async function GET(context) {
  const posts = await getPosts();
  return rss({
    title: `${site.name}: writing`,
    description: site.description,
    site: context.site,
    items: posts.map((p) => ({
      title: p.title,
      description: p.description,
      pubDate: p.date,
      link: `/blog/${p.slug}/`,
    })),
  });
}
