const { test } = require('node:test')
const assert = require('node:assert/strict')
const subtitle = require('../lib/paper-subtitle')
const { checkRecord, checkTitle } = require('./verify-publications')

const record = {
  id: 'demo', name: 'Demo', title: 'Demo: A & B', description: 'A & B',
  doi: 'https://doi.org/10.1234/567', 'acm-dl': 'https://dl.acm.org/doi/10.1234/567'
}
const validate = (p, seen = new Map()) => checkRecord(p, p, p, seen)

test('display exact text, including titles without colons and independent project labels', () => {
  assert.equal(subtitle(record), 'A & B')
  assert.equal(subtitle({ name: 'Demo', title: 'Demo with Examples' }), 'with Examples')
  assert.equal(subtitle({ name: 'Demo', title: 'Demo (Examples): A Study' }), '(Examples): A Study')
  assert.equal(subtitle({ name: 'Demo', title: 'Demonstrating a Concept' }), 'Demonstrating a Concept')
  assert.equal(subtitle({ name: 'Demo', title: 'Demo' }), '')
})

test('an editorial paraphrase or stale generated title fails', () => {
  assert.throws(() => validate({ ...record, description: 'Short summary' }), /exact title/)
  assert.throws(() => checkRecord(record, record, { ...record, title: 'Old title' }, new Map()), /stale title/)
})

test('inconsistent buttons and duplicated DOIs fail, including hidden metadata', () => {
  assert.throws(() => validate({ ...record, doi: 'https://doi.org/10.1234/568' }), /different records/)
  const seen = new Map()
  validate(record, seen)
  assert.throws(() => validate({ ...record, id: 'other', external: 'https://example.org' }, seen), /already belongs/)
})

test('registry match decodes entities but rejects a demo, wrong paper or changed case', () => {
  checkTitle(record, 'Demo: A &amp; B')
  for (const wrong of ['Demonstration of Demo: A & B', 'Another Paper', 'Demo: a & B']) {
    assert.throws(() => checkTitle(record, wrong), /DOI title/)
  }
})
