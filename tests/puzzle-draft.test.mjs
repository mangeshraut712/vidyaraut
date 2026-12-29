import assert from 'node:assert/strict'
import { register } from 'node:module'
import test from 'node:test'

register('./helpers/ts-loader.mjs', import.meta.url)
const { choosePuzzlePrompt, editPuzzleClue } = await import('../src/lib/puzzle-draft.ts')

test('queued choices replace only the previously inserted prompt', () => {
  const clue = 'Hint\n  मराठी शब्द\nदुसरी ओळ 🧩  '
  const initial = { text: clue, prefix: '' }
  const result = ['Hint', 'Hint', 'Explain'].reduce(choosePuzzlePrompt, initial)
  assert.equal(result.text, 'Explain\n' + clue)
  assert.equal(initial.text, clue)
})

test('editing the first line releases it while edits after the prompt keep it replaceable', () => {
  const draft = choosePuzzlePrompt({ text: '', prefix: '' }, 'Hint')
  const typed = editPuzzleClue(draft, 'Hint\nclue')
  assert.equal(choosePuzzlePrompt(typed, 'Explain').text, 'Explain\nclue')
  const edited = editPuzzleClue(typed, 'My hint\nclue')
  assert.equal(choosePuzzlePrompt(edited, 'Explain').text, 'Explain\nMy hint\nclue')
  assert.equal(choosePuzzlePrompt(editPuzzleClue(typed, ''), 'Explain').text, 'Explain\n')
})
