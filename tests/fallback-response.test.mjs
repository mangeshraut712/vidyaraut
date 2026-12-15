import assert from 'node:assert/strict'
import { register } from 'node:module'
import test from 'node:test'

register('./helpers/ts-loader.mjs', import.meta.url)

const { assistantAgents } = await import('../src/lib/assistant-agents.ts')
const { getFallbackResponse } = await import('../src/lib/openrouter.ts')

function quickAction(agentId, pattern) {
  const agent = assistantAgents.find((candidate) => candidate.id === agentId)
  const action = agent?.quickActions.find((prompt) => pattern.test(prompt))
  assert.ok(action, `expected a ${agentId} quick action matching ${pattern}`)
  return action
}

test('the portfolio skills quick action returns the skills answer', () => {
  const action = quickAction('portfolio', /\bskills\b/i)
  const answer = getFallbackResponse(action, 'portfolio')

  assert.match(answer, /Power BI/)
  assert.doesNotMatch(answer, /narrower question/)
})

test('the portfolio M.Tech quick action returns the education answer', () => {
  const action = quickAction('portfolio', /m\.tech/i)
  const answer = getFallbackResponse(action, 'portfolio')

  assert.match(answer, /Savitribai Phule Pune University/)
  assert.match(answer, /B\.Ed/)
  assert.doesNotMatch(answer, /decision-ready insights/)
})

test('the market tariffs quick action returns the tariff answer', () => {
  const action = quickAction('market', /\btariffs\b/i)
  const answer = getFallbackResponse(action, 'market')

  assert.match(answer, /Policy & Tariff Impacts/)
  assert.doesNotMatch(answer, /I can explain energy storage/)
})

test('a general about question still returns the profile summary', () => {
  const answer = getFallbackResponse('Tell me about Vidya', 'portfolio')

  assert.match(answer, /decision-ready insights/)
  assert.doesNotMatch(answer, /Savitribai Phule Pune University/)
})
