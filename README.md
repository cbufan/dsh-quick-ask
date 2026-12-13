# Quick ask

A narrow question-and-answer panel that lives in the DSH right Sidebar, for the
terms a reply throws at you without explaining them.

## What it adds

- **A right Sidebar tab** named *Quick ask*. Open it from the Sidebar guide card, or
  from the tab strip's add control. It docks, resizes, splits, and floats like any
  other right Sidebar tab.
- **An *Explain* action** in the floating pill that appears when you select text in
  an answer. Pressing it puts the selection into the panel and asks about it
  immediately.

## How it answers

The panel sends each question to `ctx.llm`, the model service this DSH profile
already uses. Nothing is configured here: whatever route the profile offers shows
up in the model selector, with the profile's own credentials applied. A route whose
catalog is still empty — typically a signed-out DeepSeek account — is listed as
unavailable rather than hidden, and the panel says whether that account is signed
in. Press **Refresh** after signing in to reload the catalogs.

**On "free".** The `deepseek-account` route authenticates with your DeepSeek
account but calls the platform API, so it **spends platform balance**; it is not
the free `chat.deepseek.com` chat, and this plugin cannot reach that web chat — it
is a private, signed endpoint, and driving it would violate its terms. To ask the
panel for free, add a free upstream to the profile instead: a local Ollama, or any
OpenAI-compatible gateway with a free tier (`@deepseek-ai/dsh-llm-pi-ai` accepts
both through Settings → Models). It then appears in this panel automatically.

A short system prompt asks for a direct explanation in the language of the
question, with no preamble and no counter-questions.

## Saving the transcript

The **Save** row appears once the panel holds at least one question. Choose a
format and press it: the browser half assembles the file from exactly what the
panel shows and hands it to the browser as a download named
`quick-ask-<date>-<time>.<ext>`. It goes to the browser's download location — the
workspace directory is untouched. Every entry carries its index, the time the
question was asked, the question, and the answer. Nothing on the Host is involved,
so a Host restart or a plugin reload cannot make an older answer unsaveable.

| Format | Notes |
|---|---|
| Markdown `.md` | Headings and bold labels; paste back into a chat or a repo file. |
| Word `.docx` | A real OOXML package written by this plugin itself — no converter, no extra dependency, no network. Verified to open with `python-docx`. |
| Text `.txt` | Plain lines, no markup. |
| HTML `.html` | Standalone page with inline styles. |
| CSV `.csv` | Columns 序号 / 时间 / 问 / 答, with a UTF-8 BOM so Excel reads Chinese correctly. |

Headings follow the panel's language, and timestamps use the browser locale. Turns
saved by an older version without a timestamp export with the number only.

## What it does not do

- It is **independent of the conversation**. The current session's transcript is
  never sent, and the panel's own questions and answers never enter the session log.
  They are kept in one plugin-owned thread in memory on the Host, plus a copy in the
  browser's `localStorage` under `dsh.quick-ask.v1` so the panel survives a reload.
- It **does not call third-party chat websites**. Model access goes only through the
  DSH LLM service.
- The panel's transcript survives in the browser (`localStorage`); the Host's own
  copy of the thread is process memory and only feeds follow-up context.
- Turning the plugin off removes the tab, the *Explain* action, and the
  `/api/quick-ask/*` routes (`models`, `ask`, `reset`). Nothing else in DSH changes.

## Data that leaves the browser

One same-origin request per question to this plugin's own Host route, carrying the
question text, the chosen provider and model, and a random thread id. The Host
forwards it to the selected model route exactly as DSH would for any call. Saving
and clearing send no model traffic: the file is built in the browser, and only
`reset` touches the Host.
