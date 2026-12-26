# lezrn Skill REST API & JSON Schemas

Default base URL:

```text
https://gbpozkmmnbfwomvhscfq.supabase.co/functions/v1/skill-api
```

Set `LEZRN_API_URL` to point at a local or staging Supabase instance.

## Authentication headers

| Mode | Header |
|---|---|
| First anonymous turn | *(none)* |
| Follow-up calls on guest draft | `X-Guest-Session: <guest_session>` |
| Signed-in account (after claim + poll) | `Authorization: Bearer lza_<token>` |
| Optional client label | `X-Agent-Label: Claude Code` |

## Endpoints

| Method & Path | Purpose | Guest? |
|---|---|---|
| `GET /status` | Service info and current guest limits | Yes |
| `POST /bundle` | Publish a course + up to 3 study items (or standalone `tool` / `flashcards` / `quiz`) in a single call | Yes (1st course) |
| `POST /courses` | Create a course spine (chapters, lessons, ideas) | Yes (1st course) |
| `GET /courses` | List saved courses in the user's library | Sign-in required |
| `GET /courses/:id` | Read course chapters, lessons, and ideas | Yes (own draft) |
| `POST /courses/:id/lessons` | Publish interactive lesson slides | Yes (counts toward 3-item cap) |
| `GET /courses/:id/lessons/:lessonId` | Read lesson text | Yes (own draft) |
| `POST /courses/:id/quizzes` | Publish quiz questions | Yes (counts toward 3-item cap) |
| `POST /courses/:id/quizzes/grade` | Grade a quiz answer (+ updates FSRS if signed in) | Yes |
| `POST /courses/:id/arena` | Publish hard-mode Arena challenge questions | Yes (counts toward 3-item cap) |
| `POST /courses/:id/five-whys` | Publish interactive Five Whys deep-dive chains | Yes (counts toward 3-item cap) |
| `POST /courses/:id/flashcards` | Publish flashcards | Yes (counts toward 3-item cap) |
| `POST /courses/:id/mindmaps` | Publish a drawable mind map tree | Yes (counts toward 3-item cap) |
| `POST /courses/:id/palace` | Place spatial loci into the course's Memory Palace | Yes (counts toward 3-item cap) |
| `POST /courses/:id/notes` | Publish Markdown study notes | Yes (counts toward 3-item cap) |
| `POST /tools` | Publish a custom interactive HTML/JS study tool (standalone or attached to guest session) | Yes (counts toward 3-item cap) |
| `GET /reviews/due` | List ideas due for spaced repetition | Sign-in required |
| `POST /reviews` | Record review rating (`forgot`, `hard`, `good`, `easy`) | Sign-in required |
| `POST /auth/start` | Start a standalone sign-in link (`sign_in_url` + `poll_token`) | Yes |
| `POST /auth/poll` | Exchange `poll_token` once for `lza_...` bearer token | Yes |

## Sign-in handoff response (`401` or `402`)

```json
{
  "ok": false,
  "error": "sign_in_required",
  "reason": "guest_limit_reached",
  "message": "Guest preview limit reached (3 study items). Sign in to lezrn to save this course permanently, add unlimited lessons and quizzes, and track spaced repetition.",
  "sign_in_url": "https://lezrn.com/s/claim/...",
  "poll_token": "...",
  "preview_url": "https://lezrn.com/s/try/...",
  "limits": { "artifacts_used": 3, "artifacts_max": 3 }
}
```

Give `sign_in_url` to the user. Once they confirm they signed in and approved, call `POST /auth/poll` with `{ "poll_token": "..." }`.

---

## Payload schemas

### 1. Course spine (`POST /courses`)

```json
{
  "title": "Cellular Respiration",
  "level": "intermediate",
  "ideas": [
    { "id": "c1", "name": "Glycolysis", "definition": "Splitting one 6-carbon glucose into two 3-carbon pyruvates in the cytosol for a net gain of 2 ATP and 2 NADH." },
    { "id": "c2", "name": "Chemiosmosis", "definition": "ATP synthesis driven by protons flowing down their electrochemical gradient through ATP synthase." }
  ],
  "chapters": [
    {
      "id": "ch1",
      "title": "Harvesting Energy from Glucose",
      "objective": "Trace how electrons and ATP are extracted step by step.",
      "lessons": [
        { "id": "l1", "title": "Glycolysis in the Cytosol", "objective": "Explain the investment and payoff phases.", "introduces": ["c1"] },
        { "id": "l2", "title": "Oxidative Phosphorylation", "objective": "Connect the electron transport chain to ATP synthase.", "introduces": ["c2"], "assumes": ["c1"] }
      ]
    }
  ]
}
```

