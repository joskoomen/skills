#!/usr/bin/env node
// Checks a FRAME copy: will the app load it, and what is open or odd in it?
// Usage: node check.mjs "FRAME copy 2026-12-31.txt"
// Only reads the file. Changes nothing and sends nothing.
// Exit code: 0 the app loads it, 1 the app refuses it, 2 the file cannot be read.
import { readFileSync } from 'node:fs'

const MAX_BYTES = 5_000_000
const LETTERS = {
  f: ['the one task', 'what it does', 'what it does not do'],
  r: ['data it sees', 'the worst that can happen', 'limited access'],
  a: ['where it speaks', 'when it can post', 'notification rules'],
  m: ['what it does autonomously', 'what requires a human check', 'owner'],
  e: ['what we log', 'how often to review', 'the emergency stop'],
}

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v)
const isText = (v) => typeof v === 'string'
const isDay = (v) => isText(v) && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v))
const isTime = (v) => isDay(v) || (isText(v) && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(v) && !Number.isNaN(Date.parse(v)))
// The same rule as the app: one person, not a team and not two people.
const isOneName = (v) => {
  const s = v.trim()
  return Boolean(s) && !/[&,/+]/.test(s) && !/(^|\s)(and|en|und|et|og|och)(\s|$)/i.test(s) && !/^(team|[ée]quipe|equipo|equipa)(\s|$)/i.test(s)
}

const errors = [], notes = []

function checkAgent(a, where) {
  const wrong = (field, rule) => errors.push(`${where}, ${field}: ${rule}`)
  if (!isObject(a)) return void errors.push(`${where}: must be an object`)
  if (!isText(a.id) || !/^[\w-]{1,100}$/.test(a.id)) wrong('id', '1 to 100 letters a to z, digits, - or _')
  if (!Number.isInteger(a.order) || a.order < 0 || a.order > 1e6) wrong('order', 'a whole number from 0')
  if (!['Bot', 'AI', 'Agent'].includes(a.kind)) wrong('kind', '"Bot", "AI" or "Agent"')
  if (!isText(a.name)) wrong('name', 'must be text')
  for (const k of ['createdAt', 'updatedAt']) if (!isTime(a[k])) wrong(k, 'a UTC time such as 2026-12-31T14:30:05.000Z')
  for (const l of Object.keys(LETTERS)) if (!Array.isArray(a[l]) || a[l].length !== 3 || !a[l].every(isText)) wrong(l, 'exactly three texts')
  const r = a.reminder
  if (!isObject(r)) return void wrong('reminder', 'is missing')
  if (r.when !== null && !['week', 'month', 'quarter', 'own'].includes(r.when)) wrong('reminder.when', 'null, "week", "month", "quarter" or "own"')
  if (!isText(r.every) || !/^\d{0,3}$/.test(r.every)) wrong('reminder.every', 'text with at most three digits')
  if (!['days', 'weeks', 'months'].includes(r.unit)) wrong('reminder.unit', '"days", "weeks" or "months"')
  if (r.from !== null && !isDay(r.from)) wrong('reminder.from', 'null or a day such as 2026-12-31')
}

function look(a, where) {
  const note = (s) => notes.push(`${where}: ${s}`)
  if (!a.name.trim()) note('has no name')
  for (const [l, fields] of Object.entries(LETTERS)) fields.forEach((field, i) => {
    const s = a[l][i].trim()
    if (!s) note(l === 'm' && i === 2 ? 'no owner yet, so it is not ready' : `${l.toUpperCase()} is open: ${field}`)
    else if (/^not filled in yet\.?$/i.test(s)) note(`${l.toUpperCase()}, ${field}: "Not filled in yet." counts as an answer in the app. Use an empty text`)
    else if (l === 'm' && i === 2 && !isOneName(s)) note('the owner is not one name, so the app says it is not ready')
    // Says where, never what: the output may end up in a log.
    if (/-----BEGIN|\b(sk|pk|ghp|gho|glpat|xox[abp])[-_][\w-]{10,}|\bAKIA[A-Z0-9]{16}\b|\b(password|passwd|api[ _-]?key|secret|token)\s*[:=]\s*\S+/i.test(s)) note(`${l.toUpperCase()}, ${field}: looks like it holds a password or key`)
  })
  if (Date.parse(a.updatedAt) > Date.now() + 60_000) note('updatedAt is in the future. The app then keeps this version and ignores later changes')
  if (Date.parse(a.createdAt) > Date.parse(a.updatedAt)) note('createdAt is later than updatedAt')
  if (a.reminder.when === null) note('no reminder to look again. You set one in the app')
}

const path = process.argv[2]
let text
try {
  if (!path) throw new Error('Usage: node check.mjs <file>')
  text = readFileSync(path, 'utf8')
} catch (e) { console.error(e.message); process.exit(2) }

let d
if (Buffer.byteLength(text) > MAX_BYTES) errors.push('file: bigger than 5 MB')
try { d = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)) } catch { errors.push('file: the JSON is not valid') }
if (d !== undefined) {
  if (d.frame !== 'copy') errors.push('frame: must be "copy"')
  if (d.version !== 1) errors.push('version: must be 1')
  if (!isDay(d.savedOn)) errors.push('savedOn: a day such as 2026-12-31')
  if (!Array.isArray(d.agents) || !d.agents.length) errors.push('agents: must hold at least one agent')
  else {
    d.agents.forEach((a, i) => checkAgent(a, `agent ${i + 1}`))
    const ids = d.agents.map((a) => a?.id)
    ids.forEach((id, i) => { if (id !== undefined && ids.indexOf(id) !== i) errors.push(`agent ${i + 1}, id: the same as agent ${ids.indexOf(id) + 1}`) })
  }
}
if (!errors.length) {
  d.agents.forEach((a, i) => look(a, `agent ${i + 1}`))
  const names = d.agents.map((a) => a.name.trim().toLowerCase())
  names.forEach((n, i) => { if (n && names.indexOf(n) !== i) notes.push(`agent ${i + 1}: the same name as agent ${names.indexOf(n) + 1}. Is it in here twice?`) })
}
if (!/\.txt$/i.test(path)) notes.push('file: the name must end in .txt, or the app may not let you pick it')

console.log(errors.length ? 'REFUSED: the app does not load this file.' : `OK: the app loads this file. Agents: ${d.agents.length}.`)
if (errors.length) console.log(`\nTo fix:\n${errors.map((s) => `- ${s}`).join('\n')}`)
if (notes.length) console.log(`\nTo look at:\n${notes.map((s) => `- ${s}`).join('\n')}`)
process.exitCode = errors.length ? 1 : 0
