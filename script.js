const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '×' : '☰';
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = '☰';
  }));
}
document.getElementById('year').textContent = new Date().getFullYear();
/* Read the article aloud using the voices available on the reader's device. */
(() => {
  const article = document.querySelector('.p56-article, main.fmu');
  if (!article) return;
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    const note = document.createElement('p');
    note.textContent = 'To listen to this page, open it in Chrome or Safari.';
    const heading = article.querySelector('h1');
    if (heading) heading.after(note); else article.prepend(note);
    return;
  }
  const synth = window.speechSynthesis;
  const panel = document.createElement('section');
  panel.className = 'article-reader';
  panel.setAttribute('aria-label', 'Listen to this article');
  panel.innerHTML = `
    <div class="reader-actions">
      <button type="button" class="reader-play">▶ Listen to this post</button>
      <button type="button" class="reader-stop" disabled>Stop</button>
    </div>
    <details><summary>Voice settings</summary>
      <label>Reading voice <select class="reader-voice"></select></label>
      <p>Voice availability depends on your device and browser.</p>
    </details>
    <span class="reader-status" role="status" aria-live="polite"></span>`;
  const title = article.querySelector('h1');
  if (!title) return;
  title.insertAdjacentElement('afterend', panel);
  const play = panel.querySelector('.reader-play');
  const stop = panel.querySelector('.reader-stop');
  const select = panel.querySelector('.reader-voice');
  const status = panel.querySelector('.reader-status');
  let voices = [], state = 'idle', chunks = [], index = 0, generation = 0, current = null;
  let saved = '';
  try { saved = localStorage.getItem('hfbnvs-reading-voice-v2') || ''; } catch {}

  function isPreferredVoice(v) {
    return v.name.trim().toLowerCase() === "google uk english male" && /^en[-_]gb$/i.test(v.lang);
  }
  function rank(v) {
    if (isPreferredVoice(v)) return 100;
    const name = v.name.toLowerCase();
    let score = /^en[-_]/i.test(v.lang) ? 20 : 0;
    if (/en[-_]ng/i.test(v.lang)) score += 7;
    if (/\b(male|david|daniel|ryan|guy|mark|alex|james|george|thomas|brian|andrew|matthew|arthur|oliver)\b/i.test(name) && !/female/i.test(name)) score += 15;
    if (/natural|neural|enhanced|premium/i.test(name)) score += 2;
    if (v.localService) score += 1;
    return score;
  }
  function refreshVoices() {
    const previous = select.value;
    voices = synth.getVoices().filter(v => /^en(?:[-_]|$)/i.test(v.lang)).sort((a,b) => rank(b)-rank(a));
    select.replaceChildren();
    if (!voices.length) {
      select.add(new Option('Device default', ''));
      return;
    }
    voices.forEach(v => select.add(new Option(v.name + ' (' + v.lang + ')', v.voiceURI)));
    const preferred = saved || voices.find(isPreferredVoice)?.voiceURI || previous;
    if (voices.some(v => v.voiceURI === preferred)) select.value = preferred;
  }
  select.addEventListener('change', () => {
    saved = select.value;
    try { localStorage.setItem('hfbnvs-reading-voice-v2', saved); } catch {}
  });
  refreshVoices();
  synth.addEventListener('voiceschanged', refreshVoices);

  function articleChunks() {
    const blocks = [];
    let line = '';
    const flush = () => {
      const clean = line.replace(/\s+/g, ' ').trim();
      if (clean) blocks.push(clean);
      line = '';
    };
    const blockTags = /^(H[1-6]|P|LI|TD|TH|FIGCAPTION|BLOCKQUOTE|DIV|BR|ASIDE|TR)$/;
    function visit(node) {
      if (node.nodeType === Node.TEXT_NODE) { line += node.textContent; return; }
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      if (node === panel || /^(SCRIPT|STYLE|BUTTON|SELECT|AUDIO|VIDEO|SVG|IMG|INPUT)$/.test(node.tagName) ||
          node.matches('.p56-back,[aria-hidden="true"]')) return;
      const block = blockTags.test(node.tagName);
      if (block) flush();
      node.childNodes.forEach(visit);
      if (block) flush();
    }
    visit(article);
    flush();
    const result = [];
    for (const block of blocks) {
      let remaining = block;
      while (remaining.length > 190) {
        const head = remaining.slice(0, 190);
        const punctuation = [...head.matchAll(/[.!?][”’"']?\s+/g)].pop();
        let cut = punctuation && punctuation.index > 65 ? punctuation.index + punctuation[0].length : head.lastIndexOf(' ') + 1;
        if (cut < 1) cut = 190;
        result.push(remaining.slice(0, cut).trim());
        remaining = remaining.slice(cut).trim();
      }
      if (remaining) result.push(remaining);
    }
    return result;
  }
  function render(message) {
    play.textContent = state === 'playing' ? 'Ⅱ Pause' : state === 'paused' ? '▶ Resume listening' : '▶ Listen to this post';
    stop.disabled = state === 'idle';
    status.textContent = message;
  }
  function cancel() {
    generation++;
    current = null;
    synth.cancel();
  }
  function finish(message) {
    state = 'idle';
    current = null;
    render(message);
  }
  function speakNext(token) {
    if (token !== generation || state !== 'playing') return;
    if (index >= chunks.length) { finish('Finished listening.'); return; }
    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    const voice = voices.find(v => v.voiceURI === select.value);
    if (voice) utterance.voice = voice;
    utterance.lang = voice ? voice.lang : 'en-GB';
    utterance.rate = 0.92;
    utterance.pitch = 0.95;
    current = utterance;
    utterance.onend = () => {
      if (token !== generation || state !== 'playing') return;
      index++;
      current = null;
      speakNext(token);
    };
    utterance.onerror = event => {
      if (token !== generation) return;
      finish('Unable to play this voice. Try another voice or browser.');
    };
    synth.speak(utterance);
  }
  play.addEventListener('click', () => {
    if (state === 'playing') {
      state = 'paused';
      cancel();
      render('Paused.');
      return;
    }
    if (state === 'idle') {
      chunks = articleChunks();
      index = 0;
    }
    cancel();
    state = 'playing';
    render('Reading aloud.');
    speakNext(generation);
  });
  stop.addEventListener('click', () => {
    cancel();
    index = 0;
    finish('Stopped.');
  });
  window.addEventListener('pagehide', cancel);
})();
