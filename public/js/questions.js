/* ============================================================
   SHORT QUESTIONS PAGE
   Unlike MCQs, grading is NOT local — answers are sent to the
   backend, which is expected to pass them to the LLM for
   evaluation. That endpoint isn't built yet (see api.js), so
   submit() fails gracefully with a clear message until it is.
   ============================================================ */

const QuestionsPage = {
  el: null,
  loaded: false,
  questions: [],
  answers: [],
  currentIndex: 0,

  init() {
    this.el = document.getElementById("questionsContent");
  },

  reset() {
    this.loaded = false;
  },

  renderPrompt() {
    this.el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">✍️</div>
        <h3>No questions yet</h3>
        <p>Generate notes on the Notes page first — practice questions are built from them.</p>
      </div>`;
  },

  renderLoading() {
    this.el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">⏳</div>
        <h3>Writing practice questions...</h3>
        <p>The local model is generating short-answer questions from your notes.</p>
      </div>`;
  },

  renderError(message) {
    this.el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">⚠️</div>
        <h3>Couldn't load questions</h3>
        <p>${Markdown.escapeHtml(message)}</p>
      </div>`;
  },

  async load(force = false) {
    if (this.loaded && !force && State.questions) {
      this.setup(State.questions);
      return;
    }
    this.renderLoading();
    try {
      const data = await Api.getQuestions();
      State.questions = data;
      this.setup(data);
    } catch (err) {
      console.error(err);
      this.renderError(err.message || "Something went wrong talking to the backend.");
    }
  },

  setup(data) {
    this.questions = (data && data.questions) || [];
    if (!this.questions.length) {
      this.renderError("No questions were returned.");
      return;
    }
    this.answers = this.questions.map(() => "");
    this.currentIndex = 0;
    this.renderStep();
    this.loaded = true;
  },

  renderStep() {
    const total = this.questions.length;
    const i = this.currentIndex;
    const isLast = i === total - 1;
    const pct = Math.round(((i + 1) / total) * 100);

    this.el.innerHTML = `
      <div class="q-stepper">
        <div class="q-progress">
          <div class="q-progress__track"><div class="q-progress__fill" style="width:${pct}%"></div></div>
          <span class="q-progress__label">Question ${i + 1} of ${total}</span>
        </div>
        <div class="q-card">
          <p class="q-card__question">${Markdown.escapeHtml(this.questions[i])}</p>
          <textarea id="qAnswerInput" placeholder="Type your answer here...">${Markdown.escapeHtml(this.answers[i])}</textarea>
        </div>
        <div class="q-card__nav">
          <button id="qPrevBtn" class="btn btn--ghost" ${i === 0 ? "disabled" : ""}>Back</button>
          <button id="qNextBtn" class="btn btn--primary">${isLast ? "Submit answers" : "Next"}</button>
        </div>
      </div>
    `;

    const textarea = document.getElementById("qAnswerInput");
    textarea.addEventListener("input", () => {
      this.answers[i] = textarea.value;
    });

    document.getElementById("qPrevBtn").addEventListener("click", () => {
      this.answers[i] = textarea.value;
      this.currentIndex--;
      this.renderStep();
    });

    document.getElementById("qNextBtn").addEventListener("click", () => {
      this.answers[i] = textarea.value;
      if (!textarea.value.trim()) {
        showToast("Write an answer before continuing.", true);
        return;
      }
      if (isLast) {
        this.submit();
      } else {
        this.currentIndex++;
        this.renderStep();
      }
    });
  },

  renderGrading() {
    this.el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">⏳</div>
        <h3>Grading your answers...</h3>
        <p>Sending your responses to the local model for evaluation.</p>
      </div>`;
  },

  async submit() {
    this.renderGrading();
    try {
      const result = await Api.checkQuestions(this.questions, this.answers);
      this.renderResults(result);
    } catch (err) {
      console.error(err);
      this.renderSubmitError(err.message || "Something went wrong.");
    }
  },

  renderSubmitError(message) {
    this.el.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">🚧</div>
        <h3>Grading isn't wired up yet</h3>
        <p>${Markdown.escapeHtml(message)}</p>
        <p style="margin-top:10px;">Once the check-questions endpoint exists on the backend, this page will send it your answers and show the graded results here.</p>
        <button id="qBackToAnswers" class="btn btn--ghost btn--sm" style="margin-top:16px;">Back to your answers</button>
      </div>`;
    document.getElementById("qBackToAnswers").addEventListener("click", () => {
      this.currentIndex = this.questions.length - 1;
      this.renderStep();
    });
  },

  renderResults(result) {
    // Flexible: renders whatever shape comes back, defaulting sensibly
    // if fields are missing. See api.js for the assumed contract.
    const results = result && Array.isArray(result.results) ? result.results : null;

    if (!results) {
      this.el.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">📬</div>
          <h3>Got a response, but couldn't parse it</h3>
          <p>Check that the backend's response shape matches what the frontend expects (see checkQuestions in js/api.js).</p>
          <pre style="text-align:left;background:#fff;border:1px solid var(--border);border-radius:8px;padding:14px;overflow:auto;max-height:200px;">${Markdown.escapeHtml(
            JSON.stringify(result, null, 2)
          )}</pre>
        </div>`;
      return;
    }

    const total = result.total ?? results.length;
    const score = result.score ?? results.filter((r) => r.correct).length;
    const percentage = result.percentage ?? Math.round((score / total) * 100);
    const pass = percentage >= 60;

    this.el.innerHTML = `
      <div class="stamp-wrap">
        <div class="stamp ${pass ? "stamp--pass" : ""}">
          <span class="stamp__pct">${percentage}%</span>
          <span class="stamp__label">${pass ? "Nice work" : "Keep going"}</span>
        </div>
      </div>
      <p class="results-summary">${score} of ${total} correct</p>
      <div class="q-results">
        ${results
          .map(
            (r) => `
          <div class="q-result-card ${r.correct ? "is-correct" : "is-incorrect"}">
            <div class="q-result-card__q">${Markdown.escapeHtml(r.question || "")}</div>
            <div class="q-result-card__a">Your answer: ${Markdown.escapeHtml(r.answer || "")}</div>
            <div class="q-result-card__feedback">${Markdown.escapeHtml(r.feedback || "")}</div>
          </div>`
          )
          .join("")}
      </div>
      <div style="max-width:680px;margin-top:20px;">
        <button id="qRetake" class="btn btn--ghost btn--sm">Retake</button>
      </div>
    `;

    document.getElementById("qRetake").addEventListener("click", () => this.load(true));
  },
};
