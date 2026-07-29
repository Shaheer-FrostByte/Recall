/* ============================================================
   STATE — shared in-memory state across pages.
   Nothing here is persisted; everything is request-on-action,
   per the app's design (single-user, local, no real-time needs).
   ============================================================ */

const State = {
  topic: "",
  notesMarkdown: "",
  flashcards: null,   // { flash_cards: [...] } once loaded
  mcqs: null,         // { mcqs: [...] } once loaded
  questions: null,    // { questions: [...] } once loaded
  chatHistory: [],    // [{role, content}, ...]
  hasNotes: false,
};

function showToast(message, isError = false) {
  const container = document.getElementById("toastContainer");
  const el = document.createElement("div");
  el.className = "toast" + (isError ? " toast--error" : "");
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3800);
}
