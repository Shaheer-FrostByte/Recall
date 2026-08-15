# Recall

Turn any topic into a study kit. Type in a topic, and get back structured notes, flashcards, multiple-choice questions, and short-answer practice questions — generated entirely by a locally running LLM.

> **Status: v1 — early and rough around the edges.** This is the first working version of the project. The backend logic (FastAPI, database, prompt design) was hand-built. The frontend was AI-generated / "vibe-coded" with Claude — it works, but it hasn't gone through a full design or accessibility pass, and future versions will be cleaner. See [Known Limitations](#known-limitations) below for specifics.

---

## What it does

1. You give it a topic.
2. It pulls a real summary of that topic from Wikipedia — so it's not relying on the LLM's own (possibly outdated or hallucinated) knowledge.
3. That summary gets fed to a locally running LLM via [Ollama](https://ollama.com), which writes a structured study guide from it.
4. From those notes, it generates:
   - **Flashcards** (front/back)
   - **Multiple-choice questions** (graded instantly, client-side)
   - **Short-answer practice questions** (typed answers get sent back to the LLM for grading and feedback)
5. Everything is saved — a sidebar lists every topic you've generated, and clicking one loads its notes, flashcards, MCQs, and chat history back instantly, no regenerating from scratch.
6. There's also a chat box under the Notes tab — ask the LLM to explain anything from the study guide, right there.

Since the LLM runs entirely on your own machine, there are no API costs, ever — as long as your hardware can run the model.

**[Try the static demo](#demo)** if you want to see the interface without installing anything.

---

## Demo

There's a static, no-install demo (`demo.html`) with three topics pre-loaded (World War II, Newton's Laws of Motion, and Impressionism), including their notes, flashcards, and MCQs. It runs entirely in the browser with no backend — nothing is generated live, and it's not connected to a real LLM.

The short-answer grading in the demo is **pre-written**, not a real evaluation of what you type — the demo says so clearly wherever grading happens. It exists purely to show what the interaction looks like.

Just open `demo.html` in any browser. Nothing to install.

---

## Tech stack

- **Backend**: Python, [FastAPI](https://fastapi.tiangolo.com/), SQLite
- **LLM**: [Ollama](https://ollama.com), running `llama3.2:3b-instruct-q4_0` locally
- **Source data**: [Wikipedia](https://www.wikipedia.org/) (via the `wikipedia-api` Python package)
- **Frontend**: A single static HTML file — vanilla JS, no framework, no build step

---

## Project structure

```
recall/
├── backend/
│   ├── main.py         # FastAPI app and all endpoints
│   ├── db.py            # SQLite persistence
│   ├── services.py      # Calls out to Ollama
│   ├── prompts.py       # System prompts for each generation task
│   ├── schema.py        # Pydantic models / structured output schemas
│   ├── routes.py        # URL path constants
│   ├── wiki.py           # Wikipedia fetching
│   └── requirements.txt
├── index.html            # The actual app (frontend)
├── demo.html              # Static, no-backend demo with 3 sample topics
└── README.md
```

*(Adjust the paths above if your local folder layout differs — the important part is that `index.html`/`demo.html` don't need to live inside `backend/`.)*

---

## Getting started

### Prerequisites

- **Python 3.10+**
- **[Ollama](https://ollama.com/download)** installed and running
- A model pulled for Ollama to use. This project defaults to `llama3.2:3b-instruct-q4_0` — a small model chosen specifically so it can run on modest hardware without a dedicated GPU. Pull it with:
  ```bash
  ollama pull llama3.2:3b-instruct-q4_0
  ```
  If you'd rather use a different model, change the model name in `services.py` (it's referenced in every function that calls Ollama) to whatever you've pulled instead.

### Installation

1. **Clone the repo**
   ```bash
   git clone https://github.com/yourusername/recall.git
   cd recall
   ```

2. **Install Python dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. **Make sure Ollama is running.** On most systems it starts automatically after installation, or you can start it manually:
   ```bash
   ollama serve
   ```

4. **Start the backend.** From inside the `backend/` folder:
   ```bash
   uvicorn main:app --reload
   ```
   By default this runs on `http://127.0.0.1:8000`.

   > **Note:** the SQLite database file is created one directory *above* wherever you run this command from (it's hardcoded as `../notes.db` relative to `backend/`). Run the command from inside `backend/` as shown above, and the `notes.db` file will land in the project root.

5. **Open the frontend.** Just open `index.html` directly in a browser (double-click it, or drag it into a browser window). It's a single static file — no server needed for the frontend itself.

   If your backend is running somewhere other than `http://127.0.0.1:8000`, open `index.html` in a text editor, find the line near the top of the `<script>` section that says:
   ```js
   var CONFIG = { apiBase: "http://127.0.0.1:8000" };
   ```
   and change the URL to match your backend's actual address.

That's it — you should be able to type a topic into the sidebar and get your first study kit.

---

## Usage

- **Add a topic**: type it into the sidebar and hit Add. This fetches the Wikipedia summary and generates notes immediately.
- **Notes tab**: read the generated study guide, and use the chat box underneath to ask follow-up questions about it.
- **Flashcards / MCQs / Questions tabs**: each starts empty with a "Generate" button — nothing is generated automatically, so you're not waiting on content you don't need yet.
- **MCQs** are scored the moment you hit "Check answers" — no round-trip to the LLM needed, since the correct answer is already part of the generated data.
- **Short-answer questions**: type your answer and submit — your answer is sent to the LLM, which grades it out of 10 and explains what was missing or wrong.
- **Sidebar**: every topic you've generated stays there. Click one to reload everything about it instantly; the small `×` on hover deletes it.

---

## Known limitations

This is a first version, built to work end-to-end rather than to be polished. Specifically:

- **The frontend was AI-generated ("vibe-coded")**, iterated on through conversation rather than hand-crafted from scratch. It works, but hasn't had a full manual design/accessibility/cross-browser pass.
- **Notes quality is uneven, especially with the small default model.** Sometimes a section is thinner than it should be, or the cheat sheet is more detailed than the summary. This is an open issue I haven't fully solved — free-form generation (no strict schema) turned out to work more reliably than forcing a rigid structure, but it's still not perfectly consistent.
- **No authentication, no rate limiting.** This is built for local, single-user use. Don't expose the backend to the public internet as-is.
- **No automated tests.** Everything's been manually verified so far.
- **Single LLM, single machine.** There's no queueing or concurrency handling if multiple requests hit the backend at once.
- **Wikipedia-only source material.** If a topic doesn't have a clear Wikipedia page, results will be thin or low quality.

## Roadmap

This was planned and shipped as a three-phase project (Phase 1: backend, Phase 2: frontend + chat, Phase 3: persistence + answer grading), and this README reflects the end of that plan for now. Possible future directions, not committed to a timeline:

- A proper visual/UX pass on the frontend
- Better handling of topics with sparse or no Wikipedia coverage
- Support for swapping in different local models without editing source code
- Addressing the notes-structure consistency issue more thoroughly

---

## Credits / AI disclosure

- Backend architecture, prompt design, and the SQLite persistence layer were hand-built.
- The frontend (`index.html`, `demo.html`) was built with the help of Claude (Anthropic) — described here plainly since it's a meaningful part of how this version came together, not something to gloss over.

## License

No license has been added yet. If you'd like to use or build on this, reach out first.