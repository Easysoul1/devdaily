const API_BASE = "https://dev.to/api"

const TAGS = ["webdev", "javascript", "react", "python", "go", "rust", "devops", "database", "tutorial"]

export async function fetchDevto() {
  const tag = TAGS[Math.floor(Math.random() * TAGS.length)]
  const url = `${API_BASE}/articles?top=1&tag=${tag}&per_page=10`

  const res = await fetch(url, {
    headers: { "User-Agent": "DevDaily/1.0" },
  })

  if (!res.ok) return []

  const data = await res.json() as { title: string; url: string; description: string; public_reactions_count: number; tags: string[] }[]

  return data.map((item) => ({
    title: item.title,
    url: item.url,
    description: item.description || "",
    score: item.public_reactions_count,
  }))
}
