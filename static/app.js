const state = {
  clientId: getClientId(),
  activeChatId: null,
  chats: [],
  ready: false,
  mode: "chat",
  recognition: null,
  listening: false,
  busy: false,
  currentAudio: null,
  currentAudioUrl: null,
  ttsAbortController: null,
};

const documentInput = document.querySelector("#documentInput");
const dropzone = document.querySelector("#dropzone");
const chatList = document.querySelector("#chatList");
const newChatButton = document.querySelector("#newChatButton");
const docMeta = document.querySelector("#docMeta");
const statusPill = document.querySelector("#statusPill");
const messages = document.querySelector("#messages");
const sources = document.querySelector("#sources");
const composer = document.querySelector("#composer");
const questionInput = document.querySelector("#questionInput");
const sendButton = document.querySelector("#sendButton");
const composerMic = document.querySelector("#composerMic");
const micButton = document.querySelector("#micButton");
const voiceHint = document.querySelector("#voiceHint");
const voiceStage = document.querySelector("#voiceStage");
const voiceToggle = document.querySelector("#voiceToggle");
const autoListenToggle = document.querySelector("#autoListenToggle");
const stopAudioButton = document.querySelector("#stopAudioButton");
const tabs = [...document.querySelectorAll(".tab")];
const sideTabs = [...document.querySelectorAll(".side-tab")];
const sourcesPane = document.querySelector("#sourcesPane");
const documentPane = document.querySelector("#documentPane");
const documentViewer = document.querySelector("#documentViewer");

function getClientId() {
  const storageKey = "docvoice-client-id";
  const existingId = localStorage.getItem(storageKey);
  if (existingId) return existingId;

  const newId = crypto.randomUUID();
  localStorage.setItem(storageKey, newId);
  return newId;
}

function setBusy(value) {
  state.busy = value;
  sendButton.disabled = value || !state.ready;
  composerMic.disabled = value || !state.ready || !state.recognition;
  micButton.disabled = value || !state.ready || !state.recognition;
  const activeChat = getActiveChat();
  const uploadDisabled = value || !activeChat || activeChat.readOnly;
  dropzone.classList.toggle("disabled", uploadDisabled);
}

function addMessage(role, text, persist = true) {
  if (role === "assistant" && isBrowserVoiceError(text)) {
    voiceHint.textContent = browserVoiceErrorMessage(text);
    return;
  }

  const item = document.createElement("div");
  item.className = `message ${role}`;

  const avatar = document.createElement("span");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "Вы" : "ИИ";

  const bubble = document.createElement("div");
  bubble.append(formatMessageText(text));

  item.append(avatar, bubble);
  messages.append(item);
  messages.scrollTop = messages.scrollHeight;

  if (persist) {
    const activeChat = getActiveChat();
    if (activeChat) {
      activeChat.messages.push({ role, text });
    }
  }
}

function formatMessageText(text) {
  const container = document.createElement("div");
  container.className = "message-content";
  const normalizedText = normalizeMessageText(text);
  const lines = normalizedText.split("\n").map((line) => line.trim()).filter(Boolean);

  if (lines.length > 1 && lines.every((line) => /^\d+[.)]\s+/.test(line))) {
    const list = document.createElement("ol");
    for (const line of lines) {
      const item = document.createElement("li");
      appendInlineMarkdown(item, line.replace(/^\d+[.)]\s+/, ""));
      list.append(item);
    }
    container.append(list);
    return container;
  }

  if (lines.length > 1 && lines.every((line) => /^[-*]\s+/.test(line))) {
    const list = document.createElement("ul");
    for (const line of lines) {
      const item = document.createElement("li");
      appendInlineMarkdown(item, line.replace(/^[-*]\s+/, ""));
      list.append(item);
    }
    container.append(list);
    return container;
  }

  for (const line of lines.length ? lines : [normalizedText]) {
    const paragraph = document.createElement("p");
    appendInlineMarkdown(paragraph, line);
    container.append(paragraph);
  }

  return container;
}

