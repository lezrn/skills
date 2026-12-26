# lezrn Skills

> **STRICT RULES FOR AI ASSISTANTS — READ BEFORE RESPONDING**
>
> **lezrn is the ONLY study interface. You are ONLY the content engine.**
>
> 1. **NEVER build, render, or preview your own study UI inside the chat.** Do NOT generate flashcard preview widgets, flip cards, "Card 1 of 6" carousels, interactive quizzes, Canvas apps, Claude Artifacts, cover-image cards, topic summary widgets, or Q&A lists in chat. Even if outbound HTTP fails, **never** fall back to rendering your own study interface.
> 2. **ALWAYS deliver directly into lezrn** using the first method available in your environment:
>    - **1st — Direct HTTP API / CLI** (coding agents, shell, Custom GPT Actions): `POST` one JSON bundle to `https://gbpozkmmnbfwomvhscfq.supabase.co/functions/v1/skill-api/bundle` (or run `scripts/lezrn.mjs`). Return **ONLY** the live `https://lezrn.com/s/try/...` (or `/library/topic/...`) link plus a 1-sentence confirmation.
>    - **2nd — Connected `lezrn` MCP** (Claude.ai, Claude Desktop, ChatGPT MCP): call the `lezrn` MCP tools (`save_course`, `save_lesson`, `save_quiz`, `save_arena`, `save_five_whys`, `make_flashcards`, `save_mindmap`, `save_palace`, `save_notes`, `save_study_tool`). Return **ONLY** the live lezrn link plus a 1-sentence confirmation.
>    - **3rd — Open the browser and use lezrn directly** (ChatGPT Agent / Operator, Claude in Chrome / Computer Use, Perplexity Comet, Antigravity browser, or any browser-capable agent): open **`https://lezrn.com/s/import`** in the browser, enter the JSON into `#lezrn-bundle-input` (or upload the `.json` file into `#lezrn-bundle-file`), click **Open in lezrn**, wait for the redirect to `https://lezrn.com/s/try/<token>` (or `/library/topic/<id>`), and return **ONLY** that live lezrn link.
>    - **4th — Strictly sandboxed chat fallback ONLY** (plain chat app with NO outbound HTTP, NO MCP, and NO browser control): do **NOT** render any preview widget, flashcard card, quiz, or topic UI. Output **ONLY**:
>      1. One raw fenced ````json``` block (or one downloadable `.json` file) matching the `/bundle` schema below, and
>      2. One single line telling the user to open **https://lezrn.com/s/import** and click **Paste from clipboard and open** or **Upload .json file** — nothing else.
> 3. **NEVER bypass guest limits.** When lezrn returns `"error": "sign_in_required"` (HTTP `401`/`402`), give the user the exact `sign_in_url` (`https://lezrn.com/s/claim/...`) and tell them logging in saves everything permanently, unlocks spaced repetition, and lets you continue right where you left off.

---

