/**
 * Complete reverse-skill pack (88 bundled SKILL.md files) for AGH.
 *
 * Data-driven registration: on `apply` the plugin walks the bundled `skills/` and
 * `CTF-Sandbox-Orchestrator/` trees, parses the leading frontmatter of every
 * SKILL.md (name / description, including YAML block scalars) and registers each
 * one through the AGH `ctx.skills` surface with its full body. No manual
 * candidate list, so adding or deleting a directory keeps the catalog in sync.
 *
 * @module agh-reverse-skill
 */

import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = dirname(fileURLToPath(import.meta.url))

/** YAML block scalar indicator: `|` or `>`, optionally with chomping/indent digits. */
const BLOCK_SCALAR = /^([|>])[+-]?\d*$/

/** Read a YAML block scalar starting on the line after `start - 1`. */
function readBlockScalar(lines, start, style) {
  const raw = []
  let i = start
  for (; i < lines.length; i += 1) {
    const line = lines[i]
    if (line.trim() === '') {
      raw.push('')
      continue
    }
    if (!/^[ \t]/.test(line)) break
    raw.push(line)
  }
  while (raw.length > 0 && raw[raw.length - 1] === '') raw.pop()
  const indents = raw.filter((l) => l !== '').map((l) => l.match(/^[ \t]*/)[0].length)
  const indent = indents.length > 0 ? Math.min(...indents) : 0
  const text = raw.map((l) => (l === '' ? '' : l.slice(indent)))
  if (style === '|') return { value: text.join('\n').trim(), next: i }
  const folded = text.map((l, idx) => (l === '' ? '\n' : idx === 0 ? l : ` ${l}`)).join('')
  return { value: folded.replace(/\n{3,}/g, '\n\n').trim(), next: i }
}

/** Minimal frontmatter reader: name / description, with block-scalar support. */
function parseFrontmatter(text) {
  const src = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const fm = {}
  if (!src.startsWith('---')) return { fm, body: text }
  const end = src.indexOf('\n---', 3)
  if (end === -1) return { fm, body: text }
  const fmText = src.slice(3, end)
  const body = src.slice(end + 4)
  const lines = fmText.split('\n')
  for (let i = 0; i < lines.length; i += 1) {
    const m = lines[i].match(/^([A-Za-z0-9_-]+):[ \t]*(.*)$/)
    if (!m) continue
    const key = m[1]
    const value = m[2].trim()
    if (BLOCK_SCALAR.test(value)) {
      const block = readBlockScalar(lines, i + 1, value[0])
      fm[key] = block.value
      i = block.next - 1
      continue
    }
    fm[key] = value.replace(/^["']|["']$/g, '')
  }
  return { fm, body }
}

/** Recursively collect every SKILL.md under `dir`, sorted for stable output. */
function collect(dir) {
  const found = []
  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return found
  }
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) found.push(...collect(full))
    else if (entry.name === 'SKILL.md') found.push(full)
  }
  return found
}

/** Register every bundled SKILL.md on the AGH skills surface. */
export function apply(ctx) {
  const roots = [join(ROOT, 'skills'), join(ROOT, 'CTF-Sandbox-Orchestrator')]
  for (const root of roots) {
    for (const file of collect(root)) {
      let text
      try {
        text = readFileSync(file, 'utf8')
      } catch {
        continue
      }
      const { fm, body } = parseFrontmatter(text)
      const name = typeof fm.name === 'string' ? fm.name.trim() : ''
      if (!name) continue
      const description = typeof fm.description === 'string' ? fm.description.trim() : ''
      ctx.skills.register({ name, description, body })
    }
  }
}

export default apply