### 2. Interactive lesson slides (`POST /courses/:id/lessons`)

Allowed slide `type` values: `intro`, `why`, `concept`, `example`, `metaphor`, `misconception`, `predict`, `bridge`, `recap`, `warmup`.

```json
{
  "lesson_id": "l1",
  "slides": [
    {
      "id": "s1",
      "type": "why",
      "heading": "Why cells spend ATP to make ATP",
      "body": "Glucose is stable on its own. Cells first invest 2 ATP to destabilize the ring so it splits cleanly and yields 4 ATP back.",
      "importance": "must_know"
    },
    {
      "id": "s2",
      "type": "concept",
      "heading": "Investment vs. payoff",
      "body": "Glycolysis runs in the cytosol without oxygen and produces a net of 2 ATP, 2 NADH, and 2 pyruvate.",
      "terms": [
        { "term": "Substrate-level phosphorylation", "definition": "Direct transfer of a phosphate group from a substrate to ADP." }
      ],
      "structuredVisual": {
        "kind": "compare",
        "a": { "label": "Investment phase", "items": ["Uses 2 ATP", "1 glucose (6C)", "Phosphorylates sugar"] },
        "b": { "label": "Payoff phase", "items": ["Produces 4 ATP", "Produces 2 NADH", "Ends with 2 pyruvate (3C)"], "highlight": [0, 1] },
        "caption": "Net yield: 2 ATP + 2 NADH per glucose"
      }
    },
    {
      "id": "s3",
      "type": "misconception",
      "heading": "Glycolysis does not need oxygen",
      "body": "Many students think all cellular respiration stops without O2. Glycolysis runs anaerobically; oxygen is only the final electron acceptor later in the mitochondria."
    },
    {
      "id": "s4",
      "type": "predict",
      "heading": "Check your intuition",
      "predict": {
        "kind": "multi_choice",
        "setup": "If a cell suddenly loses oxygen, what happens to the rate of glycolysis when NADH cannot be recycled back to NAD+?",
        "options": [
          "It speeds up indefinitely",
          "It stalls because NAD+ runs out",
          "It reverses into photosynthesis"
        ],
        "correctIndex": 1,
        "answer": "It stalls unless fermentation regenerates NAD+.",
        "explanation": "Step 6 of glycolysis requires oxidized NAD+. Without O2 or fermentation, NAD+ depletes and glycolysis halts."
      }
    },
    {
      "id": "s5",
      "type": "recap",
      "heading": "Key takeaways",
      "body": "Remember the location (cytosol), oxygen independence, and net outputs.",
      "prompts": [
        { "question": "What is the net yield of glycolysis from 1 glucose?", "answer": "2 ATP, 2 NADH, and 2 pyruvate.", "conceptId": "c1" }
      ]
    }
  ]
}
```

A `process` `structuredVisual` is also supported:

```json
{
  "kind": "process",
  "steps": [
    { "label": "Glucose (6C)", "detail": "2 ATP invested" },
    { "label": "2 G3P (3C)", "detail": "Oxidation makes 2 NADH" },
    { "label": "2 Pyruvate (3C)", "detail": "4 ATP generated (net 2)" }
  ],
  "caption": "Three stages of glycolysis"
}
```

### 3. Interactive quiz (`POST /courses/:id/quizzes`)

Scope: pass `lesson_id`, or `chapter_id`, or omit both for a whole-course quiz.

```json
{
  "lesson_id": "l1",
  "questions": [
    {
      "id": "q1",
      "type": "mcq",
      "concept_id": "c1",
      "question": "Where inside the cell does glycolysis take place?",
      "options": ["Mitochondrial matrix", "Cytosol", "Inner mitochondrial membrane", "Nucleus"],
      "correctIndex": 1,
      "explanation": "Glycolysis enzymes sit freely in the cytosol, which is why prokaryotes perform it too.",
      "difficulty": "easy"
    },
    {
      "id": "q2",
      "type": "true_false",
      "concept_id": "c1",
      "question": "Glycolysis requires molecular oxygen directly in its reactions.",
      "correctAnswer": false,
      "explanation": "Glycolysis is anaerobic; oxygen is only required at the end of the electron transport chain."
    },
    {
      "id": "q3",
      "type": "fill_blank",
      "concept_id": "c1",
      "text": "Glycolysis splits one glucose molecule into two molecules of ___ and yields a net of 2 ATP.",
      "answers": ["pyruvate"],
      "distractors": ["citrate", "lactate", "acetyl-CoA"],
      "explanation": "Each 6-carbon glucose splits into two 3-carbon pyruvate molecules."
    },
    {
      "id": "q4",
      "type": "numeric",
      "concept_id": "c1",
      "question": "What is the net number of ATP molecules produced per glucose during glycolysis?",
      "acceptedAnswers": ["2"],
      "explanation": "4 ATP are made minus the 2 ATP invested = 2 net ATP."
    }
  ]
}
```

