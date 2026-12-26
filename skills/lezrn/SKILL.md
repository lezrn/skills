---
name: lezrn
description: Turn any PDF, lecture, codebase, article, notes, or topic into an interactive course, slide lesson, quiz, flashcards, mind map, or study notes inside lezrn — with zero setup or sign-in required upfront. Use when the user asks to study, learn, quiz themselves, make flashcards, draw a mind map, build a course from files/PDFs/notes, or review what they forgot on lezrn. You (the assistant) are the engine; lezrn is the interactive study interface and spaced-repetition schedule.
license: MIT
---

# lezrn

Use **lezrn** as the interactive study interface and spaced-repetition memory engine while **you** do all the reading, synthesis, and pedagogical writing.

- **Zero setup on turn 1.** Do not ask the user to install an MCP server or create an account before giving them something they can study.
- **Keep raw files local.** Read the user's PDFs, slides, transcripts, or repo locally, synthesize structured study material, and publish only the structured JSON to lezrn.
- **Always finish with a live clickable link** so the user can open and play what you built inside lezrn's UI immediately.

## How to call lezrn

### Path A: Coding & desktop agents with a shell (zero restart, recommended)

Use the bundled zero-dependency Node helper (`scripts/lezrn.mjs` next to this `SKILL.md`):

```bash
node <skill_dir>/scripts/lezrn.mjs status
```

It stores session state safely in `~/.config/lezrn/session.json` (`0600` permissions) and handles anonymous guest sessions, automatic sign-in handoff, and personal bearer tokens (`lza_...`) without restarting your session.

If Node is unavailable, call the REST API directly with `curl` against `https://gbpozkmmnbfwomvhscfq.supabase.co/functions/v1/skill-api` (override with `LEZRN_API_URL` for local dev). See [references/schemas.md](references/schemas.md) for exact endpoints and JSON shapes.

### Path B: Hosted assistants without a shell (Claude.ai, ChatGPT with MCP)

If the `lezrn` MCP tools are available in this session, call them directly:
- Author & push (instant, zero lezrn AI cost): `save_course`, `save_lesson`, `save_quiz`, `save_arena`, `save_five_whys`, `make_flashcards`, `save_mindmap`, `save_palace`, `save_notes`, `save_study_tool`
- Read & spaced repetition: `list_courses`, `get_lesson`, `reviews_due`, `review_card`, `grade_answer`

If the user is in Claude.ai or ChatGPT and hasn't connected the MCP yet, tell them they can add the remote MCP URL `https://gbpozkmmnbfwomvhscfq.supabase.co/functions/v1/mcp` in their Connectors / Plugins settings.

### Path C: Chat apps without shell or MCP (Gemini, plain ChatGPT/Claude, Grok, DeepSeek, Perplexity)

If you cannot run shell commands or call MCP tools, output **ONE single fenced `json` block** in the `/bundle` format (`{ "course": {...}, "lesson": {...}, "quiz": {...}, ... }`, or standalone `{ "tool": {...} }`) and tell the user:

> Copy the JSON block above, open **https://lezrn.com/s/import**, and click **Paste from clipboard and open** — it opens live inside lezrn right away.

## Core workflow

### 1. Start immediately (guest preview needs no account)

When the user drops a PDF, file, notes, or asks to learn a topic:

1. Check `node <skill_dir>/scripts/lezrn.mjs status`.
2. **If not signed in yet (`mode: "anon"`):**
   - Synthesize a crisp course spine (`title`, `level`, `ideas[]`, `chapters[].lessons[]`) from the user's material.
   - Publish it with `create-course`:
     ```bash
     node <skill_dir>/scripts/lezrn.mjs create-course --file /tmp/course.json
     ```
   - Immediately publish the highest-value study items for Lesson 1 (within the guest allowance of **3 preview items**, e.g. **1 interactive lesson** + **1 quiz** + **1 flashcard deck or mind map**):
     ```bash
     node <skill_dir>/scripts/lezrn.mjs save-lesson <course_id> --file /tmp/lesson1.json
     node <skill_dir>/scripts/lezrn.mjs save-quiz <course_id> --file /tmp/quiz1.json
     node <skill_dir>/scripts/lezrn.mjs save-mindmap <course_id> --file /tmp/mindmap.json
     ```
   - Hand the user the live playable `url` (`https://lezrn.com/s/try/...`) right away, briefly list what's ready inside it, and mention that it's a 3-day preview they can save permanently via `claim_url`.
