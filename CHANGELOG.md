# Changelog

All notable changes to this plugin are documented here.

## 1.0.0

- Right Sidebar tab **Quick ask**: a narrow Q&A panel beside the conversation.
- Select text in an answer and press **Explain** to ask about it in one click.
- Model picker lists every route the profile's `ctx.llm` serves, grouped by
  provider; a route with an empty catalog is listed as unavailable, and the panel
  reports whether the DeepSeek account is signed in.
- Streaming answers over one plugin-owned `/api/quick-ask/ask` route, with stop,
  clear, and a panel-local transcript that never enters the session log.
- Built-in Markdown rendering for answers (bold, inline code, lists, headings,
  quotes, rules, fenced code) with no raw HTML injection.
- Save the transcript as Markdown, Word (`.docx`), text, HTML, or CSV — each entry
  numbered and stamped with the time it was asked. Files are assembled in the
  browser, so a Host restart cannot make older answers unsaveable.
- Localized English and Chinese display text, original icon, and this detail page.
