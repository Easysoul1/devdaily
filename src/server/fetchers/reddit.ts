const API_BASE = "https://www.reddit.com/r"

const SUBREDDITS = ["programming", "webdev", "reactjs", "javascript", "typescript", "rust", "golang", "devops"]

export async function fetchReddit() {
  const sub = SUBREDDITS[Math.floor(Math.random() * SUBREDDITS.length)]
  const url = `${API_BASE}/${sub}/hot.json?limit=10`

  const res = await fetch(url, {
    headers: { "User-Agent": "DevDaily/1.0 (by /u/devdaily-bot)" },
  })

  if (!res.ok) return []

  const data = await res.json() as {
    data: { children: { data: { title: string; url: string; selftext: string; ups: number; permalink: string } }[] }
  }

  return data.data.children.slice(0, 10).map((child) => ({
    title: child.data.title,
    url: `https://reddit.com${child.data.permalink}`,
    description: child.data.selftext?.slice(0, 500) || "",
    score: child.data.ups,
  }))
}
