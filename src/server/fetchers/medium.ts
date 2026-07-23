import Parser from "rss-parser"

const parser = new Parser()

const TAGS = ["javascript", "typescript", "react", "nodejs", "python", "go", "kubernetes", "software-engineering"]

export async function fetchMedium() {
  const tag = TAGS[Math.floor(Math.random() * TAGS.length)]

  try {
    const feed = await parser.parseURL(`https://medium.com/feed/tag/${tag}`)
    return feed.items.slice(0, 10).map((item) => ({
      title: item.title || "",
      url: item.link || "",
      description: (item.contentSnippet || "").slice(0, 500),
      score: 0,
    }))
  } catch {
    return []
  }
}
