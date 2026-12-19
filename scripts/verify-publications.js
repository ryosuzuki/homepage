const fs = require('fs')
const path = require('path')
const { decode } = require('he')
const yaml = require('js-yaml')
const paperSubtitle = require('../lib/paper-subtitle')

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
const fields = ['id', 'name', 'title', 'description', 'doi', 'acm-dl', 'pdf', 'pdfLabel', 'external']

function checkRecord(project, source, summary, seen) {
  const { id, name, title, description, doi } = project
  for (const field of fields) {
    if (project[field] !== source[field] || project[field] !== summary[field]) {
      throw new Error(`${id}: stale ${field} in project JSON or summary; rebuild content`)
    }
  }
  if (!name || !title || (description ?? '') !== paperSubtitle(project)) {
    throw new Error(`${id}: use the exact title, not an edited description. Expected: "${paperSubtitle(project)}"`)
  }
  const acm = project['acm-dl']
  const linked = acm && acm.match(/^https?:\/\/(?:dl\.acm\.org\/doi\/|doi\.org\/)(10\..+)$/i)
  if (!doi && !linked) return
  const match = doi && doi.match(/^https:\/\/doi\.org\/(10\.\d{4,9}\/[^?#\s]+)$/i)
  if (doi && !match) throw new Error(`${id}: expected a canonical https://doi.org/... link`)
  const key = (match || linked)[1]
  if (linked && linked[1].toLowerCase() !== key.toLowerCase()) {
    throw new Error(`${id}: ACM DL and DOI point to different records`)
  }
  const other = seen.get(key.toLowerCase())
  if (other) throw new Error(`${id}: DOI already belongs to ${other}`)
  seen.set(key.toLowerCase(), id)
  return key
}

async function getRecord(url) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) })
      if (res.status === 404) return null
      if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
      return await res.json()
    } catch (error) {
      if (attempt === 2) throw error
      await new Promise(resolve => setTimeout(resolve, 1500 * (attempt + 1)))
    }
  }
}

async function registeredTitle(doi) {
  const encoded = doi.split('/').map(encodeURIComponent).join('/')
  const crossref = await getRecord('https://api.crossref.org/works/' + encoded)
  if (crossref) {
    const { title, subtitle, DOI } = crossref.message
    if (DOI.toLowerCase() !== doi.toLowerCase()) throw new Error('unexpected DOI in Crossref response')
    return [title[0], subtitle?.[0]].filter(Boolean).join(': ')
  }
  const datacite = await getRecord('https://api.datacite.org/dois/' + encoded)
  if (!datacite || datacite.data.id.toLowerCase() !== doi.toLowerCase()) {
    throw new Error('no matching Crossref or DataCite record')
  }
  return datacite.data.attributes.titles[0].title
}

function checkTitle(project, registered) {
  const canonical = s => s.normalize('NFC').trim().replace(/\s+/g, ' ')
  if (canonical(project.title) !== canonical(decode(registered))) {
    throw new Error(`DOI title is "${registered}", not "${project.title}"`)
  }
}

async function main() {
  const block = read('pages/projects.js').match(/const ids = \[([\s\S]*?)\]/)[1]
  const ids = [...block.matchAll(/'([^']+)'/g)].map(m => m[1])
  if (!ids.length || ids.length !== new Set(ids).size) throw new Error('Empty or duplicate project IDs')
  const summary = JSON.parse(read('content/output/summary.json')).fileMap
  const seen = new Map()
  const online = process.argv.includes('--online')
  for (const id of ids) {
    const file = 'content/output/projects/' + id + '.json'
    const project = JSON.parse(read(file))
    const front = read('content/projects/' + id + '.md').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
    if (!front || project.id !== id || !summary[file]) throw new Error(`${id}: incomplete project metadata`)
    const doi = checkRecord(project, yaml.safeLoad(front[1]), summary[file], seen)
    if (online && doi) {
      try {
        checkTitle(project, await registeredTitle(doi))
      } catch (error) {
        throw new Error(`${id} (${doi}): ${error.message}`)
      }
    }
  }
  console.log(`Verified ${ids.length} paper titles; ${seen.size} unique DOIs${online ? ' matched to registry titles' : ' (offline)'}.`)
}

if (require.main === module) main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
module.exports = { checkRecord, checkTitle, registeredTitle }