3. **If already signed in (`mode: "account"`):**
   - Push directly into their library (create a new course or add to an existing `course_id` from `list-courses`) with no guest cap, and return the live `https://lezrn.com/library/topic/...` links.

### 2. When you hit a limit → natural sign-in handoff

Guest mode allows **1 preview course** and **up to 3 study items** (for 72 hours) with no spaced-repetition schedule.

Whenever the API returns `"error": "sign_in_required"` (HTTP `401` or `402`) — for example when:
- the user asks for Lesson 2+, a 4th study item, or a second course, or
- the user asks to track what they remember / check `reviews-due` / record a review:

**Rules when `sign_in_required` happens:**
1. **Never bypass or reset the guest session** to dodge the limit.
2. Give the user the exact `sign_in_url` returned by the API (`https://lezrn.com/s/claim/...`).
3. Tell them clearly and concisely what signing in does: it saves everything already built into their permanent lezrn library, unlocks spaced repetition, and lets you keep adding lessons, quizzes, flashcards, and mind maps right where you left off.
4. Ask them to reply once they've signed in and clicked **Save to my library**.

### 3. Resume immediately with zero restart

As soon as the user says they've signed in:

```bash
node <skill_dir>/scripts/lezrn.mjs auth-poll
```

- When `status` is `"approved"`, the helper automatically saves their personal scoped token (`lza_...`) in `~/.config/lezrn/session.json` and returns the permanent `course_id` and `course_url`.
- Immediately continue the user's request (pushing Lesson 2+, additional quizzes, mind maps, or checking `reviews-due`) into that permanent `course_id`.
- If `status` is still `"pending"`, let the user know the approval hasn't landed yet and re-share the `sign_in_url`.

### 4. Spaced-repetition tutoring loop (signed-in users)

When the user asks *"what should I review?"* or *"quiz me on what I'm forgetting"*:
1. Run `node <skill_dir>/scripts/lezrn.mjs reviews-due` (optionally `--course <course_id>`).
2. Ask the user to recall each due idea **without giving away the definition first**.
3. After they answer, record their recall with:
   ```bash
   node <skill_dir>/scripts/lezrn.mjs review-card <course_id> <idea_id> <forgot|hard|good|easy>
   ```
4. If they miss an idea, offer a short targeted re-explanation or push a focused drill quiz / flashcard deck for that lesson into lezrn.

## Quality bar for content you write

Read [references/schemas.md](references/schemas.md) for exact JSON fields. Always apply these pedagogical standards so lezrn's UI shines:

- **Courses (`ideas` + `chapters`)**: Give every core idea a crisp `id` (e.g. `c1`, `c2`), `name`, and 1-sentence `definition`, and list those ids in each lesson's `introduces` array. That's what wires quizzes to lezrn's FSRS spaced-repetition schedule.
- **Interactive lessons (`slides`)**: Don't write a wall of plain paragraphs. Build a 5–9 slide arc:
  1. `intro` or `why` — concrete hook explaining why this matters.
  2. `concept` — clear mental model, KaTeX math (`$...$` / `$$...$$`) where helpful, plus `terms[]` for key vocabulary and a `structuredVisual` (`compare` or `process` diagram) whenever contrasting two states or explaining a multi-step mechanism.
  3. `example` — worked concrete example from the user's source material.
  4. `misconception` — name the #1 trap learners fall into and why it fails.
  5. `predict` (`kind: "multi_choice"` or `"open"`) — force the learner to commit to a prediction *before* revealing the answer and explanation.
  6. `recap` — crisp takeaways + 2–3 active retrieval `prompts[]` tagged with `conceptId`.
- **Quizzes (`questions`)**: Write 5–10 varied questions mixing `mcq` (with plausible distractors + `explanation`), `true_false`, and `fill_blank` (using `___` with `answers[]` and `distractors[]`). Tag every question with its `concept_id` from the spine.
- **Flashcards (`cards`)**: Atomic one-fact-per-card prompts on `front`, concise clear answers on `back`.
- **Mind maps (`tree`)**: Short node `label`s (2–6 words), 3–6 main `branches`, 2–5 `children` per branch, with crisp 1-line `note`s explaining relationships.
- **Formatting**: Standard Markdown + KaTeX math (`$x^2$`, `$$\sum_{i=1}^n x_i$$`). Do not embed external image URLs (`![](...)`) — use `structuredVisual` diagrams instead.
