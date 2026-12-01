(() => {
  // Stable Gemini Flash-Lite model. Change this ID only if Google AI Studio
  // shows a different model available to your API project.
  const MODEL = 'gemini-3.5-flash-lite';
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
  const STORAGE_KEY = 'kholis_ai_gemini_key';
  const $ = (selector) => document.querySelector(selector);

  const sidebar = $('#sidebar');
  const welcome = $('#welcome');
  const workspace = $('.workspace');
  const chatPanel = $('#chat-panel');
  const messagesEl = $('#messages');
  const form = $('#chat-form');
  const input = $('#prompt-input');
  const sendButton = $('#send-button');
  const modal = $('#settings-modal');
  const keyInput = $('#api-key-input');
  const modalStatus = $('#modal-status');
  const keyIndicator = $('#key-indicator');
  const currentMode = $('#current-mode');
  const composerHint = $('#composer-hint');

  let mode = 'chat';
  let history = [];
  let busy = false;

  const modeInfo = {
    chat: { label: 'CHAT AI', hint: '✦ Tulis pertanyaanmu, Kholis AI siap membantu.', instruction: 'Kamu adalah Kholis AI, asisten digital yang ramah, jelas, teliti, dan membantu. Jawab dalam bahasa yang digunakan pengguna. Gunakan bahasa Indonesia secara default. Susun jawaban agar mudah dibaca.' },
    study: { label: 'BELAJAR', hint: '✦ Tanyakan materi pelajaran yang ingin kamu pahami.', instruction: 'Kamu adalah tutor belajar yang sabar. Jelaskan konsep dari dasar, gunakan contoh sederhana, analogi, dan langkah-langkah. Jangan langsung menghakimi jawaban siswa.' },
    summary: { label: 'RINGKAS TEKS', hint: '✦ Tempel teks yang ingin diringkas.', instruction: 'Kamu adalah asisten peringkas. Ringkas teks menjadi inti yang akurat, terstruktur, dan mudah dipahami. Pertahankan fakta penting dan jangan menambahkan informasi yang tidak ada di teks.' },
    translate: { label: 'TERJEMAHAN', hint: '✦ Tempel teks dan sebutkan bahasa tujuan jika belum jelas.', instruction: 'Kamu adalah penerjemah profesional. Terjemahkan dengan natural, pertahankan maksud, nada, dan format teks. Jika bahasa tujuan tidak disebutkan, tanyakan bahasa tujuan.' },
    coding: { label: 'CODING', hint: '✦ Jelaskan masalah atau tempel kode yang ingin diperbaiki.', instruction: 'Kamu adalah mentor pemrograman. Bantu menulis, membaca, dan memperbaiki kode. Jelaskan penyebab masalah, berikan solusi yang bisa dijalankan, dan gunakan bahasa yang ramah pemula. Sertakan code block untuk kode.' }
  };

  function getKey() { return localStorage.getItem(STORAGE_KEY) || ''; }
  function updateKeyIndicator() { keyIndicator.classList.toggle('connected', Boolean(getKey())); }
  function openSettings() { keyInput.value = getKey(); modalStatus.textContent = ''; modal.hidden = false; keyInput.focus(); }
  function closeSettings() { modal.hidden = true; }
  function setMode(nextMode) {
    if (!modeInfo[nextMode]) return;
    mode = nextMode;
    document.querySelectorAll('.nav-item').forEach((item) => item.classList.toggle('active', item.dataset.mode === mode));
    currentMode.textContent = modeInfo[mode].label;
    composerHint.textContent = modeInfo[mode].hint;
    if (messagesEl.children.length === 0) {
      workspace.classList.remove('chatting');
      chatPanel.hidden = true;
      welcome.hidden = false;
    }
    sidebar.classList.remove('open');
  }
  function newChat() {
    history = [];
    messagesEl.innerHTML = '';
    workspace.classList.remove('chatting');
    chatPanel.hidden = true;
    welcome.hidden = false;
    input.value = '';
    input.focus();
    sidebar.classList.remove('open');
  }
  function addMessage(role, text, extraClass = '') {
    const row = document.createElement('div');
    row.className = `message ${role === 'user' ? 'user' : 'assistant'}`;
    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = role === 'user' ? 'K' : '✦';
    const bubble = document.createElement('div');
    bubble.className = `bubble ${extraClass}`.trim();
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    bubble.appendChild(paragraph);
    row.append(avatar, bubble);
    messagesEl.appendChild(row);
    chatPanel.hidden = false;
    workspace.classList.add('chatting');
    welcome.hidden = true;
    chatPanel.scrollTop = chatPanel.scrollHeight;
    return { row, bubble, paragraph };
  }
  function friendlyError(error, status) {
    const message = String(error || 'Terjadi kesalahan.');
    if (status === 400 || /API_KEY_INVALID|invalid api key/i.test(message)) return 'API Key tidak valid. Periksa kembali key dari Google AI Studio.';
    if (status === 403 || /PERMISSION_DENIED/i.test(message)) return 'Akses ditolak. Pastikan Gemini API aktif dan API Key memiliki izin yang sesuai.';
    if (status === 404 || /NOT_FOUND|model.*not found/i.test(message)) return `Model ${MODEL} tidak tersedia untuk API Key ini. Periksa daftar model yang tersedia di Google AI Studio.`;
    if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(message)) return 'Kuota atau batas permintaan API sedang habis. Coba lagi nanti atau periksa kuota di Google AI Studio.';
    if (status >= 500) return 'Server Google sedang bermasalah atau sibuk. Coba lagi beberapa saat.';
    return `Gagal menghubungi AI: ${message}`;
  }
  async function askAI(message) {
    const apiKey = getKey();
    if (!apiKey) { openSettings(); modalStatus.textContent = 'Masukkan API Key terlebih dahulu untuk mulai chat.'; return; }
    if (busy) return;
    busy = true;
    sendButton.disabled = true;
    addMessage('user', message);
    const loading = addMessage('assistant', 'Kholis AI sedang berpikir…', 'typing');
    const contents = [...history, { role: 'user', parts: [{ text: message }] }];
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: modeInfo[mode].instruction }] },
          contents,
          generationConfig: { temperature: 0.7, topP: 0.9, maxOutputTokens: 2048 }
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw Object.assign(new Error(data?.error?.message || 'Permintaan gagal.'), { status: response.status });
      const answer = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
      if (!answer) throw new Error('AI tidak mengirim jawaban. Coba ubah pertanyaanmu.');
      loading.row.remove();
      addMessage('assistant', answer);
      history.push({ role: 'user', parts: [{ text: message }] }, { role: 'model', parts: [{ text: answer }] });
      if (history.length > 20) history = history.slice(-20);
    } catch (error) {
      loading.paragraph.textContent = friendlyError(error.message, error.status);
      loading.bubble.classList.remove('typing');
      loading.bubble.classList.add('error-text');
    } finally {
      busy = false;
      sendButton.disabled = false;
      input.focus();
    }
  }

  $('#open-settings').addEventListener('click', openSettings);
  $('#top-settings').addEventListener('click', openSettings);
  $('#close-settings').addEventListener('click', closeSettings);
  $('#save-key').addEventListener('click', () => {
    const key = keyInput.value.trim();
    if (!key) { modalStatus.textContent = 'API Key belum diisi.'; return; }
    localStorage.setItem(STORAGE_KEY, key);
    updateKeyIndicator();
    modalStatus.textContent = 'API Key tersimpan di browser ini.';
    setTimeout(closeSettings, 700);
  });
  $('#remove-key').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    keyInput.value = '';
    updateKeyIndicator();
    modalStatus.textContent = 'API Key dihapus dari browser ini.';
  });
  $('#toggle-key').addEventListener('click', () => {
    const visible = keyInput.type === 'text';
    keyInput.type = visible ? 'password' : 'text';
    $('#toggle-key').textContent = visible ? 'Lihat' : 'Sembunyikan';
  });
  modal.addEventListener('click', (event) => { if (event.target === modal) closeSettings(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeSettings(); });
  $('#new-chat').addEventListener('click', newChat);
  $('#mobile-menu').addEventListener('click', () => sidebar.classList.toggle('open'));
  document.querySelectorAll('.nav-item').forEach((item) => item.addEventListener('click', () => setMode(item.dataset.mode)));
  document.querySelectorAll('.feature-card').forEach((card) => card.addEventListener('click', () => {
    setMode(card.dataset.mode);
    input.value = card.dataset.prompt;
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message || busy) return;
    input.value = '';
    input.style.height = 'auto';
    askAI(message);
  });
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 150)}px`;
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); form.requestSubmit(); }
  });
  updateKeyIndicator();
})();
