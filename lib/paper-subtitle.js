// The second line is part of the paper title, never an editorial summary.
// A separate project label (e.g. Refazer) leaves the entire title visible.
module.exports = function paperSubtitle({ name, title }) {
  if (title === name) return ''
  for (const separator of [': ', ' ']) {
    const prefix = name + separator
    if (title.startsWith(prefix)) return title.slice(prefix.length)
  }
  return title
}
