/* ============================================================
   APP — navigation, generate-notes flow, wiring everything up.
   ============================================================ */

const App = {
  currentPage: "notes",

  init() {
    NotesPage.init();
    FlashcardsPage.init();
    McqsPage.init();
    QuestionsPage.init();
    ChatWidget.init();

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => this.goToPage(btn.dataset.page));
    });

    document.getElementById("generateBtn").addEventListener("click", () => this.generateNotes());
    document.getElementById("topicInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.generateNotes();
    });

    document.getElementById("refreshFlashcards").addEventListener("click", () => FlashcardsPage.load(true));
    document.getElementById("refreshMcqs").addEventListener("click", () => McqsPage.load(true));
    document.getElementById("refreshQuestions").addEventListener("click", () => QuestionsPage.load(true));

    this.goToPage("notes");
  },

  goToPage(pageName) {
    this.currentPage = pageName;

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.page === pageName);
    });
    document.querySelectorAll(".page").forEach((page) => {
      page.hidden = page.dataset.page !== pageName;
    });

    ChatWidget.setVisible(pageName === "notes");

    // Lazy-load each page's content the first time it's visited
    // after notes exist.
    if (!State.hasNotes) return;
    if (pageName === "flashcards") FlashcardsPage.load();
    if (pageName === "mcqs") McqsPage.load();
    if (pageName === "questions") QuestionsPage.load();
  },

  async generateNotes() {
    const input = document.getElementById("topicInput");
    const topic = input.value.trim();
    if (!topic) {
      showToast("Enter a topic first.", true);
      return;
    }

    const btn = document.getElementById("generateBtn");
    const label = document.getElementById("generateBtnLabel");
    btn.disabled = true;
    label.innerHTML = `<span class="spinner"></span>`;

    this.goToPage("notes");
    NotesPage.renderLoading(topic);

    // Reset downstream pages — they depend on fresh notes.
    State.flashcards = null;
    State.mcqs = null;
    State.questions = null;
    State.chatHistory = [];
    FlashcardsPage.reset();
    McqsPage.reset();
    QuestionsPage.reset();
    ChatWidget.renderMessages();

    try {
      const notes = await Api.getNotes(topic);
      State.topic = topic;
      State.notesMarkdown = notes;
      State.hasNotes = true;
      document.getElementById("notesTopicLabel").textContent = topic;
      NotesPage.render(notes);
      showToast("Notes ready.");
    } catch (err) {
      console.error(err);
      NotesPage.renderError(err.message || "Couldn't reach the backend.");
      showToast("Failed to generate notes.", true);
    } finally {
      btn.disabled = false;
      label.textContent = "Generate notes";
    }
  },
};

document.addEventListener("DOMContentLoaded", () => App.init());
