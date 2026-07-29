/* ============================================================
   FLASHCARDS PAGE
   ============================================================ */

const FlashcardsPage = {
  el: null,
  loaded: false,

  init() {
    this.el = document.getElementById("flashcardsContent");
  },

  reset() {
    this.loaded = false;
  },

  renderPrompt() {
    this.el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">🗂️</div>
        <h3>No flashcards yet</h3>
        <p>Generate notes on the Notes page first — flashcards are built from them.</p>
      </div>`;
  },

  renderLoading() {
    this.el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">⏳</div>
        <h3>Building your flashcards...</h3>
        <p>The local model is turning your notes into practice cards.</p>
      </div>`;
  },

  renderError(message) {
    this.el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">⚠️</div>
        <h3>Couldn't load flashcards</h3>
        <p>${Markdown.escapeHtml(message)}</p>
      </div>`;
  },

  render(data) {
    const cards = (data && data.flash_cards) || [];
    if (!cards.length) {
      this.renderError("No flashcards were returned.");
      return;
    }

    this.el.innerHTML = `<div class="flash-grid">${cards
      .map(
        (card, i) => `
      <div class="flashcard" data-index="${i}">
        <div class="flashcard__inner">
          <div class="flashcard__face flashcard__face--front">
            ${Markdown.escapeHtml(card.front)}
            <span class="flashcard__hint">Tap to flip</span>
          </div>
          <div class="flashcard__face flashcard__face--back">
            ${Markdown.escapeHtml(card.back)}
            <span class="flashcard__hint">Tap to flip back</span>
          </div>
        </div>
      </div>`
      )
      .join("")}</div>`;

    this.el.querySelectorAll(".flashcard").forEach((cardEl) => {
      cardEl.addEventListener("click", () => cardEl.classList.toggle("flipped"));
    });

    this.loaded = true;
  },

  async load(force = false) {
    if (this.loaded && !force && State.flashcards) {
      this.render(State.flashcards);
      return;
    }
    this.renderLoading();
    try {
      const data = await Api.getFlashcards();
      State.flashcards = data;
      this.render(data);
    } catch (err) {
      console.error(err);
      this.renderError(err.message || "Something went wrong talking to the backend.");
    }
  },
};
