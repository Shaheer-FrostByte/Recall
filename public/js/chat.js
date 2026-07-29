/* ============================================================
   CHAT WIDGET — floating panel on the Notes page.
   Sends the full message history as a bare array to /chat
   (see api.js note 2), receives a single {role, content} back.
   ============================================================ */

const ChatWidget = {
  fab: null,
  panel: null,
  messagesEl: null,
  input: null,
  sendBtn: null,
  isOpen: false,
  isSending: false,

  init() {
    this.fab = document.getElementById("chatFab");
    this.panel = document.getElementById("chatPanel");
    this.messagesEl = document.getElementById("chatMessages");
    this.input = document.getElementById("chatInput");
    this.sendBtn = document.getElementById("chatSend");

    this.fab.addEventListener("click", () => this.toggle());
    document.getElementById("chatClose").addEventListener("click", () => this.close());
    this.sendBtn.addEventListener("click", () => this.send());
    this.input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        this.send();
      }
    });
    this.input.addEventListener("input", () => {
      this.input.style.height = "auto";
      this.input.style.height = Math.min(this.input.scrollHeight, 80) + "px";
    });
  },

  toggle() {
    this.isOpen ? this.close() : this.open();
  },

  open() {
    this.isOpen = true;
    this.panel.hidden = false;
    this.input.focus();
  },

  close() {
    this.isOpen = false;
    this.panel.hidden = true;
  },

  setVisible(visible) {
    // Only shown on the Notes page.
    this.fab.style.display = visible ? "flex" : "none";
    if (!visible) this.close();
  },

  renderMessages() {
    if (!State.chatHistory.length) {
      this.messagesEl.innerHTML = `<p class="chat-panel__empty">Ask anything about the notes on this page — I'll answer using only what's there.</p>`;
      return;
    }
    this.messagesEl.innerHTML = State.chatHistory
      .map(
        (m) =>
          `<div class="chat-msg chat-msg--${m.role === "user" ? "user" : "assistant"}">${Markdown.escapeHtml(
            m.content
          )}</div>`
      )
      .join("");
    this.scrollToBottom();
  },

  showTyping() {
    const el = document.createElement("div");
    el.className = "chat-msg chat-msg--assistant chat-msg--typing";
    el.id = "chatTypingIndicator";
    el.innerHTML = "<span></span><span></span><span></span>";
    this.messagesEl.appendChild(el);
    this.scrollToBottom();
  },

  hideTyping() {
    const el = document.getElementById("chatTypingIndicator");
    if (el) el.remove();
  },

  scrollToBottom() {
    this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
  },

  async send() {
    const text = this.input.value.trim();
    if (!text || this.isSending) return;

    if (!State.hasNotes) {
      showToast("Generate notes first before asking questions.", true);
      return;
    }

    State.chatHistory.push({ role: "user", content: text });
    this.input.value = "";
    this.input.style.height = "auto";
    this.renderMessages();

    this.isSending = true;
    this.sendBtn.disabled = true;
    this.showTyping();

    try {
      const reply = await Api.sendChatMessage(State.chatHistory);
      this.hideTyping();
      State.chatHistory.push({
        role: reply.role || "assistant",
        content: reply.content || "",
      });
      this.renderMessages();
    } catch (err) {
      console.error(err);
      this.hideTyping();
      showToast(err.message || "Couldn't reach the chat backend.", true);
      // Roll back the user's message so retry doesn't duplicate context oddly
      State.chatHistory.pop();
      this.renderMessages();
    } finally {
      this.isSending = false;
      this.sendBtn.disabled = false;
    }
  },
};
