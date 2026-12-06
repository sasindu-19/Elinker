(() => {
  "use strict";
  const toggle = document.getElementById("chat-toggle");
  const panel = document.getElementById("chat-panel");
  const messages = document.getElementById("chat-messages");
  const input = document.getElementById("chat-input");
  const send = document.getElementById("chat-send");
  if (!toggle || !panel || !messages || !input || !send) return;

  const history = [];
  let waiting = false;
  const welcome = "ආයුබෝවන්! 👋 I'm Elinker AI, your Smart Work Assistant. Ask me in Sinhala, English, or Tamil about finding work, posting a job, or using Elinker.";
  addMessage(welcome, "bot");

  function appendInline(parent, text) {
    const pattern = /(\*\*[^*]+\*\*|https?:\/\/[^\s<]+)/g;
    let lastIndex = 0;
    let match;

    while ((match = pattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }

      const token = match[0];
      if (token.startsWith("**") && token.endsWith("**")) {
        const strong = document.createElement("strong");
        strong.textContent = token.slice(2, -2);
        parent.appendChild(strong);
      } else {
        const trailing = token.match(/[.,!?;:)]+$/)?.[0] || "";
        const cleanUrl = trailing ? token.slice(0, -trailing.length) : token;
        const link = document.createElement("a");
        link.href = cleanUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = cleanUrl;
        parent.appendChild(link);
        if (trailing) parent.appendChild(document.createTextNode(trailing));
      }

      lastIndex = pattern.lastIndex;
    }

    if (lastIndex < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function renderBotMessage(bubble, text) {
    const lines = String(text).replace(/\r\n/g, "\n").split("\n");
    let list = null;
    let listTag = null;

    function flushList() {
      if (list) {
        bubble.appendChild(list);
        list = null;
        listTag = null;
      }
    }

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        flushList();
        continue;
      }

      const ulMatch = line.match(/^[-*•]\s+(.+)$/);
      const olMatch = line.match(/^\d+[.)]\s+(.+)$/);

      if (ulMatch || olMatch) {
        const tag = ulMatch ? "ul" : "ol";
        if (listTag !== tag) {
          flushList();
          list = document.createElement(tag);
          listTag = tag;
        }
        const li = document.createElement("li");
        appendInline(li, (ulMatch || olMatch)[1]);
        list.appendChild(li);
      } else {
        flushList();
        const p = document.createElement("p");
        appendInline(p, line);
        bubble.appendChild(p);
      }
    }

    flushList();
    if (!bubble.childNodes.length) {
      bubble.textContent = text;
    }
  }

  function addMessage(text, sender) {
    const row = document.createElement("div");
    row.className = `message ${sender}`;
    const bubble = document.createElement("div");
    bubble.className = "bubble";
    if (sender === "bot") {
      renderBotMessage(bubble, text);
    } else {
      bubble.textContent = text;
    }
    row.appendChild(bubble);
    messages.appendChild(row);
    messages.scrollTo({ top: messages.scrollHeight, behavior: "smooth" });
    return row;
  }

  function setBusy(value) {
    waiting = value;
    send.disabled = value || !input.value.trim();
    input.disabled = value;
    if (value) {
      const row = document.createElement("div");
      row.className = "message bot";
      row.dataset.typing = "true";
      const bubble = document.createElement("div");
      bubble.className = "bubble ai-typing";
      bubble.textContent = "Elinker AI is thinking…";
      row.appendChild(bubble);
      messages.appendChild(row);
      messages.scrollTop = messages.scrollHeight;
    } else {
      messages.querySelector('[data-typing="true"]')?.remove();
      input.disabled = false;
      input.focus();
    }
  }

  function updateSend() { send.disabled = waiting || !input.value.trim(); }

  toggle.addEventListener("click", () => {
    const opening = panel.hasAttribute("hidden");
    if (opening) {
      panel.removeAttribute("hidden");
      toggle.classList.add("open");
      toggle.setAttribute("aria-label", "Close Elinker AI");
      input.focus();
      messages.scrollTop = messages.scrollHeight;
    } else {
      panel.setAttribute("hidden", "");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-label", "Open Elinker AI");
    }
  });

  input.addEventListener("input", updateSend);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  });
  send.addEventListener("click", sendMessage);

  async function sendMessage() {
    const message = input.value.trim();
    if (!message || waiting) return;
    addMessage(message, "user");
    input.value = "";
    updateSend();
    setBusy(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history: history.slice(-10) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "The AI service is temporarily unavailable.");
      const reply = typeof data.reply === "string" && data.reply.trim()
        ? data.reply.trim()
        : "Sorry, I couldn't prepare an answer. Please try again.";
      history.push({ role: "user", content: message }, { role: "assistant", content: reply });
      if (history.length > 12) history.splice(0, history.length - 12);
      addMessage(reply, "bot");
    } catch (error) {
      addMessage(error.message || "Connection problem. Please try again.", "bot");
    } finally {
      setBusy(false);
      updateSend();
    }
  }
})();