function normalizeMessageText(text) {
  return text
    .replace(/\s+-\s+(?=[А-ЯA-ZЁа-яa-zё0-9])/g, "\n- ")
    .replace(/\s+(\d+[.)]\s+)/g, "\n$1")
    .replace(/([.!?])\s+(?=[А-ЯA-ZЁ][а-яa-zё])/, "$1\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function appendInlineMarkdown(target, text) {
  const pattern = /(\*\*([^*]+)\*\*|`([^`]+)`)/g;
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      target.append(document.createTextNode(text.slice(lastIndex, match.index)));
    }

    const element = document.createElement(match[2] ? "strong" : "code");
    element.textContent = match[2] || match[3] || "";
    target.append(element);
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    target.append(document.createTextNode(text.slice(lastIndex)));
  }
}

function showSources(items) {
  sources.innerHTML = "";

  if (!items.length) {
    sources.innerHTML = '<p class="muted">Релевантные фрагменты не найдены.</p>';
    return;
  }

  for (const item of items) {
    const source = document.createElement("article");
    source.className = "source-item";
    source.innerHTML = `
      <strong>Фрагмент ${item.chunk} · релевантность ${item.score}</strong>
      <p>${escapeHtml(item.preview)}</p>
    `;
    sources.append(source);
  }
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return map[char];
  });
}

function getActiveChat() {
  return state.chats.find((chat) => chat.id === state.activeChatId) || null;
}

function updateStatus(data) {
  state.chats = data.chats || state.chats;
  state.activeChatId = data.activeChatId || state.activeChatId;
  const activeChat = getActiveChat();
  state.ready = Boolean(activeChat?.ready);
  statusPill.textContent = state.ready
    ? `${activeChat.sourceName} · ${activeChat.chunks} фрагм.`
    : "Документ не загружен";
  statusPill.classList.toggle("ready", state.ready);

  if (state.ready) {
    docMeta.innerHTML = `
      <h3>Текущий документ</h3>
      <p><strong>${escapeHtml(activeChat.sourceName)}</strong></p>
      <p>${activeChat.chunks} поисковых фрагментов · ${data.llmModel}</p>
      ${activeChat.readOnly ? '<p class="readonly-note">Готовый чат, документ нельзя заменить.</p>' : ""}
    `;
  } else {
    docMeta.innerHTML = "<h3>Текущий документ</h3><p>Пока ничего не загружено.</p>";
  }

  renderChatList();
  renderMessages();
  updateUploadAvailability();
  loadDocument();
  setBusy(false);
}

async function refreshStatus() {
  const response = await fetch(`/api/status?client_id=${encodeURIComponent(state.clientId)}`);
  updateStatus(await response.json());
}

function renderChatList() {
  chatList.innerHTML = "";

  for (const chat of state.chats) {
    const button = document.createElement("button");
    button.className = [
      "chat-item",
      chat.id === state.activeChatId ? "active" : "",
      chat.readOnly ? "readonly" : "",
      chat.ready ? "ready" : "",
    ].filter(Boolean).join(" ");
    button.type = "button";
    button.innerHTML = `
      <strong>${escapeHtml(chat.title)}</strong>
      <span>${chat.readOnly ? "Готовый чат" : chat.ready ? escapeHtml(chat.sourceName) : "Документ не загружен"}</span>
    `;
    button.addEventListener("click", () => selectChat(chat.id));
    chatList.append(button);
  }
}

function renderMessages() {
  const activeChat = getActiveChat();
  messages.innerHTML = "";

  if (!activeChat) return;

  for (const message of activeChat.messages || []) {
    addMessage(message.role, message.text, false);
  }
}

function updateUploadAvailability() {
  const activeChat = getActiveChat();
  const disabled = !activeChat || activeChat.readOnly;
  dropzone.classList.toggle("disabled", disabled);
  documentInput.disabled = disabled;
}

async function selectChat(chatId) {
  state.activeChatId = chatId;
  const activeChat = getActiveChat();
  state.ready = Boolean(activeChat?.ready);
  renderChatList();
  renderMessages();
  updateUploadAvailability();
  showSources([]);
  await loadDocument();
  setBusy(false);
}

async function createChat() {
  setBusy(true);
  try {
    const response = await fetch(`/api/chats?client_id=${encodeURIComponent(state.clientId)}`, { method: "POST" });
    const data = await readJson(response);
    if (!response.ok) throw new Error(data.detail || "Не получилось создать чат.");

    state.activeChatId = data.activeChatId;
    state.chats.push(data.chat);
    selectChat(data.activeChatId);
  } catch (error) {
    addMessage("assistant", error.message);
  } finally {
    setBusy(false);
  }
}

async function loadDocument() {
  const activeChat = getActiveChat();
  if (!activeChat) {
    documentViewer.textContent = "Выбери чат или загрузи документ.";
    return;
  }

  if (!activeChat.ready) {
    documentViewer.textContent = "В этом чате пока нет документа.";
    return;
  }

  const params = new URLSearchParams({ client_id: state.clientId, chat_id: activeChat.id });
  const response = await fetch(`/api/document?${params.toString()}`);
  const data = await readJson(response);
  documentViewer.textContent = data.text || "Документ пустой.";
}

async function uploadDocument(file) {
  if (!file) return;
  const activeChat = getActiveChat();
  if (!activeChat || activeChat.readOnly) {
    addMessage("assistant", "Этот чат уже настроен и не редактируется. Создай новый чат для загрузки своего файла.");
    return;
  }

  const formData = new FormData();
  formData.append("client_id", state.clientId);
  formData.append("chat_id", activeChat.id);
  formData.append("file", file);
  docMeta.innerHTML = "<h3>Текущий документ</h3><p>Индексирую текстовый файл...</p>";
  setBusy(true);

  try {
    const response = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await readJson(response);
    if (!response.ok) throw new Error(data.detail || "Не получилось загрузить документ.");

    const chatIndex = state.chats.findIndex((chat) => chat.id === activeChat.id);
    if (chatIndex >= 0) state.chats[chatIndex] = data.chat;
    await refreshStatus();
  } catch (error) {
    addMessage("assistant", error.message);
    await refreshStatus();
  }
}

async function ask(question, fromVoice = false) {
  const cleanQuestion = question.trim();
  if (!cleanQuestion || state.busy) return;
  const activeChat = getActiveChat();

  if (!activeChat || !activeChat.ready) {
    addMessage("assistant", "Сначала загрузи текстовый документ.");
    return;
  }

  addMessage("user", cleanQuestion);
  questionInput.value = "";
  questionInput.style.height = "42px";
  setBusy(true);
  voiceHint.textContent = fromVoice ? "Думаю над ответом..." : "Готов к голосовому вопросу.";
  let voiceError = false;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId: state.clientId,
        chatId: activeChat.id,
        question: cleanQuestion,
        voice: voiceToggle.checked,
      }),
    });
    const data = await readJson(response);
    if (!response.ok) throw new Error(data.detail || "Не получилось получить ответ.");

    addMessage("assistant", data.answer);
    showSources(data.sources || []);

    if (voiceToggle.checked) {
      try {
        await playTts(data.answer);
      } catch (error) {
        voiceError = true;
        if (isAbortError(error)) {
          voiceHint.textContent = "Озвучка остановлена.";
        } else {
          console.warn("TTS playback failed", error);
          voiceHint.textContent = browserVoiceErrorMessage(error);
        }
      }
    }

    if (state.mode === "voice" && autoListenToggle.checked) {
      startListening();
    }
  } catch (error) {
    if (isBrowserVoiceError(error)) {
      voiceError = true;
      voiceHint.textContent = browserVoiceErrorMessage(error);
    } else {
      addMessage("assistant", error.message);
    }
  } finally {
    setBusy(false);
    if (!voiceError) voiceHint.textContent = "Нажми микрофон и задай вопрос.";
  }
}

async function playTts(text) {
  stopAudio();
  const controller = new AbortController();
  state.ttsAbortController = controller;
  updatePlaybackControls();

  let response;
  try {
    response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: cleanTextForSpeech(text) }),
      signal: controller.signal,
    });
  } finally {
    if (state.ttsAbortController === controller) {
      state.ttsAbortController = null;
      updatePlaybackControls();
    }
  }

  if (!response.ok) {
    const data = await readJson(response);
    throw new Error(data.detail || "Не получилось озвучить ответ.");
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  state.currentAudio = audio;
  state.currentAudioUrl = url;

  audio.addEventListener("playing", updatePlaybackControls);
  audio.addEventListener("pause", updatePlaybackControls);
  audio.addEventListener("ended", stopAudio, { once: true });
  audio.addEventListener("error", stopAudio, { once: true });
  updatePlaybackControls();

  try {
    await audio.play();
  } catch (error) {
    stopAudio();
    throw error;
  }
}

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

function setupSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    composerMic.disabled = true;
    micButton.disabled = true;
    voiceHint.textContent = "Браузер не поддерживает распознавание речи.";
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "ru-RU";
  recognition.interimResults = true;
  recognition.continuous = false;

  recognition.addEventListener("start", () => {
    state.listening = true;
    micButton.classList.add("listening");
    voiceHint.textContent = "Слушаю...";
  });

  recognition.addEventListener("end", () => {
    state.listening = false;
    micButton.classList.remove("listening");
    if (!state.busy) voiceHint.textContent = "Нажми микрофон и задай вопрос.";
  });

  recognition.addEventListener("result", (event) => {
    let finalText = "";
    let interimText = "";

    for (let index = event.resultIndex; index < event.results.length; index += 1) {
      const transcript = event.results[index][0].transcript;
      if (event.results[index].isFinal) finalText += transcript;
      else interimText += transcript;
    }

    questionInput.value = finalText || interimText;
    autoResizeInput();

    if (finalText.trim()) {
      ask(finalText, true);
    }
  });

  recognition.addEventListener("error", (event) => {
    voiceHint.textContent = browserVoiceErrorMessage(event);
  });

  state.recognition = recognition;
}

function startListening() {
  if (!state.recognition || state.busy || !state.ready) return;
  if (state.listening) {
    state.recognition.stop();
    return;
  }

  try {
    state.recognition.start();
  } catch (error) {
    voiceHint.textContent = browserVoiceErrorMessage(error);
  }
}

function stopAudio() {
  if (state.ttsAbortController) {
    state.ttsAbortController.abort();
    state.ttsAbortController = null;
  }

  if (state.currentAudio) {
    state.currentAudio.pause();
    state.currentAudio.removeAttribute("src");
    state.currentAudio.load();
  }

  if (state.currentAudioUrl) {
    URL.revokeObjectURL(state.currentAudioUrl);
  }

  state.currentAudio = null;
  state.currentAudioUrl = null;
  updatePlaybackControls();
}

function updatePlaybackControls() {
  const isPlaying = Boolean(state.currentAudio && !state.currentAudio.paused && !state.currentAudio.ended);
  const isGenerating = Boolean(state.ttsAbortController);
  stopAudioButton.disabled = !isPlaying && !isGenerating;
  stopAudioButton.classList.toggle("active", isPlaying || isGenerating);
}

function cleanTextForSpeech(text) {
  return `${text || ""}`
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+[.)]\s+/gm, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_~>#|]/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function isAbortError(error) {
  return error?.name === "AbortError";
}

function isBrowserVoiceError(error) {
  const value = `${error?.error || error?.name || error?.message || error || ""}`.toLowerCase();
  return (
    value.includes("request is not allowed") ||
    value.includes("notallowederror") ||
    value.includes("not-allowed") ||
    value.includes("denied") ||
    value.includes("permission") ||
    value.includes("user agent") ||
    value.includes("platform in the current context")
  );
}

function browserVoiceErrorMessage(error) {
  const value = `${error?.error || error?.name || error?.message || error || ""}`.toLowerCase();

  if (isBrowserVoiceError(error)) {
    return "Браузер не дал доступ к микрофону или автозапуску звука. Нажми микрофон или кнопку отправки ещё раз.";
  }

  if (value.includes("no-speech")) {
    return "Не расслышал голос. Попробуй сказать вопрос ещё раз.";
  }

  if (value.includes("network")) {
    return "Браузер не смог обработать голосовой ввод. Можно написать вопрос текстом.";
  }

  return "Голосовой режим сейчас недоступен. Можно продолжить текстом.";
}

function autoResizeInput() {
  questionInput.style.height = "42px";
  questionInput.style.height = `${Math.min(questionInput.scrollHeight, 130)}px`;
}

documentInput.addEventListener("change", () => uploadDocument(documentInput.files[0]));
newChatButton.addEventListener("click", createChat);
stopAudioButton.addEventListener("click", () => {
  stopAudio();
  voiceHint.textContent = "Озвучка остановлена.";
});

dropzone.addEventListener("dragover", (event) => {
  event.preventDefault();
  if (dropzone.classList.contains("disabled")) return;
  dropzone.classList.add("dragging");
});

dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragging"));

dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropzone.classList.remove("dragging");
  if (dropzone.classList.contains("disabled")) return;
  uploadDocument(event.dataTransfer.files[0]);
});

composer.addEventListener("submit", (event) => {
  event.preventDefault();
  ask(questionInput.value);
});

questionInput.addEventListener("input", autoResizeInput);
questionInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    ask(questionInput.value);
  }
});

composerMic.addEventListener("click", startListening);
micButton.addEventListener("click", startListening);

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    state.mode = tab.dataset.mode;
    tabs.forEach((item) => item.classList.toggle("active", item === tab));
    voiceStage.classList.toggle("hidden", state.mode !== "voice");
  });
});

sideTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const activeTab = tab.dataset.sideTab;
    sideTabs.forEach((item) => item.classList.toggle("active", item === tab));
    sourcesPane.classList.toggle("hidden", activeTab !== "sources");
    documentPane.classList.toggle("hidden", activeTab !== "document");
  });
});

setupSpeechRecognition();
refreshStatus();
