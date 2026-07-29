/* ============================================================
   MARKDOWN — small, dependency-free markdown -> HTML converter.
   Covers the subset a study-notes LLM typically produces:
   headers, bold/italic, inline code, code blocks, lists,
   blockquotes, horizontal rules, and paragraphs.
   ============================================================ */

const Markdown = {
  escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  },

  inline(text) {
    let out = this.escapeHtml(text);
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    out = out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, "<em>$1</em>");
    out = out.replace(/__(.+?)__/g, "<strong>$1</strong>");
    return out;
  },

  render(md) {
    if (!md) return "";
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    let html = "";
    let inCodeBlock = false;
    let codeBuffer = [];
    let listType = null; // 'ul' | 'ol' | null
    let inBlockquote = false;

    const closeList = () => {
      if (listType) {
        html += listType === "ul" ? "</ul>" : "</ol>";
        listType = null;
      }
    };
    const closeQuote = () => {
      if (inBlockquote) {
        html += "</blockquote>";
        inBlockquote = false;
      }
    };

    for (let raw of lines) {
      const line = raw;

      if (line.trim().startsWith("```")) {
        if (inCodeBlock) {
          html += `<pre><code>${this.escapeHtml(codeBuffer.join("\n"))}</code></pre>`;
          codeBuffer = [];
          inCodeBlock = false;
        } else {
          closeList();
          closeQuote();
          inCodeBlock = true;
        }
        continue;
      }
      if (inCodeBlock) {
        codeBuffer.push(line);
        continue;
      }

      if (/^\s*$/.test(line)) {
        closeList();
        closeQuote();
        continue;
      }

      if (/^---+\s*$/.test(line.trim())) {
        closeList();
        closeQuote();
        html += "<hr>";
        continue;
      }

      const headerMatch = line.match(/^(#{1,4})\s+(.*)/);
      if (headerMatch) {
        closeList();
        closeQuote();
        const level = headerMatch[1].length;
        html += `<h${level + 1}>${this.inline(headerMatch[2])}</h${level + 1}>`;
        continue;
      }

      const quoteMatch = line.match(/^>\s?(.*)/);
      if (quoteMatch) {
        closeList();
        if (!inBlockquote) {
          html += "<blockquote>";
          inBlockquote = true;
        }
        html += `<p>${this.inline(quoteMatch[1])}</p>`;
        continue;
      }
      closeQuote();

      const ulMatch = line.match(/^\s*[-*]\s+(.*)/);
      if (ulMatch) {
        if (listType !== "ul") {
          closeList();
          html += "<ul>";
          listType = "ul";
        }
        html += `<li>${this.inline(ulMatch[1])}</li>`;
        continue;
      }

      const olMatch = line.match(/^\s*\d+\.\s+(.*)/);
      if (olMatch) {
        if (listType !== "ol") {
          closeList();
          html += "<ol>";
          listType = "ol";
        }
        html += `<li>${this.inline(olMatch[1])}</li>`;
        continue;
      }

      closeList();
      html += `<p>${this.inline(line)}</p>`;
    }

    closeList();
    closeQuote();
    if (inCodeBlock && codeBuffer.length) {
      html += `<pre><code>${this.escapeHtml(codeBuffer.join("\n"))}</code></pre>`;
    }
    return html;
  },
};
