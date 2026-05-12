const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const darkToggle = document.getElementById("dark-toggle");
const darkIcon = document.getElementById("dark-icon");
const conversation = [];

// Dark Mode Toggle Logic
darkToggle.addEventListener("click", () => {
  document.documentElement.classList.toggle("dark");
  const isDark = document.documentElement.classList.contains("dark");
  darkIcon.textContent = isDark ? "☀️" : "🌙";
});

// Format AI response to be clean and structured
function formatResponse(text) {
  // Remove markdown symbols
  let clean = text.replace(/\*\*/g, "").replace(/\*/g, "");
  // Add new line before list numbers (1., 2., etc)
  return clean.replace(/(\d+\.)/g, '\n$1');
}

function addMessage(sender, text) {
  const messageEl = document.createElement("div");
  
  if (sender === "user") {
    messageEl.className = "self-end bg-gradient-to-br from-rose-500 to-rose-600 text-white px-6 py-3 rounded-[24px] rounded-br-none max-w-[85%] msg-anim shadow-md text-sm leading-relaxed";
  } else {
    messageEl.className = "self-start bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-6 py-4 rounded-[24px] rounded-bl-none max-w-[85%] msg-anim border border-slate-100 dark:border-slate-700 shadow-sm text-sm leading-relaxed";
  }

  messageEl.style.whiteSpace = "pre-line";
  messageEl.innerText = sender === "bot" ? formatResponse(text) : text;
  
  chatBox.appendChild(messageEl);
  chatBox.scrollTo({ top: chatBox.scrollHeight, behavior: 'smooth' });
  return messageEl;
}

// Welcome Message
window.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    addMessage("bot", "Halo! Selamat datang di Gemini Elite. Saya siap membantu segala kebutuhan informasi Anda hari ini. 👋");
  }, 600);
});

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = userInput.value.trim();
  if (!message) return;

  addMessage("user", message);
  conversation.push({ role: "user", text: message });
  userInput.value = "";

  const thinkingMessage = addMessage("bot", "Sedang memproses permintaan Anda...");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversation: conversation }),
    });

    if (!response.ok) throw new Error();

    const data = await response.json();
    if (data && data.result) {
      thinkingMessage.innerText = formatResponse(data.result);
      conversation.push({ role: "model", text: data.result });
    }
  } catch (error) {
    thinkingMessage.innerText = "Maaf, terjadi gangguan koneksi.";
  }
});