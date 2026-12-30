interface Post {
  slug: string;
  tags: string[];
  pubDate: string;
}

/**
 * Posts to read after `current`: the ones sharing more tags first, then the
 * newest, so there is always something to read even when no tag matches.
 */
export function relatedPosts<T extends Post>(
  current: Pick<Post, 'slug' | 'tags'>,
  posts: T[],
  limit = 2
): T[] {
  const sharedTags = (post: T) =>
    new Set(post.tags.filter((tag) => current.tags.includes(tag))).size;

  return posts
    .filter((post) => post.slug !== current.slug)
    .sort(
      (a, b) =>
        sharedTags(b) - sharedTags(a) ||
        Date.parse(b.pubDate) - Date.parse(a.pubDate)
    )
    .slice(0, limit);
}