### 4. Flashcards (`POST /courses/:id/flashcards`)

Supports 1 to 200 atomic flashcards per deck.

```json
{
  "lesson_id": "l1",
  "cards": [
    { "front": "Where does glycolysis occur?", "back": "In the cytosol (requires no organelles and no oxygen)." },
    { "front": "Why must fermentation occur under anaerobic conditions?", "back": "To oxidize NADH back into NAD+ so glycolysis can keep running." }
  ]
}
```

### 5. Drawable mind map (`POST /courses/:id/mindmaps`)

```json
{
  "lesson_id": "l1",
  "tree": {
    "center": "Glycolysis",
    "branches": [
      {
        "label": "Location & conditions",
        "note": "Runs in every living cell",
        "children": [
          { "label": "Cytosol", "note": "No mitochondria needed" },
          { "label": "Anaerobic", "note": "Does not consume O2" }
        ]
      },
      {
        "label": "Net outputs",
        "children": [
          { "label": "2 ATP", "note": "4 made minus 2 invested" },
          { "label": "2 NADH", "note": "High-energy electron carriers" },
          { "label": "2 Pyruvate", "note": "3-carbon end products" }
        ]
      }
    ]
  }
}
```

### 6. Study notes (`POST /courses/:id/notes`)

```json
{
  "lesson_id": "l1",
  "content": "# Glycolysis Summary\n\n- **Location:** Cytosol\n- **Net yield:** 2 ATP, 2 NADH, 2 pyruvate\n- **Key bottleneck:** Regenerating $\\text{NAD}^+$ when oxygen is absent."
}
```

### 7. Five Whys deep dive (`POST /courses/:id/five-whys`)

```json
{
  "lesson_id": "l1",
  "chains": [
    {
      "concept_id": "c1",
      "concept_name": "Why cells invest 2 ATP in glycolysis",
      "levels": [
        { "why": "Why does glycolysis spend 2 ATP before making any?", "answer": "Adding negatively charged phosphates traps glucose inside the cell and destabilizes the 6-carbon ring." },
        { "why": "Why does phosphorylation trap glucose in the cell?", "answer": "GLUT transporters only carry uncharged glucose; phosphorylated glucose-6-phosphate cannot exit." },
        { "why": "Why does the ring need destabilizing to split?", "answer": "The symmetric fructose-1,6-bisphosphate splits cleanly into two 3-carbon intermediates that both enter the payoff phase." }
      ]
    }
  ]
}
```

### 8. Hard-mode Arena challenge (`POST /courses/:id/arena`)

Uses the exact same `questions[]` schema as Quizzes, biased toward multi-step application, clinical/real-world transfer, and subtle edge cases.

### 9. Memory Palace spatial loci (`POST /courses/:id/palace`)

Each room maps to a course `chapter_id` (`wall` 0–3 places items around the room).

```json
{
  "title": "Cellular Respiration Palace",
  "rooms": [
    {
      "chapter_id": "ch1",
      "room_name": "The Cytosol Café",
      "loci": [
        {
          "wall": 0,
          "locus": "Espresso counter",
          "title": "Hexokinase traps glucose",
          "hook": "Picture the barista slapping a glowing yellow 'P' padlock onto a 6-sided sugar cube so it can't walk back out the café door.",
          "recall_cue": "What happens at the espresso counter the moment glucose enters?"
        }
      ]
    }
  ]
}
```

### 10. Custom interactive study tool (`POST /tools` or `POST /courses/:id/tools`)

Runs inside lezrn's double-sandboxed iframe (`default-src 'none'`; inline CSS/JS/SVG/Canvas only; no `<script src>` or external URLs). Use `--lz-*` CSS variables and `window.lezrn.store`.

```json
{
  "title": "Cranial Nerves Trainer",
  "description": "Click each nerve on the diagram, test its function, and drill misses until remembered twice.",
  "prompt": "Interactive game for the 12 cranial nerves",
  "html": "<!doctype html><html><head><style>body{margin:0;padding:24px;background:var(--lz-page);color:var(--lz-ink);font:16px/1.5 Inter,sans-serif}</style></head><body><h1>Cranial Nerves</h1><script>/* inline JS using window.lezrn.store */</script></body></html>"
}
```
