/* ============================================================
   MCQS PAGE
   Correct answers arrive from the backend, so grading happens
   entirely client-side on submit.
   ============================================================ */

const McqsPage = {
  el: null,
  loaded: false,
  mcqs: [],
  userAnswers: [], // index selected per question, or null
  graded: false,

  init() {
    this.el = document.getElementById("mcqsContent");
  },

  reset() {
    this.loaded = false;
  },

  renderPrompt() {
    this.el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">✅</div>
        <h3>No MCQs yet</h3>
        <p>Generate notes on the Notes page first — MCQs are built from them.</p>
      </div>`;
  },

  renderLoading() {
    this.el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">⏳</div>
        <h3>Writing your quiz...</h3>
        <p>The local model is generating multiple-choice questions from your notes.</p>
      </div>`;
  },

  renderError(message) {
    this.el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">⚠️</div>
        <h3>Couldn't load MCQs</h3>
        <p>${Markdown.escapeHtml(message)}</p>
      </div>`;
  },

  async load(force = false) {
    if (this.loaded && !force && State.mcqs) {
      this.setup(State.mcqs);
      return;
    }
    this.renderLoading();
    try {
      const data = await Api.getMcqs();
      State.mcqs = data;
      this.setup(data);
    } catch (err) {
      console.error(err);
      this.renderError(err.message || "Something went wrong talking to the backend.");
    }
  },

  setup(data) {
    this.mcqs = (data && data.mcqs) || [];
    if (!this.mcqs.length) {
      this.renderError("No MCQs were returned.");
      return;
    }
    this.userAnswers = this.mcqs.map(() => null);
    this.graded = false;
    this.renderQuiz();
    this.loaded = true;
  },

  renderQuiz() {
    const optionLetters = ["A", "B", "C", "D"];
    this.el.innerHTML = `
      <div class="mcq-list">
        ${this.mcqs
          .map((mcq, qi) => `
          <div class="mcq-card" data-qi="${qi}">
            <div class="mcq-card__q">
              <span class="mcq-card__index">${String(qi + 1).padStart(2, "0")}</span>
              <span>${Markdown.escapeHtml(mcq.question)}</span>
            </div>
            <div class="mcq-options">
              ${mcq.options
                .map(
                  (opt, oi) => `
                <label class="mcq-option" data-oi="${oi}">
                  <input type="radio" name="mcq-${qi}" value="${oi}">
                  <span>${optionLetters[oi] || oi + 1}. ${Markdown.escapeHtml(opt)}</span>
                  <span class="mcq-option__mark"></span>
                </label>`
                )
                .join("")}
            </div>
          </div>`
        )
        .join("")}
      </div>
      <div class="mcq-actions">
        <span id="mcqProgress" class="page-sub">0 / ${this.mcqs.length} answered</span>
        <button id="mcqSubmit" class="btn btn--amber">Submit quiz</button>
      </div>
      <div id="mcqResultArea"></div>
    `;

    this.el.querySelectorAll(".mcq-option").forEach((optionEl) => {
      optionEl.addEventListener("click", (e) => {
        if (this.graded) return;
        const card = optionEl.closest(".mcq-card");
        const qi = parseInt(card.dataset.qi, 10);
        const oi = parseInt(optionEl.dataset.oi, 10);
        this.userAnswers[qi] = oi;
        card.querySelectorAll(".mcq-option").forEach((o) => o.classList.remove("selected"));
        optionEl.classList.add("selected");
        this.updateProgress();
      });
    });

    document.getElementById("mcqSubmit").addEventListener("click", () => this.submit());
    this.updateProgress();
  },

  updateProgress() {
    const answered = this.userAnswers.filter((a) => a !== null).length;
    const progressEl = document.getElementById("mcqProgress");
    if (progressEl) progressEl.textContent = `${answered} / ${this.mcqs.length} answered`;
  },

  submit() {
    const unanswered = this.userAnswers.filter((a) => a === null).length;
    if (unanswered > 0) {
      showToast(`Answer all questions first — ${unanswered} left.`, true);
      return;
    }

    this.graded = true;
    let correctCount = 0;

    this.el.querySelectorAll(".mcq-card").forEach((card) => {
      const qi = parseInt(card.dataset.qi, 10);
      const mcq = this.mcqs[qi];
      const userAnswer = this.userAnswers[qi];
      const isCorrect = userAnswer === mcq.answer;
      if (isCorrect) correctCount++;

      card.querySelectorAll(".mcq-option").forEach((optionEl) => {
        const oi = parseInt(optionEl.dataset.oi, 10);
        const input = optionEl.querySelector("input");
        input.disabled = true;
        const markEl = optionEl.querySelector(".mcq-option__mark");

        if (oi === mcq.answer) {
          optionEl.classList.add("correct-answer");
          markEl.textContent = "✓ correct answer";
          markEl.classList.add("correct");
        } else if (oi === userAnswer && !isCorrect) {
          optionEl.classList.add("wrong-answer");
          markEl.textContent = "✗ your answer";
          markEl.classList.add("wrong");
        }
      });
    });

    const total = this.mcqs.length;
    const percentage = Math.round((correctCount / total) * 100);
    const pass = percentage >= 60;

    document.getElementById("mcqResultArea").innerHTML = `
      <div class="stamp-wrap">
        <div class="stamp ${pass ? "stamp--pass" : ""}">
          <span class="stamp__pct">${percentage}%</span>
          <span class="stamp__label">${pass ? "Nice work" : "Keep going"}</span>
        </div>
      </div>
      <p class="results-summary">${correctCount} of ${total} correct</p>
    `;

    document.getElementById("mcqSubmit").remove();
    document.getElementById("mcqResultArea").scrollIntoView({ behavior: "smooth", block: "center" });
  },
};
