/**
 * Host half of the Quick-ask panel.
 *
 * It owns two authenticated, plugin-private HTTP routes that its own browser half
 * calls with the page's existing credentials:
 *
 *   GET /api/quick-ask/models  -> configured providers, models, and the default
 *   GET /api/quick-ask/ask     -> text/event-stream of answer deltas
 *   GET /api/quick-ask/reset   -> forget one panel thread
 *
 * Every answer goes through the profile's own `ctx.llm` service, so model routing,
 * credentials, and any DeepSeek account sign-in stay DSH's business; this plugin
 * never talks to a provider endpoint itself. Exporting is the browser half's job.
 */

export const inject = ['llm', 'webServer']

const BASE = '/api/quick-ask'
const MAX_THREADS = 32
const MAX_TURNS = 24
const MAX_CHARS = 6000

const SYSTEM_PROMPT = [
  'You are a compact assistant in a side panel of an AI coding tool.',
  'The user asks about a term, option, or sentence they met in an earlier answer.',
  'Explain it directly: no preamble, no questions back, no offer to help further.',
  'Answer in the language of the question, in 1-3 short paragraphs or a compact list.',
  'Expand abbreviations and state the concrete meaning in this software context.',
].join(' ')

/** Derived, non-durable memory of what the panel asked, keyed by thread id. */
const threads = new Map()

function text(value) {
  if (value instanceof Error) return value.message || String(value)
  return String(value == null ? 'unknown error' : value)
}

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })
}

function remember(id, role, value) {
  let turns = threads.get(id)
  if (!turns) {
    turns = []
    threads.set(id, turns)
    while (threads.size > MAX_THREADS) threads.delete(threads.keys().next().value)
  }
  turns.push({ role: role, text: value.slice(0, MAX_CHARS), at: Date.now() })
  while (turns.length > MAX_TURNS) turns.shift()
  return turns
}

function history(turns, provider, model) {
  const out = []
  for (const turn of turns) {
    const content = [{ type: 'text', text: turn.text }]
    if (turn.role === 'user') out.push({ role: 'user', content: content })
    else out.push({ role: 'assistant', content: content, source: { kind: 'model', provider: provider, model: model } })
  }
  return out
}

async function readModels(ctx) {
  const providers = []
  for (const provider of ctx.llm.listProviders()) {
    let models = []
    try {
      models = await ctx.llm.listModels(provider.id)
    } catch {
      models = []
    }
    providers.push({
      id: provider.id,
      name: provider.name || provider.id,
      usable: models.length > 0,
      models: models.map((model) => ({ id: model.id, name: model.name || model.id })),
    })
  }
  let selection = null
  const defaults = ctx.get('agentDefaultModel')
  if (defaults && defaults.currentSelection) {
    try {
      const current = defaults.currentSelection()
      if (current && current.provider && current.model) selection = { provider: current.provider, model: current.model }
    } catch {
      selection = null
    }
  }
  // The DeepSeek account route is the free web quota. Its catalog stays empty
  // until the account is signed in, so the panel is told the account state too.
  let account = null
  const accounts = ctx.get('deepseekAccount')
  if (accounts && accounts.getState) {
    try {
      const view = await accounts.getState()
      if (view) {
        account = {
          status: view.status || 'unknown',
          usageUrl: (view.links && view.links.usageUrl) || '',
        }
      }
    } catch {
      account = null
    }
  }
  return { providers: providers, default: selection, account: account }
}

function ask(ctx, url, signal) {
  const question = (url.searchParams.get('q') || '').trim()
  const thread = url.searchParams.get('thread') || 'default'
  const provider = url.searchParams.get('provider') || ''
  const model = url.searchParams.get('model') || ''
  if (!question) return json({ error: 'empty question' }, 400)
  if (!provider || !model) return json({ error: 'no model selected' }, 400)

  const messages = history(threads.get(thread) || [], provider, model)
  remember(thread, 'user', question)
  messages.push({ role: 'user', content: [{ type: 'text', text: question }] })

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    start: async function (controller) {
      let answer = ''
      let failure = null
      const send = function (payload) {
        try {
          controller.enqueue(encoder.encode('data: ' + JSON.stringify(payload) + '\n\n'))
        } catch {
          // The reader is gone; the loop stops on its own through the signal.
        }
      }
      send({ start: true })
      try {
        for await (const chunk of ctx.llm.stream({
          provider: provider,
          model: model,
          messages: messages,
          system: SYSTEM_PROMPT,
          signal: signal,
        })) {
          if (chunk.type === 'text-delta') {
            answer += chunk.text
            send({ t: chunk.text })
          } else if (chunk.type === 'finish') {
            const reason = chunk.reason && chunk.reason.kind
            if (reason === 'error' || reason === 'aborted') {
              failure = (chunk.reason.failure && chunk.reason.failure.message) || reason
            }
          }
        }
      } catch (error) {
        failure = text(error)
      }
      if (failure) send({ error: failure })
      else if (answer.trim()) remember(thread, 'assistant', answer.trim())
      send({ done: true })
      try {
        controller.close()
      } catch {
        // Already closed by cancellation.
      }
    },
    cancel: function () {
      // The request signal tears the stream down; nothing else to release.
    },
  })

  return new Response(stream, {
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-store',
      'x-accel-buffering': 'no',
    },
  })
}

export function apply(ctx) {
  ctx.effect(function () {
    return ctx.webServer.register({
      kind: 'prefix',
      path: BASE,
      auth: 'required',
      resource: async function (request) {
        const url = new URL(request.url, 'http://dsh.local')
        const action = url.pathname.slice(BASE.length).replace(/^\/+/, '')
        if (action === 'models') {
          try {
            return json(await readModels(ctx))
          } catch (error) {
            return json({ error: text(error) }, 500)
          }
        }
        if (action === 'ask') {
          try {
            return ask(ctx, url, request.signal)
          } catch (error) {
            return json({ error: text(error) }, 500)
          }
        }
        if (action === 'reset') {
          threads.delete(url.searchParams.get('thread') || 'default')
          return json({ ok: true })
        }
        return json({ error: 'unknown endpoint' }, 404)
      },
    })
  }, 'quick-ask http routes')
}
