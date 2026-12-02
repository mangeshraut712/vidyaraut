import assert from 'node:assert/strict'
import { register } from 'node:module'
import test from 'node:test'

register('./helpers/ts-loader.mjs', import.meta.url)

const { sendChatMessage } = await import('../src/lib/openrouter.ts')

const jsonResponse = (body) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })

const withEnv = async (env, run) => {
  const originalFetch = globalThis.fetch
  const saved = {}
  for (const key of Object.keys(env)) {
    saved[key] = process.env[key]
    if (env[key] === undefined) delete process.env[key]
    else process.env[key] = env[key]
  }
  try {
    await run()
  } finally {
    globalThis.fetch = originalFetch
    for (const key of Object.keys(saved)) {
      if (saved[key] === undefined) delete process.env[key]
      else process.env[key] = saved[key]
    }
  }
}

test('assistant history is sent to the Responses API as output_text parts', async () => {
  await withEnv({ OPENAI_API_KEY: 'sk-test', OPENROUTER_API_KEY: undefined }, async () => {
    const bodies = []
    globalThis.fetch = async (_url, init) => {
      bodies.push(JSON.parse(init.body))
      return jsonResponse({
        id: 'resp_1',
        output: [{ type: 'message', content: [{ type: 'output_text', text: 'ok' }] }],
      })
    }

    const result = await sendChatMessage({
      messages: [
        { role: 'user', content: 'hi' },
        { role: 'assistant', content: 'hello' },
        { role: 'user', content: 'bye' },
      ],
      agent: 'portfolio',
    })

    assert.equal(result.content, 'ok')
    const [user1, assistant, user2] = bodies[0].input
    assert.equal(user1.content[0].type, 'input_text')
    assert.equal(assistant.role, 'assistant')
    assert.equal(assistant.content[0].type, 'output_text')
    assert.equal(assistant.content[0].text, 'hello')
    assert.equal(user2.content[0].type, 'input_text')
  })
})

test('an OpenRouter reply with null content is an error, not a null response', async () => {
  await withEnv({ OPENAI_API_KEY: undefined, OPENROUTER_API_KEY: 'or-test' }, async () => {
    globalThis.fetch = async () =>
      jsonResponse({ choices: [{ message: { role: 'assistant', content: null } }] })

    await assert.rejects(
      sendChatMessage({ messages: [{ role: 'user', content: 'hi' }], agent: 'portfolio' }),
      /No response from OpenRouter model/
    )
  })
})

test('an OpenRouter reply with text still returns it', async () => {
  await withEnv({ OPENAI_API_KEY: undefined, OPENROUTER_API_KEY: 'or-test' }, async () => {
    globalThis.fetch = async () =>
      jsonResponse({ choices: [{ message: { role: 'assistant', content: 'Hello there' } }] })

    const result = await sendChatMessage({
      messages: [{ role: 'user', content: 'hi' }],
      agent: 'portfolio',
    })
    assert.deepEqual(result, { content: 'Hello there', provider: 'openrouter' })
  })
})
