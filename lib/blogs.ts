/** Dr. Hammoud's external blogs. Latest posts come from each blog's RSS feed, refreshed hourly. */
export type Post = { title: string; link: string; date: string };
export type Blog = { id: string; url: string; feed: string; posts?: boolean; author?: RegExp; skipTitle?: RegExp };

export const BLOGS: Blog[] = [
  { id: 'familybusiness', url: 'https://familybusiness.wordpress.com/', feed: 'https://familybusiness.wordpress.com/feed/' },
  { id: 'sparkles', url: 'https://hammoudsparkles.wordpress.com/', feed: 'https://hammoudsparkles.wordpress.com/feed/', author: /Hania/i, skipTitle: /رامز|وزير الخارجية|هل نصبو/ },
];

const decode = (s: string) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'")
    .replace(/<[^>]+>/g, '').trim();
const tag = (x: string, t: string) => decode((x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1] || '');

export async function latestPosts(b: Blog, n = 5): Promise<Post[] | null> {
  try {
    const r = await fetch(b.feed, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000), headers: { 'User-Agent': 'haniahammoud.com feed reader' } });
    if (!r.ok) return null;
    const xml = await r.text();
    const items = xml.split(/<item[\s>]/).slice(1)
      .filter((it) => (!b.author || b.author.test(tag(it, 'dc:creator'))) && (!b.skipTitle || !b.skipTitle.test(tag(it, 'title'))))
      .slice(0, n);
    const posts = items.map((it) => ({ title: tag(it, 'title').replace(/\s*[–-]?\s*بقلم[\s\S]*$/, '').trim(), link: tag(it, 'link'), date: tag(it, 'pubDate') })).filter((p) => p.title && /^https?:\/\//.test(p.link));
    return posts.length ? posts : null;
  } catch {
    return null;
  }
}
