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

  function addMessage(text, sender) {
    const row = document.createElement("div");
    row.className = `message ${sender}`;
    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.textContent = text;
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
