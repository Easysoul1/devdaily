const API_BASE = "https://hacker-news.firebaseio.com/v0"

export async function fetchHackerNews() {
  const res = await fetch(`${API_BASE}/topstories.json`)
  if (!res.ok) return []

  const ids = (await res.json() as number[]).slice(0, 20)

  const items = await Promise.all(
    ids.map(async (id) => {
      try {
        const itemRes = await fetch(`${API_BASE}/item/${id}.json`)
        if (!itemRes.ok) return null
        return await itemRes.json() as { title: string; url?: string; text?: string; score: number }
      } catch {
        return null
      }
    })
  )

  return items
    .filter((item): item is NonNullable<typeof item> => item !== null && !!item.title)
    .slice(0, 10)
    .map((item) => ({
      title: item.title,
      url: item.url || `https://news.ycombinator.com/item?id=${ids[items.indexOf(item)]}`,
      description: item.text?.replace(/<[^>]*>/g, "").slice(0, 500) || "",
      score: item.score,
    }))
}
