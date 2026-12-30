import type { Interview } from './interviews'
import type { LibraryArticle } from './library'

export type LibraryPost = Pick<
  Interview,
  'id' | 'title' | 'author' | 'avatar' | 'summary' | 'views' | 'likes' | 'favorites'
> & {
  article: LibraryArticle
}
export type FeedPost = Interview | LibraryPost

export function asLibraryPost(article: LibraryArticle): LibraryPost {
  return {
    id: 'library-' + article.id,
    article,
    title: article.title,
    summary: article.content.replace(/\s+/g, ' ').trim().slice(0, 200),
    author: article.creator,
    avatar: article.avatar,
    views: article.views,
    likes: article.likes,
    favorites: 0,
  }
}

// 推荐保持两个来源各自的原有顺序，交替呈现，剩余文章顺次排入。
export function mergeFeed(posts: Interview[], articles: LibraryPost[]): FeedPost[] {
  const result: FeedPost[] = []
  for (let i = 0; i < Math.max(posts.length, articles.length); i++) {
    if (posts[i]) result.push(posts[i])
    if (articles[i]) result.push(articles[i])
  }
  return result
}

interface Filters {
  q?: string
  source?: string
  sort?: string
  job?: string
  type?: string
}

export function selectFeed(feed: FeedPost[], { q, source, sort, job, type }: Filters) {
  const words = q?.trim().toLowerCase().split(/\s+/).filter(Boolean) ?? []
  const list = feed.filter((post) => {
    // 收录文章没有结构化岗位和招聘类型。按原文匹配，不为文章推断标签。
    if ('article' in post) {
      if (source === 'plaza') return false
      const text = [post.title, post.author, post.article.content].join(' ').toLowerCase()
      if (job && !text.includes(job.replace(/开发$/, ''))) return false
      if (type && !text.includes(type)) return false
      return words.every((word) => text.includes(word))
    }
    if (source === 'library' || (job && post.job !== job) || (type && post.type !== type))
      return false
    const text = [
      post.title,
      post.summary,
      post.company,
      post.job,
      post.type,
      post.author,
      ...post.sections.flat(),
    ]
      .join(' ')
      .toLowerCase()
    return words.every((word) => text.includes(word))
  })
  if (sort === 'latest') {
    const now = Date.now()
    const time = (post: FeedPost) =>
      'article' in post ? Date.parse(post.article.createdAt) : now - post.minutesAgo * 60000
    list.sort((a, b) => time(b) - time(a))
  }
  if (sort === 'hot') list.sort((a, b) => b.views - a.views || b.likes - a.likes)
  return list
}
