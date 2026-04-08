export type SearchResultItem = {
  id: string
  name: string
  category: string
  vibe: string
  description: string
  searchKeyword: string
}

const API_BASE = import.meta.env.DEV ? 'http://localhost:8787' : ''

export async function searchFashion(query: string, gender: string = 'any'): Promise<SearchResultItem[]> {
  const res = await fetch(`${API_BASE}/api/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, gender }),
  })
  const data = await res.json() as { items?: SearchResultItem[]; error?: string }
  if (!res.ok) throw new Error(data.error ?? 'Search failed')
  return data.items ?? []
}
