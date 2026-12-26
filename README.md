# lezrn Skill

**lezrn as the interface. Your LLM as the engine.**

Turn any PDF, lecture transcript, article, notes, or codebase into an interactive course inside [lezrn](https://lezrn.com) — complete with interactive slide lessons, quizzes, flashcards, drawable mind maps, study notes, and FSRS spaced repetition — using the LLM you already pay for.

## Install

```bash
npx skills add lezrn/skills
```

Works in Claude Code, Codex, Cursor, Antigravity, Windsurf, OpenClaw, and any agent that reads `SKILL.md`.

## How it works

1. **Zero setup on turn 1:** Drop a PDF or ask your agent *"turn this into a lezrn course with a quiz and mind map"*. Your LLM reads the file locally, authors the structured study content, and publishes a live playable preview link (`lezrn.com/s/try/...`) immediately — no MCP install, no restart, no account required upfront.
2. **Sign in only when you want to keep going:** Guest previews include 1 course and up to 3 study items for 72 hours. When you want to save your course permanently, add Lesson 2+, create another course, or turn on spaced-repetition tracking, your assistant gives you a one-click `lezrn.com/s/claim/...` link.
3. **Zero-restart continuation:** Click **Save to my library** on lezrn, tell your assistant you're signed in, and it seamlessly keeps adding to your library with a revocable personal token (`Customize → Connections → Assistants`).

## Using lezrn in Claude.ai or ChatGPT (MCP)

Hosted chat assistants without a shell can connect directly to lezrn's remote MCP server:

```text
https://gbpozkmmnbfwomvhscfq.supabase.co/functions/v1/mcp
```

Supported BYO-LLM MCP tools (instant, zero lezrn AI cost): `save_course`, `save_lesson`, `save_quiz`, `make_flashcards`, `save_mindmap`, `save_notes`, plus `list_courses`, `get_lesson`, `reviews_due`, `review_card`, and `grade_answer`.

## Privacy & compliance

- **Your LLM, your subscription:** lezrn never asks for your Anthropic/OpenAI/Google credentials or proxies consumer chat sessions.
- **Files stay local:** Your LLM reads PDFs and repos on your machine and sends only structured JSON study material to lezrn.
- **Revocable anytime:** Unclaimed guest previews carry `noindex, nofollow` and expire automatically after 72 hours. Connected assistants can be disconnected anytime in lezrn under **Customize → Connections**.
