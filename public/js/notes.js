/* ============================================================
   NOTES PAGE
   ============================================================ */

const NotesPage = {
  el: null,

  init() {
    this.el = document.getElementById("notesContent");
  },

  renderEmpty() {
    this.el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">📓</div>
        <h3>Nothing here yet</h3>
        <p>Type a topic above and hit <strong>Generate notes</strong> to get your study guide, flashcards, MCQs, and practice questions.</p>
      </div>`;
  },

  renderLoading(topic) {
    this.el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">⏳</div>
        <h3>Fetching &amp; writing notes on "${Markdown.escapeHtml(topic)}"...</h3>
        <p>Pulling from Wikipedia and generating your study guide with the local model. This can take a moment.</p>
      </div>`;
  },

  render(markdown) {
    this.el.innerHTML = `<div class="notes-card">${Markdown.render(markdown)}</div>`;
  },

  renderError(message) {
    this.el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">⚠️</div>
        <h3>Couldn't generate notes</h3>
        <p>${Markdown.escapeHtml(message)}</p>
      </div>`;
  },
};
