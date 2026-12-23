/* =========================================================
   MOMMA EVA'S 90s RETRO INTERACTIVE ENGINE
   ========================================================= */

(function () {
  const ALL_PHOTOS = window.MOMMA_EVA_PHOTOS || [];

  // Featured curated shots of Momma
  const FEATURED_SHOTS = [
    { id: 76, caption: '"Posh Tuxedo Couch Potatoing" — Jun 17, 2026' },
    { id: 29, caption: '"Sunbeam Deck Turkey" — May 28, 2024' },
    { id: 14, caption: '"Majestic Rug Belly-Flop" — May 20, 2021' },
    { id: 86, caption: '"Official Porch Pumpkin Guardian" — Nov 23, 2026' },
    { id: 1,  caption: '"Throwback Belly Stretch" — Sep 25, 2020' },
    { id: 57, caption: '"Cozy Cat-Bed Royalty" — Nov 7, 2025' }
  ];

  let featuredIndex = 0;
  let currentYear = "ALL";
  let newestFirst = true;
  let filteredPhotos = [];
  let viewerIndex = 0;
  let slideshowTimer = null;

  // ===== RETRO 8-BIT WEB AUDIO SYNTH =====
  let audioCtx = null;
  let midiTimer = null;
  let midiPlaying = false;

  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playNote(freq, duration, type = "square", volume = 0.06, delay = 0) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  }

  function playMeowChime() {
    playNote(523.25, 0.09, "triangle", 0.08, 0);
    playNote(659.25, 0.09, "triangle", 0.08, 0.07);
    playNote(783.99, 0.16, "triangle", 0.09, 0.14);
  }

  // Cheerful 90s chiptune cat melody loop
  const MIDI_NOTES = [
    523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
    523.25, 587.33, 659.25, 783.99, 659.25, 0, 523.25, 0
  ];
  let midiStep = 0;

  function toggleMidi() {
    const btn = document.getElementById("btn-midi");
    const tray = document.getElementById("tray-sound");
    if (midiPlaying) {
      clearInterval(midiTimer);
      midiTimer = null;
      midiPlaying = false;
      btn.textContent = "♪ MIDI: OFF";
      tray.textContent = "🔇";
    } else {
      getAudioCtx();
      midiPlaying = true;
      btn.textContent = "♪ MIDI: ON";
      tray.textContent = "🔊";
      midiTimer = setInterval(() => {
        const freq = MIDI_NOTES[midiStep % MIDI_NOTES.length];
        if (freq > 0) playNote(freq, 0.18, "square", 0.035, 0);
        midiStep++;
      }, 220);
    }
  }

  // ===== THEME SWITCHER =====
  const THEMES = [
    { cls: "theme-space", label: "🎨 BG: Space" },
    { cls: "theme-win95", label: "🎨 BG: Win95 Teal" },
    { cls: "theme-geocities", label: "🎨 BG: GeoCities" }
  ];
  let themeIdx = 0;

  function cycleTheme() {
    document.body.classList.remove(THEMES[themeIdx].cls);
    themeIdx = (themeIdx + 1) % THEMES.length;
    document.body.classList.add(THEMES[themeIdx].cls);
    document.getElementById("btn-theme").textContent = THEMES[themeIdx].label;
  }

  // ===== SPARKLE CURSOR TRAIL =====
  let sparklesOn = true;
  let lastSparkleTime = 0;
  const SPARKLE_CHARS = ["★", "✦", "♥", "🐾", "✧", "⋆"];
  const SPARKLE_COLORS = ["#ffff00", "#00ffff", "#ff66ff", "#00ff66", "#ffffff"];
  const sparkleLayer = document.getElementById("sparkle-layer");

  document.addEventListener("mousemove", (e) => {
    if (!sparklesOn) return;
    const now = Date.now();
    if (now - lastSparkleTime < 55) return;
    lastSparkleTime = now;

    const el = document.createElement("span");
    el.className = "cursor-sparkle";
    el.textContent = SPARKLE_CHARS[Math.floor(Math.random() * SPARKLE_CHARS.length)];
    el.style.left = e.clientX + "px";
    el.style.top = e.clientY + "px";
    el.style.color = SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];
    sparkleLayer.appendChild(el);
    setTimeout(() => el.remove(), 850);
  });

  document.getElementById("btn-sparkles").addEventListener("click", (e) => {
    sparklesOn = !sparklesOn;
    e.currentTarget.textContent = sparklesOn ? "✨ Sparkles: ON" : "✨ Sparkles: OFF";
  });

  // ===== FEATURED PHOTO CYCLER =====
  function renderFeatured() {
    const item = FEATURED_SHOTS[featuredIndex];
    const photo = ALL_PHOTOS.find((p) => p.id === item.id) || ALL_PHOTOS[0];
    if (!photo) return;
    const img = document.getElementById("featured-img");
    img.src = photo.src;
    img.alt = "Momma — " + item.caption;
    document.getElementById("featured-caption").textContent = item.caption;
  }

  document.getElementById("btn-next-featured").addEventListener("click", () => {
    featuredIndex = (featuredIndex + 1) % FEATURED_SHOTS.length;
    renderFeatured();
  });

  document.getElementById("btn-open-featured").addEventListener("click", () => {
    const item = FEATURED_SHOTS[featuredIndex];
    const idx = filteredPhotos.findIndex((p) => p.id === item.id);
    if (idx !== -1) {
      openViewer(idx);
    } else {
      currentYear = "ALL";
      renderYearTabs();
      renderGallery();
      const allIdx = filteredPhotos.findIndex((p) => p.id === item.id);
      openViewer(allIdx !== -1 ? allIdx : 0);
    }
  });

  // ===== INTERACTIVE PETTING STATION =====
  const PET_STATUSES = [
    "Status: *PURRRRRRRRR* Momma approves!! ♥",
    "Status: Momma rolled over for belly rubs (it might be a trap)!!",
    "Status: Maximum turkey loafing achieved! 🦃",
    "Status: Momma gave you a posh slow blink! 😻",
    "Status: Tuxedo fur shining at 1000% brilliance!",
    "Status: Posh little shit demands 1 (one) crunchy treat!"
  ];
  const PET_BURSTS = ["♥ PURR! ♥", "★ MEOW! ★", "🐾 BOOP! 🐾", "🦃 TURKEY!", "😻 SO POSH!"];

  let petCount = parseInt(localStorage.getItem("momma_eva_pets") || "42", 10);
  const petCounterEl = document.getElementById("pet-counter");
  const petStatusEl = document.getElementById("pet-status");

  function updatePetDisplay() {
    petCounterEl.textContent = String(petCount).padStart(6, "0");
  }
  updatePetDisplay();

  function petMommaEva(originEvent) {
    petCount++;
    localStorage.setItem("momma_eva_pets", String(petCount));
    updatePetDisplay();
    petStatusEl.textContent = PET_STATUSES[petCount % PET_STATUSES.length];
    playMeowChime();

    // Spawn floating celebratory burst
    const burst = document.createElement("div");
    burst.className = "pet-float";
    burst.textContent = PET_BURSTS[Math.floor(Math.random() * PET_BURSTS.length)];
    burst.style.color = SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];
    const x = originEvent && originEvent.clientX ? originEvent.clientX : window.innerWidth / 2;
    const y = originEvent && originEvent.clientY ? originEvent.clientY : window.innerHeight / 2;
    burst.style.left = x + "px";
    burst.style.top = y + "px";
    document.body.appendChild(burst);
    setTimeout(() => burst.remove(), 1100);
  }

  document.getElementById("btn-pet-eva").addEventListener("click", petMommaEva);

  // ===== GALLERY & YEAR FILTERS =====
  function getYearCounts() {
    const map = {};
    for (const p of ALL_PHOTOS) {
      map[p.year] = (map[p.year] || 0) + 1;
    }
    return Object.entries(map).sort((a, b) => Number(b[0]) - Number(a[0]));
  }

  function renderYearTabs() {
    const container = document.getElementById("year-tabs");
    container.innerHTML = "";
    const entries = [["ALL", ALL_PHOTOS.length], ...getYearCounts()];
    for (const [yr, count] of entries) {
      const btn = document.createElement("button");
      btn.className = "win95-btn small" + (String(currentYear) === String(yr) ? " active" : "");
      btn.textContent = `${yr} (${count})`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(currentYear) === String(yr));
      btn.addEventListener("click", () => {
        currentYear = yr;
        renderYearTabs();
        renderGallery();
      });
      container.appendChild(btn);
    }
  }

  function renderGallery() {
    filteredPhotos = ALL_PHOTOS.filter((p) =>
      currentYear === "ALL" ? true : String(p.year) === String(currentYear)
    );
    if (newestFirst) {
      filteredPhotos = [...filteredPhotos].reverse();
    }

    const grid = document.getElementById("photo-grid");
    grid.innerHTML = "";

    const frag = document.createDocumentFragment();
    filteredPhotos.forEach((photo, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "photo-card";
      card.setAttribute("aria-label", `View Momma photo ${photo.id} from ${photo.date}`);

      const wrap = document.createElement("div");
      wrap.className = "photo-thumb-wrap";

      const img = document.createElement("img");
      img.src = photo.thumb;
      img.alt = `Momma — ${photo.date}`;
      img.loading = "lazy";
      wrap.appendChild(img);

      const meta = document.createElement("div");
      meta.className = "photo-meta";
      const fileSpan = document.createElement("span");
      fileSpan.className = "photo-file";
      fileSpan.textContent = `MOMMA_${String(photo.id).padStart(3, "0")}.JPG`;
      const dateSpan = document.createElement("span");
      dateSpan.className = "photo-date";
      dateSpan.textContent = photo.date;

      meta.appendChild(fileSpan);
      meta.appendChild(dateSpan);

      card.appendChild(wrap);
      card.appendChild(meta);
      card.addEventListener("click", () => openViewer(idx));
      frag.appendChild(card);
    });

    grid.appendChild(frag);
    document.getElementById("gallery-count").textContent =
      `Showing ${filteredPhotos.length} of ${ALL_PHOTOS.length} JPGs`;
    document.getElementById("gallery-status-left").textContent =
      `${filteredPhotos.length} object(s)`;
  }

  document.getElementById("btn-sort-order").addEventListener("click", (e) => {
    newestFirst = !newestFirst;
    e.currentTarget.textContent = newestFirst ? "⬇️ Newest First" : "⬆️ Oldest First";
    renderGallery();
  });

  function openRandomEva() {
    if (!filteredPhotos.length) return;
    const randIdx = Math.floor(Math.random() * filteredPhotos.length);
    openViewer(randIdx);
  }

  document.getElementById("btn-random-eva").addEventListener("click", openRandomEva);

  // ===== WINDOWS 95 PHOTO VIEWER MODAL =====
  const viewerModal = document.getElementById("viewer-modal");
  const viewerImg = document.getElementById("viewer-img");
  const viewerTitle = document.getElementById("viewer-title");
  const viewerDate = document.getElementById("viewer-date");
  const viewerFilename = document.getElementById("viewer-filename");
  const viewerCounter = document.getElementById("viewer-counter");
  const viewerDownload = document.getElementById("viewer-download");
  const viewerSlideshowBtn = document.getElementById("viewer-slideshow");

  function updateViewer() {
    const photo = filteredPhotos[viewerIndex];
    if (!photo) return;
    const fname = `MOMMA_${String(photo.id).padStart(3, "0")}.JPG`;
    viewerImg.src = photo.src;
    viewerImg.alt = `Momma on ${photo.date}`;
    viewerTitle.textContent = `MOMMA_VIEWER.EXE — ${fname}`;
    viewerDate.textContent = `Date: ${photo.date}`;
    viewerFilename.textContent = fname;
    viewerCounter.textContent = `${viewerIndex + 1} / ${filteredPhotos.length}`;
    viewerDownload.href = photo.src;
    viewerDownload.download = fname;
  }

  function openViewer(idx) {
    viewerIndex = idx;
    updateViewer();
    viewerModal.classList.remove("hidden");
  }

  function closeViewer() {
    stopSlideshow();
    viewerModal.classList.add("hidden");
  }

  function stepViewer(delta) {
    if (!filteredPhotos.length) return;
    viewerIndex = (viewerIndex + delta + filteredPhotos.length) % filteredPhotos.length;
    updateViewer();
  }

  function stopSlideshow() {
    if (slideshowTimer) {
      clearInterval(slideshowTimer);
      slideshowTimer = null;
    }
    viewerSlideshowBtn.textContent = "▶️ Auto-Play";
  }

  function toggleSlideshow() {
    if (slideshowTimer) {
      stopSlideshow();
    } else {
      viewerSlideshowBtn.textContent = "⏸️ Pause";
      slideshowTimer = setInterval(() => stepViewer(1), 2400);
    }
  }

  document.getElementById("viewer-close").addEventListener("click", closeViewer);
  document.getElementById("viewer-prev").addEventListener("click", () => stepViewer(-1));
  document.getElementById("viewer-next").addEventListener("click", () => stepViewer(1));
  viewerSlideshowBtn.addEventListener("click", toggleSlideshow);

  document.getElementById("btn-slideshow").addEventListener("click", () => {
    openViewer(0);
    if (!slideshowTimer) toggleSlideshow();
  });

  viewerModal.addEventListener("click", (e) => {
    if (e.target === viewerModal) closeViewer();
  });

  document.addEventListener("keydown", (e) => {
    if (!viewerModal.classList.contains("hidden")) {
      if (e.key === "Escape") closeViewer();
      if (e.key === "ArrowLeft") stepViewer(-1);
      if (e.key === "ArrowRight") stepViewer(1);
    }
    if (!alertModal.classList.contains("hidden") && e.key === "Escape") {
      alertModal.classList.add("hidden");
    }
  });

  // ===== 90s GUESTBOOK =====
  const DEFAULT_ENTRIES = [
    {
      name: "~*CatLover99*~",
      mood: "😻",
      date: "Dec 22, 1998",
      message: "OMG!! Momma is the POSHEST little tuxedo on the entire World Wide Web!! A+++ homepage, signing from AOL 4.0!"
    },
    {
      name: "xX_TunaKing_Xx",
      mood: "🦃",
      date: "Nov 14, 1998",
      message: "10/10 turkey loaf form!! Those white mittens are totally radical. Added your page to my Netscape bookmarks!"
    },
    {
      name: "PumpkinPatchKitty",
      mood: "🎃",
      date: "Oct 31, 1998",
      message: "Best porch pumpkin guardian everz!! Give Momma extra chin scratches for me!!"
    }
  ];

  function loadGuestbook() {
    try {
      const saved = JSON.parse(localStorage.getItem("momma_eva_guestbook") || "[]");
      return [...saved, ...DEFAULT_ENTRIES];
    } catch {
      return DEFAULT_ENTRIES;
    }
  }

  function renderGuestbook() {
    const list = document.getElementById("guestbook-entries");
    list.innerHTML = "";
    const entries = loadGuestbook();
    for (const entry of entries) {
      const div = document.createElement("div");
      div.className = "gb-entry";

      const head = document.createElement("div");
      head.className = "gb-entry-head";

      const author = document.createElement("span");
      author.className = "gb-author";
      author.textContent = `${entry.mood} ${entry.name}`;

      const date = document.createElement("span");
      date.className = "gb-date";
      date.textContent = entry.date;

      head.appendChild(author);
      head.appendChild(date);

      const msg = document.createElement("div");
      msg.className = "gb-msg";
      msg.textContent = entry.message;

      div.appendChild(head);
      div.appendChild(msg);
      list.appendChild(div);
    }
  }

  document.getElementById("guestbook-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("gb-name");
    const moodInput = document.getElementById("gb-mood");
    const msgInput = document.getElementById("gb-message");
    const name = nameInput.value.trim();
    const message = msgInput.value.trim();
    if (!name || !message) return;

    const now = new Date();
    const dateStr = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem("momma_eva_guestbook") || "[]");
    } catch {
      saved = [];
    }
    saved.unshift({ name, mood: moodInput.value, date: dateStr, message });
    localStorage.setItem("momma_eva_guestbook", JSON.stringify(saved.slice(0, 30)));

    nameInput.value = "";
    msgInput.value = "";
    playMeowChime();
    renderGuestbook();
  });

  // ===== HIT COUNTER =====
  function initHitCounter() {
    let hits = parseInt(localStorage.getItem("momma_eva_hits") || "1997", 10) + 1;
    localStorage.setItem("momma_eva_hits", String(hits));
    const digits = String(hits).padStart(6, "0").split("");
    const el = document.getElementById("hit-counter");
    el.innerHTML = digits.map((d) => `<span>${d}</span>`).join("");
  }

  // ===== FUNNY WIN95 SYSTEM ALERT =====
  const alertModal = document.getElementById("alert-modal");
  const alertMsg = document.getElementById("alert-msg");
  const ALERTS = [
    "<strong>ERROR 0x0000CUTE:</strong> Momma's posh turkey levels have exceeded the maximum allowed on the World Wide Web! Proceed with extreme awe?",
    "<strong>SYSTEM NOTICE:</strong> Your 56k modem is purring! Momma has been detected napping poshly in a sunbeam.",
    "<strong>WEBRING ALERT:</strong> Why leave Momma's page when she is already the #1 tuxedo cat in cyberspace?!"
  ];
  let alertIdx = 0;

  function showAlert(customHtml) {
    alertMsg.innerHTML = customHtml || ALERTS[alertIdx % ALERTS.length];
    alertIdx++;
    alertModal.classList.remove("hidden");
  }

  document.getElementById("btn-alert").addEventListener("click", () => showAlert());
  document.getElementById("alert-close-x").addEventListener("click", () => alertModal.classList.add("hidden"));
  document.getElementById("alert-ok").addEventListener("click", () => alertModal.classList.add("hidden"));
  document.getElementById("alert-pet").addEventListener("click", (e) => {
    alertModal.classList.add("hidden");
    petMommaEva(e);
  });
  alertModal.addEventListener("click", (e) => {
    if (e.target === alertModal) alertModal.classList.add("hidden");
  });

  // WebRing buttons
  document.querySelectorAll(".webring-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dir = btn.dataset.dir;
      if (dir === "random") {
        openRandomEva();
      } else {
        showAlert("<strong>TUXEDO WEBRING:</strong> Nice try! All roads on the Information Superhighway lead right back to <strong>Momma</strong>! 😻");
      }
    });
  });

  // ===== WINDOWS 95 START MENU & TRAY CLOCK =====
  const startBtn = document.getElementById("btn-start");
  const startMenu = document.getElementById("start-menu");

  startBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    startMenu.classList.toggle("hidden");
    startBtn.classList.toggle("active");
  });

  document.addEventListener("click", () => {
    startMenu.classList.add("hidden");
    startBtn.classList.remove("active");
  });

  document.getElementById("btn-theme").addEventListener("click", cycleTheme);
  document.getElementById("btn-midi").addEventListener("click", toggleMidi);
  document.getElementById("sm-random").addEventListener("click", openRandomEva);
  document.getElementById("sm-theme").addEventListener("click", cycleTheme);
  document.getElementById("sm-midi").addEventListener("click", toggleMidi);
  document.getElementById("sm-alert").addEventListener("click", () => showAlert());

  function updateClock() {
    const now = new Date();
    document.getElementById("tray-clock").textContent = now.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit"
    });
  }
  updateClock();
  setInterval(updateClock, 15000);

  // ===== 8-BIT NES CHIPTUNE SYNTH HELPERS =====
  let noiseBuffer = null;
  function getNoiseBuffer(ctx) {
    if (noiseBuffer) return noiseBuffer;
    const len = ctx.sampleRate * 0.25;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffer = buf;
    return buf;
  }

  function playKick(ctx, atTime) {
    const now = atTime ?? ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.11);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
    return osc;
  }

  function playSnare(ctx, atTime) {
    const now = atTime ?? ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 1100;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.14);
    return src;
  }

  function playGhostSnare(ctx, atTime) {
    const now = atTime ?? ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 1600;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.042, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.07);
    return src;
  }

  function playHat(ctx, atTime) {
    const now = atTime ?? ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 6500;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.042);
    return src;
  }

  function playOpenHat(ctx, atTime) {
    const now = atTime ?? ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 5200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.145);
    return src;
  }

  function playCrash(ctx, atTime) {
    const now = atTime ?? ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 3800;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.46);
    return src;
  }

  // Note name -> Hz lookup
  const NOTE_HZ = {
    D2: 73.42, E2: 82.41, F2: 87.31, Fs2: 92.50, G2: 98.00, Gs2: 103.83, A2: 110.00, Bb2: 116.54, B2: 123.47,
    C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Gs3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880.00
  };

  // ===== 90s WINAMP LYRIC MIXTAPE =====
  const CHIPTUNES = window.MOMMA_CHIPTUNES || {};
  const MIXTAPE_TRACKS = [
    {
      num: "01",
      title: "Mommatage",
      parody: 'Beastie Boys — "Sabotage"',
      midiKey: "01_sabotage",
      leadWave: "sawtooth",
      bassWave: "triangle",
      lead: [
        "Fs4", 0, "Fs4", 0, "A4", "B4", "Fs4", 0,
        "E4", 0, "Fs4", 0, "Cs5", "B4", "A4", 0,
        "Fs4", "Fs4", "Fs4", 0, "A4", "B4", "Cs5", 0,
        "B4", "A4", "Fs4", 0, "E4", "Fs4", 0, 0
      ],
      bass: [
        "Fs2", "Fs2", "Fs2", "Fs2", "A2", "B2", "Fs2", "Fs2",
        "Fs2", "Fs2", "Fs2", "Fs2", "Cs3", "B2", "A2", "E2",
        "Fs2", "Fs2", "Fs2", "Fs2", "A2", "B2", "Fs2", "Fs2",
        "B2", "A2", "Fs2", "Fs2", "E2", "Fs2", "Fs2", "E2"
      ],
      drums: [
        "K", "H", "S", "H", "K", "K", "S", "H",
        "K", "H", "S", "H", "K", "H", "S", "S",
        "K", "H", "S", "H", "K", "K", "S", "H",
        "K", "S", "K", "S", "K", "H", "S", "S"
      ],
      lyrics: `I can't stand it, momma you planned it
I'm gonna set it straight, this Crunchygate
I can't feeding you when you're near
'Cause your foodie bowl ain't so crystal clear
So while you sit back and meow why
I got Dori slinking by your side
Oh my God, it's a purr-age
I'm tellin' y'all, it's a Mommatage

So, so, so, so listen up 'cause Dori’s now meppin’
Momma will shut it down with her murder mitten
Then poof, they're out and they're gone
Then they meow, at 3am on and on
'Cause when you see two starved kitties
You can bet, they already had snackies
You're scheming on a thing that's a purrage
I'm trying to tell you now, it's mommatage!`
    },
    {
      num: "02",
      title: "Momma Eva Dance",
      parody: 'Digital Underground — "The Humpty Dance"',
      midiKey: "02_humpty",
      leadWave: "square",
      bassWave: "triangle",
      lead: [
        "A4", 0, "C5", 0, "D5", 0, "E5", 0, "D5", "C5", "A4", 0, "G4", 0, "A4", 0,
        "A4", 0, "C5", 0, "D5", 0, "C5", 0, "A4", 0, "G4", 0, "A4", 0, 0, 0,
        "E5", 0, "E5", "D5", "C5", 0, "A4", 0, "C5", "D5", "E5", 0, "D5", 0, "C5", 0,
        "A4", "C5", "D5", 0, "C5", 0, "A4", 0, "G4", 0, "A4", 0, 0, 0, 0, 0
      ],
      bass: [
        "A2", 0, 0, "A2", 0, 0, "C3", 0, "D3", 0, "E3", 0, "G3", 0, "E3", 0,
        "A2", 0, 0, "A2", 0, "G2", "A2", 0, "C3", 0, "D3", 0, "C3", 0, "G2", 0,
        "A2", 0, 0, "A2", 0, 0, "C3", 0, "D3", 0, "E3", 0, "G3", 0, "E3", 0,
        "A2", 0, 0, "A2", 0, "G2", "A2", 0, "E3", 0, "D3", 0, "C3", 0, "G2", 0
      ],
      drums: [
        "K", 0, "H", 0, "S", 0, "H", "K", 0, "K", "H", 0, "S", 0, "H", 0,
        "K", 0, "H", 0, "S", 0, "H", "K", 0, 0, "K", 0, "S", 0, "H", "H",
        "K", 0, "H", 0, "S", 0, "H", "K", 0, "K", "H", 0, "S", 0, "H", 0,
        "K", 0, "H", 0, "S", 0, "H", "K", 0, "K", "H", 0, "S", "H", "S", 0
      ],
      lyrics: `All right!
Stop Dori meepin'
My headies now boilin’
Lounge on the porch like I’m used to.
I look cutie,
but yo I'm makin' snackies, see
so yo bowl, I hope you're ready for me.
Now stretch around
I'm the Momma in Lothian
and my snax laid down by mom and dad.
I blast sneeze snots all over ya shelf
so just let me introduce myself
My name is Momma, pronounced with a Eva.
Yo snackies, oh how I like to eat thee.
And all the kitties in Lothian—I’m the cutest tuxie.
I'm curl’n like a ball, y'all,
and just like Humpty Dumpty
you're gonna fall when you see my soft belly.
I like to meow,
I like my snax chunky,
I wear a tie. I like my pets softly.
I'm super cute, straight crunchy snack
but sometimes I get ridiculous
I'll eat up all your turkey and cheesey bits
hey yo trash panda, wanna see my muder mitts?
Yeah, I called ya trash.
Look at me, I'm posh
It never stopped me from eatin' snackies
I'm a tuxie
I like the snax from a spoon
I once poofed into a Burger King bathroom
I'm sassy.
Allow me to amaze thee.
They say I'm a cutie but it just don't faze me.
I'm still zoomin’ not wearing' pants
and I even got my own dance

[Chorus:]
The Sassy Dance is your chance to do the sass
Do the Sassy sass, come on and do the Sassy Sass
Do the Sassy sass, just watch me do the Sassy Sass
Do ya know what I'm doin', doin' the Sassy Sass
Do the Sassy Sass, do the Sassy sass`
    },
    {
      num: "03",
      title: "Stairway to Crunchies",
      parody: 'Led Zeppelin — "Stairway to Heaven"',
      midiKey: "03_stairway",
      leadWave: "triangle",
      bassWave: "triangle",
      lead: [
        "A3", "C4", "E4", "A4", "B4", "E4", "C4", "B4",
        "C5", "E4", "C4", "C5", "Fs4", "D4", "A3", "Fs4",
        "E4", "C4", "A3", "C4", "E4", "C4", "A3", 0,
        "G3", "B3", "D4", "A3", "C4", "E4", "A4", 0
      ],
      bass: [
        "A2", 0, 0, 0, "Gs2", 0, 0, 0,
        "G2", 0, 0, 0, "Fs2", 0, 0, 0,
        "F2", 0, 0, 0, "F2", 0, 0, 0,
        "G2", 0, 0, "A2", 0, 0, 0, 0
      ],
      drums: [
        0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0
      ],
      lyrics: `There’s a kitty who thinks all the Snax are for her
And she’s pew-pewing for more crunchies

When she chomps she know, if the snax bag is closed
With a meow she can get what she came for

Ooh, ooh, and she's pew-pewing mom to make it rain

There’s a baby plate of food, but she wants to be sure
‘Cause you know sometimes it isn’t filet mignon

On the counter in the kitchen, there’s a posh little shit
Sometimes it’s fun to godzilla things to the floor

Ooh, it makes Momma meow meow
Oo, it makes Dori meep meep

There’s a feeling when she gets when she eats snax
And she’s crying when snax are all gone

In her thoughts, she sees rings of fishy snax dancing
And the voices of the crunchies saying eat me kitty

Ooh, it makes Momma meow meow
Oo, it makes Dori meep meep`
    },
    {
      num: "04",
      title: "Momma",
      parody: 'Danzig — "Mother"',
      midiKey: "04_mother",
      leadWave: "square",
      bassWave: "triangle",
      lead: [
        "Fs4", "D4", 0, 0, 0, 0, 0, 0,
        "B4", "A4", "Fs4", "E4", "D4", "E4", "Fs4", 0,
        "Fs4", "D4", 0, 0, 0, 0, 0, 0,
        "B4", "A4", "Fs4", "E4", "D4", "B3", 0, 0
      ],
      bass: [
        "B2", 0, "B2", "B2", "G2", 0, "A2", 0,
        "B2", 0, "B2", "B2", "G2", 0, "A2", 0,
        "B2", 0, "B2", "B2", "G2", 0, "A2", 0,
        "B2", 0, "B2", "B2", "G2", "A2", "B2", 0
      ],
      drums: [
        "K", "H", "S", "H", "K", "H", "S", "H",
        "K", "H", "S", "H", "K", "K", "S", "H",
        "K", "H", "S", "H", "K", "H", "S", "H",
        "K", "H", "S", "H", "K", "S", "K", "S"
      ],
      lyrics: `Momma
Tell your babies not to eat my Snax
Tell your babies not to stare at my butthole
What it means
What it says
Momma

Momma
Can you make cruchies rain?
Can you make Oli drool on my food?
Oh Momma

Daddy
Gonna give you your flower crunchy
Gonna give you some pate
Oh daddy

Not about to see your butthole
But if you wanna find hell with me
I can show you what it's like
'Til you're staring
Not about to see your butthole
And if you wanna find hell with me
I can show you what it's
Momma`
    },
    {
      num: "05",
      title: "Enter Mommaland",
      parody: 'Metallica — "Enter Sandman"',
      midiKey: "05_sandman",
      leadWave: "square",
      bassWave: "triangle",
      lead: [
        "E3", 0, "E4", "G4", "Bb3", "A3", 0, "E3",
        "E3", 0, "E4", "G4", "Bb3", "A3", 0, 0,
        "Fs4", "G4", "E4", 0, "Fs4", "G4", "E4", 0,
        "Fs4", "G4", "B4", "A4", "G4", "Fs4", "E4", 0
      ],
      bass: [
        "E2", 0, "E2", "G2", "Bb2", "A2", "E2", "E2",
        "E2", 0, "E2", "G2", "Bb2", "A2", "E2", 0,
        "Fs2", "G2", "E2", "E2", "Fs2", "G2", "E2", "E2",
        "Fs2", "G2", "B2", "A2", "G2", "Fs2", "E2", "E2"
      ],
      drums: [
        "K", "H", "S", "H", "K", "H", "S", "H",
        "K", "H", "S", "H", "K", "K", "S", "H",
        "K", "H", "S", "H", "K", "H", "S", "H",
        "K", "H", "S", "H", "K", "K", "S", "S"
      ],
      lyrics: `Say your prayers, little meow
Don't forget, my momma
To include everyone
I tuck you in, wiggle-in
Keep your feeties pinned
So mom won’t float away
Sleep with one paw nudgie
Kneads those biscuits on me
Spicy bite
Saucy sprite
Take my paw
We're off to meowy-meow land

Something's wrong, bowl is bright
Where’s dinner tonight?
My mom is Snow White
Dreams of treats, dreams of crunchies
Dreams of always full bellies,
And of midnight snacks, yeah
Sleep with one paw nudgie
Kneads those biscuits on me
Spicy bite
Saucy sprite
Take my paw
We're off to meowy-meow land`
    },
    {
      num: "06",
      title: "Momma Eva Gonna Knock You Out",
      parody: 'LL Cool J — "Mama Said Knock You Out"',
      midiKey: "06_knockout",
      leadWave: "square",
      bassWave: "triangle",
      lead: [
        "E4", 0, "E4", "G4", "A4", 0, "G4", 0, "E4", 0, 0, 0, "B4", 0, 0, 0,
        "A4", 0, "G4", "E4", "D4", 0, "E4", 0, "E4", 0, 0, 0, "B4", 0, 0, 0
      ],
      bass: [
        "E2", 0, 0, "E2", 0, 0, "G2", 0, "A2", 0, "B2", 0, "A2", 0, "G2", 0,
        "E2", 0, 0, "E2", 0, "D2", "E2", 0, "G2", 0, "A2", 0, "G2", 0, "E2", 0
      ],
      drums: [
        "K", 0, "H", 0, "S", 0, "H", "K", "K", 0, "H", 0, "S", 0, "H", 0,
        "K", 0, "H", 0, "S", 0, "H", "K", 0, "K", "H", 0, "S", 0, "S", 0
      ],
      lyrics: `Don't call it a comeback, I been meowing for years
I'm pawin' my peers, puttin' saucers in fear
Makin' crunchies rain down like a monsoon
Listen to the sass go boom
Explosions, super zoomin'
Over the competition, I'm meowin'
Wrecking pork chop, when it drop
The sass that'll make you call the cops
Don't you dare tickle
You better zoom, space pickle
Murder mittens sliced and diced
Space pickle payin' the price

I'm gonna knock you out (Huuh)
Mama said knock you out (Huuh)
I'm gonna knock you out (Huuh)
Mama said knock you out (Huuh)
I'm gonna knock you out (Huuh)
Mama said knock you out (Huuh)
I'm gonna knock you out (Huuh)
Mama said knock you out (Huuh)`
    },
    {
      num: "07",
      title: "Me-ow Summer",
      parody: 'Deftones — "My Own Summer"',
      midiKey: "07_summer",
      leadWave: "sawtooth",
      bassWave: "triangle",
      lyrics: `Hey you, big snax
Tell me when I’m drooling
(Meow)

[Verse 2]
Hey you, big box
Guide me where to chew
'Cause I'm through when my teefs
Hits the box and it's snack time
(Crunchies)

[Chorus]
(Snax) drool it, drool it, drool it
(Mama) Chase it, Chase it, Chase it
(The box) Shred it, shred it, shred it
(Pieces) Pfffttt it aside

[Post-Chorus]
I think Mama is moving her tongue
There's no way that fits in her little mouth
I love rubs on my own belly

[Verse 3]
The beans are a tool
A footy, a cute one
See, I try and eat up
Mama’s snax, but I’m pew-pewed
(Cloud)

[Chorus]
(Snax) drool it, drool it, drool it
(Mama) Chase it, Chase it, Chase it
(The box) Shred it, shred it, shred it
(Pieces) Pfffttt it aside
(Snax) drool it, drool it, drool it
(Mama) Chase it, Chase it, Chase it
(The box) Shred it, shred it, shred it
(Pieces) Pfffttt it aside

[Post-Chorus]
I think Mama is moving her tongue
There's no way that fits in her little mouth
I love rubs on my own belly

[Outro]
(Snax) drool it, drool it, drool it
(Mama) Chase it, Chase it, Chase it
(The box) Shred it, shred it, shred it
(Pieces) Pfffttt it aside`
    },
    {
      num: "08",
      title: "Meowtown Philly",
      parody: 'Boyz II Men — "Motownphilly"',
      midiKey: "08_motownphilly",
      leadWave: "square",
      bassWave: "triangle",
      lyrics: `Posh little shits, Posh little shits
Posh little shits, Posh little shits

Meowtonphilly’s back again
Doin’ a little biscuit makin’
Posh little shits going off
Super swoft, warm belly

It’s a slinky chicken now
Spaceship chewin’
Posh little shits, Mama, Dori
The tuxedo kitties

Never skipped a meal, Mama
While waiting on snax thirty
Jet black beans, plenty of naps
And all the flower cookies I can eat

Back outside Mama dreamed about it everyday
Dori has her Mama,
Or Mama hisses away
Then Mama started being a wild kitty
The grass still feels icky
So they take turns under the mower,
Poshin’ it up just for you.

So we started a group and here we are
Pewpew’n' it just for you

Posh little shits, Posh little shits
Posh little shits, Posh little shits

Meowtonphilly’s back again
Doin’ a little biscuit makin’
Posh little shits going off
Super swoft, warm belly`
    },
    {
      num: "09",
      title: "Pewpewed Love",
      parody: 'Soft Cell — "Tainted Love"',
      midiKey: "09_tainted",
      leadWave: "square",
      bassWave: "triangle",
      lyrics: `[Verse 1]
Sometimes I feel I've got to
zoom away I've got to
scoot away
From the pets you give onto my chinny
The belly I bare
Seems to go nowhere
And I've lost my seat
For I meow and zoom, I can't sleep at night

[Chorus]
Once I meow to you (I meow)
Now, I'll pew pew you
This muted meow I've given
I give you all a kitty could give you
Take my meows and some pew-pews too
Oh, muted meow
Muted meow

[Bridge]
Don't stop petting, please
I cannot stand the way you tease
I love you, you want my belly so
Now, I'm gonna claw then go

[Chorus]
Pewpewed love, oh, Pewpewed love, oh
Pewpewed love, oh, Pewpewed love, oh

[Outro]
Pet me, baby, muted meow
Pet me, baby, muted meow
Muted meow, oh
Muted meow, oh
Muted meow`
    }
  ];

  let currentTrackIdx = 0;
  let mixtapeTimer = null;
  let mixtapeStep = 0;
  let activeMidiNodes = [];

  function midiToHz(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function updatePlayButtonState() {
    const cur = MIXTAPE_TRACKS[currentTrackIdx];
    const playBtn = document.getElementById("wa-play");
    const hasAudio = Boolean(cur.midiKey && CHIPTUNES[cur.midiKey]);
    playBtn.disabled = !hasAudio;
    if (!hasAudio) {
      playBtn.textContent = "🔇 No 8-Bit Loop Yet";
    } else if (mixtapeTimer) {
      playBtn.textContent = "⏹ Stop";
    } else {
      playBtn.textContent = "▶ Play 8-Bit Loop";
    }
  }

  function stopMixtapeLoop() {
    if (mixtapeTimer) {
      clearInterval(mixtapeTimer);
      clearTimeout(mixtapeTimer);
      mixtapeTimer = null;
    }
    for (const node of activeMidiNodes) {
      try { node.stop(); } catch {}
    }
    activeMidiNodes = [];
    document.getElementById("winamp-eq").classList.remove("playing");
    updatePlayButtonState();
    if (!midiPlaying) document.getElementById("tray-sound").textContent = "🔇";
  }

  function scheduleMidiPass(ctx, track, clip) {
    const notes = clip.notes || [];
    const drums = clip.drums || [];
    const dur = clip.duration;
    let loopStart = ctx.currentTime + 0.05;
    let noteCursor = 0;
    let drumCursor = 0;
    const LOOKAHEAD = 0.6;
    activeMidiNodes = [];

    const pump = () => {
      if (!mixtapeTimer) return;
      const now = ctx.currentTime;
      const horizon = now + LOOKAHEAD;

      // Wrap around to next loop cleanly when we reach the end
      while (loopStart + dur <= horizon) {
        // Flush any remaining events in current pass
        while (noteCursor < notes.length) {
          scheduleSingleNote(ctx, track, notes[noteCursor++], loopStart);
        }
        while (drumCursor < drums.length) {
          scheduleSingleDrum(ctx, drums[drumCursor++], loopStart);
        }
        loopStart += dur;
        noteCursor = 0;
        drumCursor = 0;
      }

      while (noteCursor < notes.length && loopStart + notes[noteCursor][0] <= horizon) {
        scheduleSingleNote(ctx, track, notes[noteCursor++], loopStart);
      }
      while (drumCursor < drums.length && loopStart + drums[drumCursor][0] <= horizon) {
        scheduleSingleDrum(ctx, drums[drumCursor++], loopStart);
      }
    };

    mixtapeTimer = setInterval(pump, 150);
    pump();
  }

  function scheduleSingleNote(ctx, track, note, baseTime) {
    const [offset, dur, pitch, vel, bendTo] = note;
    const t = baseTime + offset;
    if (t < ctx.currentTime - 0.05) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const isBass = pitch < 58;
    osc.type = isBass ? (track.bassWave || "triangle") : (track.leadWave || "square");
    osc.frequency.setValueAtTime(midiToHz(pitch), t);
    const playDur = Math.max(0.05, Math.min(dur, 2.0));
    if (bendTo) {
      osc.frequency.linearRampToValueAtTime(midiToHz(bendTo), t + playDur * 0.85);
    }

    const peak = Math.min(0.14, (isBass ? 0.14 : 0.065) * (0.5 + vel));
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + playDur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + playDur + 0.02);
    osc.onended = () => {
      const idx = activeMidiNodes.indexOf(osc);
      if (idx !== -1) activeMidiNodes.splice(idx, 1);
    };
    activeMidiNodes.push(osc);
  }

  function scheduleSingleDrum(ctx, drum, baseTime) {
    const [offset, hit] = drum;
    const t = baseTime + offset;
    if (t < ctx.currentTime - 0.05) return;
    let node = null;
    if (hit === "K") node = playKick(ctx, t);
    else if (hit === "S") node = playSnare(ctx, t);
    else if (hit === "G") node = playGhostSnare(ctx, t);
    else if (hit === "H") node = playHat(ctx, t);
    else if (hit === "O") node = playOpenHat(ctx, t);
    else if (hit === "C") node = playCrash(ctx, t);
    if (node) {
      node.onended = () => {
        const idx = activeMidiNodes.indexOf(node);
        if (idx !== -1) activeMidiNodes.splice(idx, 1);
      };
      activeMidiNodes.push(node);
    }
  }

  function startMixtapeLoop() {
    stopMixtapeLoop();
    if (midiPlaying) toggleMidi();
    const ctx = getAudioCtx();
    if (!ctx) return;
    const track = MIXTAPE_TRACKS[currentTrackIdx];
    if (!track.midiKey || !CHIPTUNES[track.midiKey]) {
      updatePlayButtonState();
      return;
    }
    document.getElementById("winamp-eq").classList.add("playing");
    document.getElementById("wa-play").textContent = "⏹ Stop";
    document.getElementById("tray-sound").textContent = "🔊";
    scheduleMidiPass(ctx, track, CHIPTUNES[track.midiKey]);
  }

  function renderMixtape() {
    const playlistEl = document.getElementById("mixtape-playlist");
    playlistEl.innerHTML = "";
    MIXTAPE_TRACKS.forEach((t, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "track-btn" + (idx === currentTrackIdx ? " active" : "");
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", idx === currentTrackIdx);
      btn.innerHTML = `<span>${t.num}. ${t.title}</span><small>${t.parody}</small>`;
      btn.addEventListener("click", () => {
        const wasPlaying = Boolean(mixtapeTimer);
        currentTrackIdx = idx;
        renderMixtape();
        if (wasPlaying) startMixtapeLoop();
      });
      playlistEl.appendChild(btn);
    });

    const cur = MIXTAPE_TRACKS[currentTrackIdx];
    document.getElementById("wa-title").textContent = `${cur.num}. ${cur.title}`;
    document.getElementById("wa-sub").textContent = `Parody of ${cur.parody}`;
    document.getElementById("lyrics-heading").textContent = `${cur.num}. ${cur.title}`;
    document.getElementById("lyrics-parody").textContent = `Parody of ${cur.parody}`;
    document.getElementById("lyrics-sheet").textContent = cur.lyrics;
    document.getElementById("mixtape-status").textContent = `Track ${currentTrackIdx + 1} of ${MIXTAPE_TRACKS.length} — ${cur.title}`;
    updatePlayButtonState();
  }

  document.getElementById("wa-play").addEventListener("click", () => {
    if (mixtapeTimer) stopMixtapeLoop();
    else startMixtapeLoop();
  });

  document.getElementById("wa-prev").addEventListener("click", () => {
    const wasPlaying = Boolean(mixtapeTimer);
    currentTrackIdx = (currentTrackIdx - 1 + MIXTAPE_TRACKS.length) % MIXTAPE_TRACKS.length;
    renderMixtape();
    if (wasPlaying) startMixtapeLoop();
  });

  document.getElementById("wa-next").addEventListener("click", () => {
    const wasPlaying = Boolean(mixtapeTimer);
    currentTrackIdx = (currentTrackIdx + 1) % MIXTAPE_TRACKS.length;
    renderMixtape();
    if (wasPlaying) startMixtapeLoop();
  });

  document.getElementById("btn-copy-lyrics").addEventListener("click", async (e) => {
    const cur = MIXTAPE_TRACKS[currentTrackIdx];
    const btn = e.currentTarget;
    try {
      await navigator.clipboard.writeText(`${cur.title} (Parody of ${cur.parody})\n\n${cur.lyrics}`);
      btn.textContent = "✅ Copied!";
      setTimeout(() => (btn.textContent = "📋 Copy Lyrics"), 1500);
    } catch {
      btn.textContent = "📋 Select & Copy";
      setTimeout(() => (btn.textContent = "📋 Copy Lyrics"), 1500);
    }
  });

  // ===== INIT =====
  renderFeatured();
  renderMixtape();
  renderYearTabs();
  renderGallery();
  renderGuestbook();
  initHitCounter();
})();
