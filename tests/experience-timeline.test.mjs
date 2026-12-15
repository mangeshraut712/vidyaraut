import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const MONTHS = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
}

function endMonthIndex(range) {
  const end = range.split('-').at(-1).trim()
  const match = end.match(/^([A-Za-z]+)\s+(\d{4})$/)
  assert.ok(match, `could not parse the end of "${range}"`)
  const month = MONTHS[match[1].slice(0, 3).toLowerCase()]
  assert.equal(typeof month, 'number', `unknown month in "${range}"`)
  return Number(match[2]) * 12 + month
}

test('homepage experience entries run from the latest role backward', async () => {
  const [page, messages] = await Promise.all([
    readFile(new URL('../src/app/[locale]/page.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/i18n/messages/en.json', import.meta.url), 'utf8').then(JSON.parse),
  ])
  const block = page.slice(page.indexOf('const experienceData'), page.indexOf('const educationData'))
  const keys = [...block.matchAll(/t\("experience\.(\w+)\.title"\)/g)].map((match) => match[1])

  assert.ok(keys.length >= 2, 'expected the homepage experience list')

  for (let index = 1; index < keys.length; index += 1) {
    const previous = keys[index - 1]
    const current = keys[index]
    const previousEnd = endMonthIndex(messages.experience[previous].date)
    const currentEnd = endMonthIndex(messages.experience[current].date)

    assert.ok(
      currentEnd <= previousEnd,
      `${current} (${messages.experience[current].date}) is listed after ${previous} (${messages.experience[previous].date})`,
    )
  }
})
