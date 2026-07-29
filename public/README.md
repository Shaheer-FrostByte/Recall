# Recall — Study Assistant Frontend

HTML/CSS/JS frontend for your FastAPI + local-LLM study assistant, built to run inside pywebview.

## Structure
```
study-frontend/
├── index.html
├── css/style.css
├── js/
│   ├── config.js       ← PUT YOUR ROUTE STRINGS HERE
│   ├── api.js           backend calls
│   ├── markdown.js       tiny markdown renderer for notes
│   ├── state.js          shared in-memory state + toasts
│   ├── notes.js / flashcards.js / mcqs.js / questions.js / chat.js
│   └── app.js            navigation + wiring
└── launcher_example.py   optional pywebview reference
```

## Before running: edit `js/config.js`
Fill in `API_BASE_URL` and each `ENDPOINTS.*` placeholder to match your
`routes.py` values.

## Request/response assumptions baked into `api.js`
- `POST notes?topic=...` — `topic` sent as a **query param** (your endpoint
  takes a bare `str`, which FastAPI treats as query, not body).
- `POST chat` — body is the **raw array** of `{role, content}` messages
  (not wrapped in an object), matching `messages: list[dict[str,str]]`.
- `GET flashcards` / `GET mcqs` / `GET questions` — since these use
  Ollama's `format=schema` option, the response body is a **JSON string**
  (not a parsed object). The frontend parses it twice. If you ever change
  the backend to parse it server-side before returning, update
  `Api.parseMaybeDoubleEncoded` in `js/api.js` accordingly.
- MCQ `answer` field is assumed **0-indexed** into `options`.

## Not yet built on the backend
`checkQuestions` (short-answer grading) has no backend endpoint yet.
The frontend calls it and fails gracefully with an in-app message until
it exists. Expected contract is documented in `js/api.js` — adjust the
request/response shape there once you build it.

## Running it
Point pywebview at `index.html` directly (the "direct file path" approach),
run your FastAPI server however you already do, and make sure CORS is
enabled on the backend (already is, in your `main.py`). See
`launcher_example.py` for a minimal reference if useful.
