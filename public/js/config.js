/* ============================================================
   CONFIG — fill in your real backend details here.
   ============================================================ */

const CONFIG = {
  // TODO: set this to wherever your FastAPI/uvicorn server runs.
  API_BASE_URL: "http://127.0.0.1:8000",

  // TODO: replace each placeholder with the actual path string
  // you defined in your backend's routes.py (e.g. "/notes").
  ENDPOINTS: {
    health: "/",
    notes: "/notes",
    chat: "/notes/chat",
    flashcards: "/notes/flash_cards",
    mcqs: "/notes/mcqs",
    questions: "/notes/qs",

    // This endpoint doesn't exist in your backend yet — it's the one
    // that will take the user's short-answer submissions, send them
    // to the LLM for grading, and return results. Wire it up here
    // once it's built. Expected contract is documented in js/questions.js.
    checkQuestions: "PLACEHOLDER_CHECK_QUESTIONS_URL",
  },
};
