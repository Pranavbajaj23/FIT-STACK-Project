import { randomUUID } from 'node:crypto'

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const TEXT_MODEL = 'llama-3.3-70b-versatile'

const SEARCH_PROMPT = (query: string, gender: string) => `You are a fashion expert and personal stylist.
The user is searching a fashion wardrobe app for: "${query}"
The user's gender context / clothing preference is: "${gender}". Make sure all items strictly align with this gender's clothing section and styling on Ajio.

Return exactly 6 fashion items that are highly relevant to this search.
Each item should be something you can realistically buy on Luxe Ajio (an Indian fashion e-commerce site).
Make the items specific and varied — different categories, price points, and styling options.
IMPORTANT: The "searchKeyword" must be a broad, simple, and highly searchable phrase that works as a retail product search (e.g. "oversized linen shirt", "white sneakers", "cargo pants"). DO NOT make it overly hyper-specific (e.g. avoid "Ripped knee light blue jeans", just use "ripped jeans"). Highly specific strings often return 0 results on retail websites.

Respond with ONLY valid JSON (no markdown) in this exact shape:
{
  "items": [
    {
      "name": "display name of the item",
      "category": "one of: Tops, Bottoms, Dresses, Outerwear, Footwear, Accessories, Bags",
      "vibe": "2–4 word mood label (e.g. quiet luxury, street ready)",
      "description": "one sentence describing how to style this item",
      "searchKeyword": "highly searchable product keyword for Ajio"
    }
  ]
}

Rules:
- Interpret the query creatively if it is an aesthetic term (e.g. "clean girl", "dark academia", "Y2K")
- Items should feel curated, not generic
- "vibe" must be short and lowercase
- No placeholder or filler items`

export type SearchResultItem = {
  id: string
  name: string
  category: string
  vibe: string
  description: string
  searchKeyword: string
}

function parseSearchJson(content: string): SearchResultItem[] {
  const json = JSON.parse(content.trim()) as { items?: unknown }
  if (!json || !Array.isArray(json.items)) throw new Error('Invalid search response shape')

  return json.items
    .filter((x): x is Record<string, unknown> => !!x && typeof x === 'object')
    .map((x) => ({
      id: randomUUID(),
      name: typeof x.name === 'string' ? x.name : 'Fashion Item',
      category: typeof x.category === 'string' ? x.category : 'Clothing',
      vibe: typeof x.vibe === 'string' ? x.vibe : '',
      description: typeof x.description === 'string' ? x.description : '',
      searchKeyword: typeof x.searchKeyword === 'string' ? x.searchKeyword : String(x.name ?? ''),
    }))
}

export async function searchFashionWithGroq(
  query: string,
  apiKey: string,
  gender: string
): Promise<SearchResultItem[]> {
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: TEXT_MODEL,
      messages: [{ role: 'user', content: SEARCH_PROMPT(query, gender) }],
      temperature: 0.7,
      max_completion_tokens: 1024,
      response_format: { type: 'json_object' },
    }),
  })

  const raw = (await res.json()) as {
    error?: { message?: string }
    choices?: Array<{ message?: { content?: string } }>
  }

  if (!res.ok) {
    throw new Error(raw.error?.message ?? `Groq search failed (${res.status})`)
  }

  const text = raw.choices?.[0]?.message?.content
  if (!text) throw new Error('Empty response from Groq')

  return parseSearchJson(text)
}
