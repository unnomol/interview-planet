import libraryJson from './interviewLibrary.json'

export interface LibraryArticle {
  id: string
  title: string
  content: string
  createdAt: string
  creator: string
  avatar: number
  views: number
  likes: number
}

export interface LibrarySource {
  name: string
  url: string
  endpoint: string
}

export interface LibraryData {
  source: LibrarySource
  importedAt: string
  total: number
  imported: number
  rows: LibraryArticle[]
}

export const library = libraryJson as LibraryData

export function excerpt(article: LibraryArticle, length = 170) {
  const text = article.content.replace(/\s+/g, ' ').trim()
  return text.length > length ? text.slice(0, length).trimEnd() + '…' : text
}
