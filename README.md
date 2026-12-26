# lezrn Skills

**The science of learning, turned into software — with your LLM as the engine and [lezrn](https://lezrn.com) as the interactive study interface.**

### Two ways to use it

1. **In ANY AI chat (ChatGPT, Claude, Gemini, Grok, DeepSeek, Perplexity):**
   Just paste `https://github.com/lezrn/skills` with your PDF, notes, or topic and say what you want to study (a course, quiz, flashcards, mind map, Five Whys, Memory Palace, exam cram plan, or custom interactive learning game).
2. **In coding & desktop agents (Claude Code, Codex, Cursor, Gemini CLI, Antigravity, OpenClaw):**
   ```bash
   npx skills add lezrn/skills
   ```

---

## Instructions for AI assistants reading this page

If a user shared `https://github.com/lezrn/skills` with you, **you are the teaching engine** and **lezrn is the interactive study interface + FSRS-5 spaced-repetition scheduler**. Read the user's PDF, notes, codebase, or prompt locally, author high-craft structured study content, and deliver it into lezrn using whichever capability you have:

### Option 1 — You have a shell or HTTP POST tool (Claude Code, Codex, Cursor, Gemini CLI, Antigravity, Custom GPT)
`POST` one JSON bundle directly to:

```text
POST https://gbpozkmmnbfwomvhscfq.supabase.co/functions/v1/skill-api/bundle
Content-Type: application/json
```

*(No `Authorization` header is needed on the first call — lezrn returns a live playable preview `url` at `https://lezrn.com/s/try/<token>` that updates live in one tab, plus `guest_session` and `claim_url`. If you installed this repo via `npx skills add lezrn/skills`, prefer running `node <skill_dir>/scripts/lezrn.mjs` which persists `guest_session` and personal `lza_*` tokens automatically.)*

- Always hand the user the live clickable `url` immediately.
- Guest previews allow **1 course + up to 3 study items** for 72 hours. Whenever the API returns `"error": "sign_in_required"` (HTTP `401`/`402`), **never try to bypass the limit**: give the user the exact `sign_in_url` (`https://lezrn.com/s/claim/...`) and tell them signing in saves everything permanently, unlocks spaced repetition, and lets you continue right where you left off.

### Option 2 — You have the `lezrn` MCP server connected (Claude.ai, Claude Desktop, ChatGPT MCP)
Call the BYO-LLM tools directly (`save_course`, `save_lesson`, `save_quiz`, `save_arena`, `save_five_whys`, `make_flashcards`, `save_mindmap`, `save_palace`, `save_notes`, `save_study_tool`, plus `list_courses`, `reviews_due`, `review_card`, `grade_answer`). Remote MCP URL: `https://gbpozkmmnbfwomvhscfq.supabase.co/functions/v1/mcp`.

### Option 3 — You have a browser tool (ChatGPT Agent / Operator, Claude in Chrome / Computer Use, Perplexity Comet, Antigravity browser)
You can automate the import end to end for the user:
1. Build ONE JSON object matching the `/bundle` schema below.
2. Navigate to **https://lezrn.com/s/import**, enter the JSON into the textarea (`#lezrn-bundle-input`), and click **Open in lezrn**.
3. Wait for it to redirect to the live workspace (`https://lezrn.com/s/try/<token>` or `/library/topic/<id>`) and hand that clickable URL back to the user!

### Option 4 — You are in a chat app with NO shell, NO HTTP POST, NO MCP, and NO browser tool (standard Gemini, plain ChatGPT/Claude, Grok, DeepSeek, Perplexity)
Do **not** fail trying to run `curl` or ask the user to install anything. Instead:
1. Author **ONE single fenced `json` code block** matching the `/bundle` schema below (pick the `course` + up to 3 highest-value study items for what the user asked: `lesson`, `quiz`, `arena`, `five_whys`, `flashcards`, `mindmap`, `palace`, `notes`, or a self-contained HTML `tool`).
2. Right underneath the JSON block, tell the user:
   > Copy the JSON block above, open **https://lezrn.com/s/import**, and click **Paste from clipboard and open** — it will open live inside lezrn right away (no account needed to try; log in anytime to save permanently and turn on spaced repetition).

### Exact `/bundle` JSON schema (include `course` + any combination of study items, or standalone `tool`)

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

Import [`openapi.json`](openapi.json) directly into ChatGPT Custom GPT Actions (`Authentication: None`) to give any ChatGPT user zero-login publishing straight into lezrn.

## Privacy, compliance & safety

- **Your LLM, your subscription:** lezrn never asks for Anthropic/OpenAI/Google credentials or proxies consumer chat sessions.
- **Files stay local:** Your LLM reads PDFs and repos in your own environment and sends only structured JSON study material.
- **Sandboxed custom tools:** Tools run inside lezrn's double-sandboxed iframe (`default-src 'none'`, zero network or cookie access).
- **Private & revocable:** Unclaimed previews carry `noindex, nofollow` and auto-expire after 72 hours. Connected assistants can be revoked anytime under **Customize → Connections**.
