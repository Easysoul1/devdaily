import * as cheerio from "cheerio"

export async function fetchGitHubTrending() {
  try {
    const res = await fetch("https://github.com/trending?since=weekly", {
      headers: { "User-Agent": "DevDaily/1.0" },
    })

    if (!res.ok) return []

    const html = await res.text()
    const $ = cheerio.load(html)
    const items: { title: string; url: string; description: string; score: number }[] = []

    $("article.Box-row").each((_, el) => {
      const titleEl = $(el).find("h2 a")
      const title = titleEl.text().trim().replace(/\s+/g, " ")
      const href = titleEl.attr("href") || ""
      const desc = $(el).find("p").text().trim()
      const stars = parseInt($(el).find(".octicon-star").parent().text().trim().replace(/,/g, ""), 10) || 0

      if (title) {
        items.push({
          title,
          url: `https://github.com${href}`,
          description: desc.slice(0, 500),
          score: stars,
        })
      }
    })

    return items.slice(0, 10)
  } catch {
    return []
  }
}