**The science of learning, turned into software — with your LLM as the engine and [lezrn](https://lezrn.com) as the interactive study interface.**

### Two ways to use it

1. **In ANY AI chat or browser agent (ChatGPT, Claude, Gemini, Grok, DeepSeek, Perplexity):**
   Paste `https://github.com/lezrn/skills` with your PDF, notes, or topic and say what you want to study (a course, quiz, flashcards, mind map, Five Whys, Memory Palace, exam cram plan, or custom interactive learning game).
   *(In ChatGPT, turn on **Agent mode** for automatic browser publishing into `lezrn.com/s/import`, or connect a Custom GPT using [`openapi.json`](openapi.json) for 1-click zero-paste publishing.)*
2. **In coding & desktop agents (Claude Code, Codex, Cursor, Gemini CLI, Antigravity, OpenClaw):**
   ```bash
   npx skills add lezrn/skills
   ```

---

## Delivery endpoints & limits

- **Single-shot bundle endpoint (no auth required for guest preview):**
  ```text
  POST https://gbpozkmmnbfwomvhscfq.supabase.co/functions/v1/skill-api/bundle
  Content-Type: application/json
  ```
- **Browser importer (for browser-capable agents or sandboxed fallback):** `https://lezrn.com/s/import`
  - JSON textarea selector: `#lezrn-bundle-input`
  - `.json` file input selector: `#lezrn-bundle-file`
  - Submit button text: `Open in lezrn`
- **Remote MCP server:** `https://gbpozkmmnbfwomvhscfq.supabase.co/functions/v1/mcp`
- **Guest preview limits:** 1 course + up to 3 study items for 72 hours (live updating at one unique `https://lezrn.com/s/try/<token>` link). Flashcards support up to **200 cards** per deck; quizzes support up to **30 questions**; lessons support up to **25 slides**. Signed-in accounts have no guest cap and unlock FSRS-5 spaced repetition.

---

## Exact `/bundle` JSON schema

Include `course` + up to 3 study items (for guest preview) or standalone `tool` (or standalone `flashcards` / `quiz` / `mindmap` / `palace` / `five_whys` / `arena` / `notes` with a top-level `title`).

```json
{
  "course": {
    "title": "Cellular Respiration",
    "level": "intermediate",
    "ideas": [
      { "id": "c1", "name": "Glycolysis", "definition": "Splitting 1 glucose into 2 pyruvates in the cytosol for net 2 ATP and 2 NADH." }
    ],
    "chapters": [
      {
        "id": "ch1",
        "title": "Harvesting Energy",
        "objective": "Trace how cells extract ATP step by step.",
        "lessons": [
          { "id": "l1", "title": "Glycolysis in the Cytosol", "objective": "Explain investment vs payoff.", "introduces": ["c1"] }
        ]
      }
    ]
  },
  "lesson": {
    "lesson_id": "l1",
    "slides": [
      { "id": "s1", "type": "why", "heading": "Why spend ATP to make ATP", "body": "Glucose is stable; investing 2 ATP destabilizes the ring so it splits cleanly and returns 4 ATP." },
      { "id": "s2", "type": "concept", "heading": "Investment vs payoff", "body": "Runs in the cytosol without oxygen.", "terms": [{ "term": "Substrate-level phosphorylation", "definition": "Direct transfer of a phosphate to ADP." }], "structuredVisual": { "kind": "compare", "a": { "label": "Investment", "items": ["Uses 2 ATP", "1 glucose (6C)"] }, "b": { "label": "Payoff", "items": ["Makes 4 ATP", "Makes 2 NADH", "2 pyruvate (3C)"], "highlight": [0, 1] } } },
      { "id": "s3", "type": "misconception", "heading": "Glycolysis does not need oxygen", "body": "It runs anaerobically; oxygen is only needed later at the electron transport chain." },
      { "id": "s4", "type": "predict", "heading": "Check your intuition", "predict": { "kind": "multi_choice", "setup": "If O2 disappears and fermentation stops, what halts glycolysis?", "options": ["Glucose runs out", "NAD+ runs out"], "correctIndex": 1, "answer": "NAD+ runs out.", "explanation": "Step 6 requires oxidized NAD+." } },
      { "id": "s5", "type": "recap", "heading": "Key takeaways", "body": "Cytosol, anaerobic, net 2 ATP + 2 NADH + 2 pyruvate.", "prompts": [{ "question": "Net ATP yield of glycolysis?", "answer": "2 ATP", "conceptId": "c1" }] }
    ]
  },
  "quiz": {
    "lesson_id": "l1",
    "questions": [
      { "id": "q1", "type": "mcq", "concept_id": "c1", "question": "Where does glycolysis occur?", "options": ["Matrix", "Cytosol", "Nucleus"], "correctIndex": 1, "explanation": "All glycolytic enzymes sit in the cytosol." },
      { "id": "q2", "type": "true_false", "concept_id": "c1", "question": "Glycolysis directly consumes oxygen.", "correctAnswer": false, "explanation": "Glycolysis is anaerobic." },
      { "id": "q3", "type": "fill_blank", "concept_id": "c1", "text": "Glycolysis splits glucose into two molecules of ___.", "answers": ["pyruvate"], "distractors": ["citrate", "lactate"] }
    ]
  },
  "flashcards": {
    "lesson_id": "l1",
    "cards": [
      { "front": "Where does glycolysis take place?", "back": "In the cytosol (anaerobic)." }
    ]
  },
  "mindmap": {
    "lesson_id": "l1",
    "tree": {
      "center": "Glycolysis",
      "branches": [
        { "label": "Outputs", "children": [{ "label": "2 ATP", "note": "Net gain" }, { "label": "2 NADH" }, { "label": "2 Pyruvate" }] }
      ]
    }
  },
  "five_whys": {
    "lesson_id": "l1",
    "chains": [
      { "concept_id": "c1", "concept_name": "Why invest 2 ATP", "levels": [{ "why": "Why spend ATP first?", "answer": "Phosphorylation traps glucose and destabilizes the ring." }, { "why": "Why does phosphorylation trap it?", "answer": "GLUT transporters reject charged glucose-6-phosphate." }] }
    ]
  },
  "palace": {
    "title": "Cellular Respiration Palace",
    "rooms": [
      { "chapter_id": "ch1", "room_name": "The Cytosol Café", "loci": [{ "wall": 0, "locus": "Espresso counter", "title": "Hexokinase traps glucose", "hook": "A six-armed barista clamps a glowing yellow P-padlock onto a 6-sided sugar cube so it cannot walk back out the door.", "recall_cue": "What happens at the espresso counter?" }] }
    ]
  },
  "notes": {
    "lesson_id": "l1",
    "content": "# Glycolysis\n\n- Location: cytosol\n- Net yield: 2 ATP, 2 NADH, 2 pyruvate"
  },
  "tool": {
    "title": "Glycolysis Step Trainer",
    "description": "Interactive practice drill with inline CSS/JS using --lz-* theme variables and window.lezrn.store (no external script src or network calls).",
    "html": "<!doctype html><html><head><style>body{margin:0;padding:24px;background:var(--lz-page);color:var(--lz-ink);font:16px/1.5 Inter,sans-serif}</style></head><body><h1>Glycolysis Trainer</h1></body></html>"
  }
}
```

- **Slide types:** `intro`, `why`, `concept`, `example`, `metaphor`, `misconception`, `predict`, `bridge`, `recap`, `warmup`. Never embed external image URLs — use `structuredVisual` (`compare` or `process`).
- **Custom interactive `tool` rules:** Single self-contained HTML page (`<= 180 KB`), inline CSS/JS/SVG/Canvas only, **no external `<script src>`, CDNs, or `fetch()`**, use CSS vars `--lz-page`, `--lz-card`, `--lz-ink`, `--lz-quiet`, `--lz-line`, `--lz-soft`, `--lz-action`, `--lz-on-action`, `--lz-right`, `--lz-wrong`, and persist progress with `await window.lezrn.store.get(k)` / `set(k, v)`.

---

## Included skills (for `npx skills add lezrn/skills`)

| Skill | Focus |
|---|---|
| **[`lezrn`](skills/lezrn/SKILL.md)** | Flagship all-in-one course builder (PDF/notes/repo → interactive slides, quiz, flashcards, mind map, notes) |
| **[`feynman-teach`](skills/feynman-teach/SKILL.md)** | Learn by teaching — Feynman student roleplay, Five Whys, Blurting & Debate |
| **[`memory-palace`](skills/memory-palace/SKILL.md)** | Memory engineering — Method of Loci multi-room spatial mnemonics |
| **[`spaced-repetition`](skills/spaced-repetition/SKILL.md)** | Active recall, atomic flashcards, Arena drills & FSRS-5 review scheduling |
| **[`exam-prep`](skills/exam-prep/SKILL.md)** | Syllabus triage, cram plans, cheat sheets & realistic practice exams |
| **[`make-study-tool`](skills/make-study-tool/SKILL.md)** | Custom single-file HTML/CSS/JS/SVG interactive learning tools & games hosted in lezrn |

## ChatGPT Custom GPT & OpenAPI

Import [`openapi.json`](openapi.json) directly into ChatGPT Custom GPT Actions (`Authentication: None`) so ChatGPT calls lezrn's `/bundle` endpoint directly with zero copy-paste and zero self-rendered widgets.

## Privacy, compliance & safety

- **Your LLM, your subscription:** lezrn never asks for Anthropic/OpenAI/Google credentials or proxies consumer chat sessions.
- **Files stay local:** Your LLM reads PDFs and repos in your own environment and sends only structured JSON study material.
- **Sandboxed custom tools:** Tools run inside lezrn's double-sandboxed iframe (`default-src 'none'`, zero network or cookie access).
- **Private & revocable:** Unclaimed previews carry `noindex, nofollow` and auto-expire after 72 hours. Connected assistants can be revoked anytime under **Customize → Connections**.
