# lezrn Skills

**The science of learning, turned into software — with your LLM as the engine and [lezrn](https://lezrn.com) as the interactive study interface.**

Every skill in this repo works **out of the box on turn 1** with zero MCP setup, zero session restart, and no upfront signup wall. Your coding assistant reads your PDFs, lecture notes, or codebase locally, authors structured study material using your existing LLM subscription, and gives you **one live unique lezrn link** (`lezrn.com/s/try/...`) that updates in real time as you study.

When you want to save your workspace permanently, add unlimited lessons, or turn on FSRS-5 spaced repetition, your assistant hands you a one-click claim link (`lezrn.com/s/claim/...`) and seamlessly keeps going without restarting.

## Install

Install all 6 skills at once:

```bash
npx skills add lezrn/skills
```

Or install a specific skill:

```bash
npx skills add lezrn/skills --skill make-study-tool
npx skills add lezrn/skills --skill memory-palace
npx skills add lezrn/skills --skill feynman-teach
npx skills add lezrn/skills --skill spaced-repetition
npx skills add lezrn/skills --skill exam-prep
npx skills add lezrn/skills --skill lezrn
```

Works in Claude Code, Codex, Cursor, Antigravity, Windsurf, OpenClaw, and any agent that reads `SKILL.md`.

## Included skills

| Skill | What it does |
|---|---|
| **[`lezrn`](skills/lezrn/SKILL.md)** | Flagship all-in-one skill — turn any PDF, lecture, repo, or notes into a structured course with interactive slide lessons, quizzes, flashcards, mind maps, and study notes. |
| **[`feynman-teach`](skills/feynman-teach/SKILL.md)** | Learn by teaching — Feynman student roleplay, Five Whys root-cause chains, Blurting (free recall), and Debate synced straight into lezrn's interactive Deep Dive & gap drills. |
| **[`memory-palace`](skills/memory-palace/SKILL.md)** | Memory engineering — turn abstract material into a multi-room Method of Loci Memory Palace with vivid sensory hooks, spatial cues, and mind maps. |
| **[`spaced-repetition`](skills/spaced-repetition/SKILL.md)** | Retrieval practice & FSRS-5 — atomic flashcards, diagnostic quizzes, hard-mode Arena challenges, and live due-review coaching synced to lezrn's forgetting-curve schedule. |
| **[`exam-prep`](skills/exam-prep/SKILL.md)** | Intelligent exam planning — triage a syllabus by exam weight × weakness, build time-budgeted cram plans, high-yield cheat sheets, and realistic practice tests. |
| **[`make-study-tool`](skills/make-study-tool/SKILL.md)** | Invent your own learning tools — have your coding assistant build a custom interactive HTML/CSS/JS/SVG study game, trainer, or simulation and host it live inside lezrn's sandboxed UI. |

## Hosted chat assistants (Claude.ai & ChatGPT via MCP)

Assistants without a shell can connect directly to lezrn's remote OAuth 2.1 MCP server:

```text
https://gbpozkmmnbfwomvhscfq.supabase.co/functions/v1/mcp
```

BYO-LLM write tools (instant, zero lezrn AI cost): `save_course`, `save_lesson`, `save_quiz`, `save_arena`, `save_five_whys`, `make_flashcards`, `save_mindmap`, `save_palace`, `save_notes`, `save_study_tool`, plus `list_courses`, `get_lesson`, `reviews_due`, `review_card`, and `grade_answer`.

## Privacy, compliance & safety

- **Your LLM, your subscription:** lezrn never asks for your Anthropic/OpenAI/Google credentials or proxies consumer chat sessions.
- **Files stay local:** Your LLM reads PDFs and repos on your machine and publishes only structured JSON study content.
- **Sandboxed custom tools:** Tools built with `make-study-tool` run inside lezrn's double-sandboxed iframe (`default-src 'none'`, zero network access, zero cookie/storage access).
- **Private & revocable:** Unclaimed guest links carry `noindex, nofollow` and expire automatically after 72 hours. Connected assistants can be revoked anytime in lezrn under **Customize → Connections**.
