const API_BASE = "https://api.stackexchange.com/2.3"

const TAGS = [
  "javascript", "typescript", "react", "next.js", "node.js",
  "python", "rust", "go", "docker", "kubernetes",
  "aws", "system-design", "microservices", "database",
]

export async function fetchStackOverflow() {
  const tag = TAGS[Math.floor(Math.random() * TAGS.length)]
  const url = `${API_BASE}/questions?order=desc&sort=hot&tagged=${tag}&site=stackoverflow&pagesize=10&filter=withbody`

  const res = await fetch(url, {
    headers: { "User-Agent": "DevDaily/1.0" },
  })

  if (!res.ok) return []

  const data = await res.json() as { items: { title: string; link: string; score: number; body: string }[] }

  return data.items.map((item) => ({
    title: item.title,
    url: item.link,
    description: item.body.replace(/<[^>]*>/g, "").slice(0, 500),
    score: item.score,
  }))
}
