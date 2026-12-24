/* ============================================================
   LORD OF THE MYSTERIES — TACTILE SWIPE GAME ENGINE
   1. Swipeable 3D Tarot Fate Deck (all 22 Pathways)
   2. Interactive Hermetic Rune-Tracing Ritual Canvas
   3. Beyonder Duel / Madness vs. Anchor Boss Encounter
   ============================================================ */

window.LOTM_GAME = (() => {
  const STATS_KEY = "lotm_game_stats";

  const RANKS = [
    { xp: 0, title: "Seeker", seq: "Seq 9", crest: "◈" },
    { xp: 90, title: "Nighthawk", seq: "Seq 8", crest: "☾" },
    { xp: 240, title: "Red Glove", seq: "Seq 6", crest: "✠" },
    { xp: 480, title: "Saint", seq: "Seq 4", crest: "✦" },
    { xp: 820, title: "Demigod", seq: "Seq 3", crest: "✧" },
    { xp: 1280, title: "Angel", seq: "Seq 2", crest: "✵" },
    { xp: 1900, title: "King of Angels", seq: "Seq 1", crest: "♛" },
    { xp: 2650, title: "Great Old One", seq: "Seq 0", crest: "❂" }
  ];

  // Track active cleanup handlers per container/global hub to avoid leaked timers/RAFs
  let activeCleanup = null;
  let hubUpdater = null;

  function safeParse(str, fallback) {
    try { return JSON.parse(str); } catch { return fallback; }
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function computeRank(xp) {
    let cur = RANKS[0];
    let next = RANKS[1];
    for (let i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i].xp) {
        cur = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    const progress = next
      ? Math.max(0, Math.min(100, Math.round(((xp - cur.xp) / (next.xp - cur.xp)) * 100)))
      : 100;
    return { title: cur.title, seq: cur.seq, crest: cur.crest, progress, nextXp: next ? next.xp : null };
  }

  function loadStats() {
    const raw = safeParse(localStorage.getItem(STATS_KEY) || "{}", {}) || {};
    const xp = Math.max(0, Number(raw.xp) || 0);
    const rankInfo = computeRank(xp);
    return {
      coins: Math.max(0, Number(raw.coins) || 0),
      xp,
      rank: rankInfo.title,
      trialsWon: Math.max(0, Number(raw.trialsWon) || 0),
      duelsWon: Math.max(0, Number(raw.duelsWon) || 0),
      runesDrawn: Math.max(0, Number(raw.runesDrawn) || 0),
      sanity: Math.max(20, Math.min(100, raw.sanity === undefined ? 100 : Number(raw.sanity) || 100))
    };
  }

  function saveStats(s) {
    const rankInfo = computeRank(s.xp);
    s.rank = rankInfo.title;
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify({
        coins: s.coins,
        xp: s.xp,
        rank: s.rank,
        trialsWon: s.trialsWon,
        duelsWon: s.duelsWon,
        runesDrawn: s.runesDrawn,
        sanity: s.sanity
      }));
    } catch { /* ignore storage quota errors */ }
    if (typeof hubUpdater === "function") hubUpdater();
  }

  function getStats() {
    const s = loadStats();
    return {
      coins: s.coins,
      xp: s.xp,
      rank: s.rank,
      trialsWon: s.trialsWon,
      duelsWon: s.duelsWon,
      runesDrawn: s.runesDrawn,
      sanity: s.sanity
    };
  }

  function grantReward(callbacks, { coins = 0, digestion = 0, xp = 0, label = "Trial Complete", win = false, duel = false, rune = false }) {
    const s = loadStats();
    const prevRank = s.rank;
    s.coins += coins;
    s.xp += xp;
    if (win) s.trialsWon += 1;
    if (duel) s.duelsWon += 1;
    if (rune) s.runesDrawn += 1;
    s.sanity = Math.min(100, Math.max(40, s.sanity + 6));
    saveStats(s);

    if (typeof callbacks?.onReward === "function") {
      try { callbacks.onReward({ coins, digestion, xp, label }); } catch { /* noop */ }
    }
    if (s.rank !== prevRank) {
      callbacks?.toast?.(`Ascended to ${s.rank}!`);
      window.LOTM_AUDIO?.playAscend?.();
    }
    return s;
  }

  function haptic(level = "light") {
    try { window.AndroidBridge?.haptic?.(level); } catch { /* noop */ }
  }

  function getPathways() {
    return (window.LOTM_DATA && Array.isArray(window.LOTM_DATA.PATHWAYS))
      ? window.LOTM_DATA.PATHWAYS
      : [];
  }

  function resolveBoundPathway(callbacks) {
    const list = getPathways();
    let ref = null;
    try { ref = callbacks?.getBoundPathway?.(); } catch { ref = null; }
    if (ref && typeof ref === "object" && ref.id) {
      return list.find(p => p.id === ref.id) || ref;
    }
    if (typeof ref === "string" && ref) {
      return list.find(p => p.id === ref) || list[0] || null;
    }
    return list[0] || null;
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function elCenter(el) {
    if (!el) return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
  }

  function setCleanup(fn) {
    if (typeof activeCleanup === "function") {
      try { activeCleanup(); } catch { /* noop */ }
    }
    activeCleanup = typeof fn === "function" ? fn : null;
  }

  function safeSetCapture(el, pointerId) {
    try { if (pointerId != null && el.setPointerCapture) el.setPointerCapture(pointerId); } catch { /* noop */ }
  }

  function safeReleaseCapture(el, pointerId) {
    try {
      if (pointerId != null && el.hasPointerCapture?.(pointerId)) {
        el.releasePointerCapture(pointerId);
      }
    } catch { /* noop */ }
  }

  /* ============================================================
     1. SWIPEABLE 3D TAROT FATE DECK
     ============================================================ */
  function renderCardStack(containerEl, callbacks = {}) {
    if (!containerEl) return;
    setCleanup(null);

    const allPathways = getPathways();
    if (!allPathways.length) {
      containerEl.innerHTML = `<div class="fate-empty-state"><h4>Deck Sealed</h4><p>Pathway records could not be loaded.</p></div>`;
      return;
    }

    let deck = shuffle(allPathways);
    // Keep Fool near the top on very first experience? Actually random keeps replay fresh;
    // make sure bound card isn't buried if unbound, all 22 cards are present.
    let busy = false;
    let boundThisRun = 0;

    containerEl.innerHTML = `
      <div class="fate-deck-wrap">
        <div class="gm-head">
          <div class="gm-head-left">
            <h3 class="gm-title font-display">Tarot Fate Deck</h3>
            <p class="gm-sub">Drag the arcana to bind, pass, or unseal</p>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="gm-count-badge" data-deck-count>${deck.length} left</span>
            <button type="button" class="gm-pill-btn" data-deck-shuffle>↻ Shuffle</button>
          </div>
        </div>

        <div class="swipe-deck-stage" data-no-tab-swipe></div>

        <div class="fate-hint-legend">
          <span><b class="s">← Pass</b></span>
          <span><b class="c">↑ Unseal</b></span>
          <span><b class="g">Bind →</b></span>
        </div>

        <div class="fate-actions">
          <button type="button" class="fate-act-btn is-pass" data-act="pass" aria-label="Pass card">
            <span class="fa-ico">✕</span>
            <span>Pass</span>
          </button>
          <button type="button" class="fate-act-btn is-unseal" data-act="unseal" aria-label="Unseal pathway grimoire">
            <span class="fa-ico">◈</span>
            <span>Unseal</span>
          </button>
          <button type="button" class="fate-act-btn is-bind" data-act="bind" aria-label="Bind pathway to soul">
            <span class="fa-ico">✦</span>
            <span>Bind</span>
          </button>
        </div>
      </div>
    `;

    const stage = containerEl.querySelector(".swipe-deck-stage");
    const countEl = containerEl.querySelector("[data-deck-count]");
    const shuffleBtn = containerEl.querySelector("[data-deck-shuffle]");
    const actionBtns = containerEl.querySelectorAll("[data-act]");
    const timers = [];

    function schedule(fn, ms) {
      const id = window.setTimeout(fn, ms);
      timers.push(id);
      return id;
    }

    function cardMarkup(p, idx, boundId) {
      const seq9 = p.sequences?.find(s => s.seq === 9)?.name || "Initiate";
      const seq0 = p.sequences?.find(s => s.seq === 0)?.name || p.name;
      const alt = (p.altNames && p.altNames[0]) || p.groupLabel || "";
      const isBound = boundId === p.id;
      const cls = idx === 0 ? "is-top" : idx === 1 ? "is-next-1" : "is-next-2";
      return `
        <div class="fate-card ${cls}" data-pid="${escapeHtml(p.id)}" style="--p-accent:${escapeHtml(p.accent || "#d9b263")}">
          <img class="fate-card-art" src="${escapeHtml(p.img)}" alt="${escapeHtml(p.name)}" draggable="false" />
          <div class="fate-card-scrim"></div>
          <div class="fate-card-glare"></div>
          <div class="fate-card-frame"></div>

          <div class="fate-stamp is-bind">BIND</div>
          <div class="fate-stamp is-pass">PASS</div>
          <div class="fate-stamp is-unseal">UNSEAL</div>

          ${isBound ? `<div class="fate-bound-tag">Bound</div>` : ""}

          <div class="fate-card-content">
            <div class="fate-card-top">
              <span class="fate-roman">${escapeHtml(p.roman || p.num)}</span>
              <span class="fate-sefirah-pill">${escapeHtml(p.sefirah || p.groupLabel)}</span>
            </div>

            <div class="fate-card-bottom">
              <div class="fate-alt">${escapeHtml(alt)}</div>
              <h4 class="fate-name">${escapeHtml(p.name)}</h4>
              <p class="fate-summary">${escapeHtml(p.summary || "")}</p>
              <div class="fate-seq-ladder">
                <span>Seq 9: ${escapeHtml(seq9)}</span>
                <span>→</span>
                <span>Seq 0: ${escapeHtml(seq0)}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function renderStack() {
      countEl.textContent = `${deck.length} left`;
      const bound = resolveBoundPathway(callbacks);
      const boundId = bound ? bound.id : null;

      if (!deck.length) {
        stage.innerHTML = `
          <div class="fate-empty-state">
            <div style="font-size:32px;color:#f5dda2;">✦</div>
            <h4 class="font-display">Fate Deck Exhausted</h4>
            <p>All 22 pathways have passed before your Spirit Vision. ${bound ? `Currently bound to <b>${escapeHtml(bound.name)}</b>.` : ""}</p>
            <p style="font-size:11px;color:#938672;">Pathways bound this sweep: ${boundThisRun}</p>
            <button type="button" class="gm-primary-btn" data-deck-reshuffle-empty>Reshuffle 22 Cards</button>
          </div>
        `;
        stage.querySelector("[data-deck-reshuffle-empty]")?.addEventListener("click", doShuffle);
        return;
      }

      const visible = deck.slice(0, 3);
      stage.innerHTML = visible.map((p, i) => cardMarkup(p, i, boundId)).reverse().join("");
      // Reverse puts idx 0 last in DOM so it paints cleanly on top (and z-index reinforces it)
      const topCard = stage.querySelector(".fate-card.is-top");
      if (topCard) attachCardDrag(topCard, visible[0]);
    }

    function promoteNextPreview(dx, dy) {
      const next1 = stage.querySelector(".fate-card.is-next-1");
      if (!next1) return;
      const pull = Math.min(1, Math.hypot(dx, dy) / 140);
      const ty = 10 - pull * 10;
      const sc = 0.955 + pull * 0.045;
      const rot = -1.6 * (1 - pull);
      next1.style.transition = "none";
      next1.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`;
      next1.style.filter = `brightness(${(0.76 + pull * 0.24).toFixed(2)})`;
    }

    function triggerAction(dir, cardEl, p) {
      if (busy || !p) return;
      busy = true;
      const c = elCenter(cardEl || stage);

      if (dir === "bind") {
        if (cardEl) {
          cardEl.classList.add("is-animating");
          const bindStamp = cardEl.querySelector(".fate-stamp.is-bind");
          if (bindStamp) bindStamp.style.opacity = "1";
          cardEl.style.transform = `translate3d(${window.innerWidth * 0.95}px, -40px, 0) rotate(26deg)`;
          cardEl.style.opacity = "0";
        }
        boundThisRun += 1;
        window.LOTM_AUDIO?.playAscend?.();
        window.LOTM_FX?.shockwave?.(c.x, c.y, p.accent || "#f5dda2", 180);
        window.LOTM_FX?.burst?.(c.x, c.y, p.accent || "#f5dda2", 30);
        window.LOTM_FX?.runes?.(c.x, c.y, 8, "#f5dda2");
        window.LOTM_FX?.flash?.("rgba(245,221,162,0.22)", 260);
        haptic("heavy");

        try { callbacks?.bindPathway?.(p.id); } catch { /* noop */ }
        grantReward(callbacks, {
          coins: 12,
          digestion: 5,
          xp: 18,
          label: `Bound ${p.name}`,
          win: false
        });
        callbacks?.toast?.(`✦ Bound ${p.name} Pathway to your soul!`);

        schedule(() => {
          deck.shift();
          busy = false;
          renderStack();
        }, 320);
        return;
      }

      if (dir === "pass") {
        if (cardEl) {
          cardEl.classList.add("is-animating");
          const passStamp = cardEl.querySelector(".fate-stamp.is-pass");
          if (passStamp) passStamp.style.opacity = "1";
          cardEl.style.transform = `translate3d(-${window.innerWidth * 0.95}px, 34px, 0) rotate(-24deg)`;
          cardEl.style.opacity = "0";
        }
        window.LOTM_AUDIO?.playSwipe?.(1.15);
        window.LOTM_FX?.setSwipeMomentum?.(-16);
        haptic("light");

        schedule(() => {
          deck.shift();
          busy = false;
          renderStack();
        }, 290);
        return;
      }

      if (dir === "unseal") {
        if (cardEl) {
          cardEl.classList.add("is-animating");
          const unsealStamp = cardEl.querySelector(".fate-stamp.is-unseal");
          if (unsealStamp) unsealStamp.style.opacity = "1";
          cardEl.style.transform = `translate3d(0, -190px, 0) scale(1.06)`;
          cardEl.style.opacity = "0.2";
        }
        window.LOTM_AUDIO?.playCardFlip?.();
        window.LOTM_FX?.shockwave?.(c.x, c.y, "#ee5c68", 160);
        window.LOTM_FX?.burst?.(c.x, c.y, "#ee5c68", 22);
        window.LOTM_FX?.flash?.("rgba(196,54,66,0.2)", 220);
        haptic("medium");

        schedule(() => {
          try { callbacks?.openPathway?.(p.id); } catch { /* noop */ }
          // Restore card cleanly so closing the sheet keeps the player's place
          busy = false;
          renderStack();
        }, 220);
      }
    }

    function attachCardDrag(cardEl, p) {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let dx = 0;
      let dy = 0;
      let samples = [];

      const bindStamp = cardEl.querySelector(".fate-stamp.is-bind");
      const passStamp = cardEl.querySelector(".fate-stamp.is-pass");
      const unsealStamp = cardEl.querySelector(".fate-stamp.is-unseal");
      const glare = cardEl.querySelector(".fate-card-glare");
      const next1 = () => stage.querySelector(".fate-card.is-next-1");

      function onDown(e) {
        if (busy) return;
        if (e.button !== undefined && e.button !== 0) return;
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        dx = 0;
        dy = 0;
        samples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
        cardEl.classList.remove("is-animating");
        safeSetCapture(cardEl, e.pointerId);
      }

      function onMove(e) {
        if (!dragging) return;
        dx = e.clientX - startX;
        dy = e.clientY - startY;
        const now = performance.now();
        samples.push({ x: e.clientX, y: e.clientY, t: now });
        if (samples.length > 6) samples.shift();

        const rot = Math.max(-24, Math.min(24, dx * 0.085));
        const lift = Math.min(18, Math.hypot(dx, dy) * 0.06);
        cardEl.style.transform = `translate3d(${dx}px, ${dy}px, ${lift}px) rotate(${rot}deg)`;

        if (glare) {
          const gx = Math.max(10, Math.min(90, 50 + dx * 0.25));
          const gy = Math.max(8, Math.min(90, 28 + dy * 0.22));
          glare.style.setProperty("--gx", `${gx}%`);
          glare.style.setProperty("--gy", `${gy}%`);
        }

        const upDominant = dy < -20 && Math.abs(dy) > Math.abs(dx) * 0.92;
        if (bindStamp) bindStamp.style.opacity = !upDominant ? String(Math.max(0, Math.min(1, (dx - 18) / 76))) : "0";
        if (passStamp) passStamp.style.opacity = !upDominant ? String(Math.max(0, Math.min(1, (-dx - 18) / 76))) : "0";
        if (unsealStamp) unsealStamp.style.opacity = upDominant ? String(Math.max(0, Math.min(1, (-dy - 22) / 72))) : "0";

        promoteNextPreview(dx, dy);
        window.LOTM_FX?.trail?.(e.clientX, e.clientY, upDominant ? "#ff6b78" : (dx > 0 ? p.accent || "#f5dda2" : "#b8c2d6"));
        window.LOTM_FX?.setSwipeMomentum?.(dx * 0.04);
      }

      function onUp(e) {
        if (!dragging) return;
        dragging = false;
        safeReleaseCapture(cardEl, e.pointerId);

        const first = samples[0] || { x: startX, y: startY, t: performance.now() - 16 };
        const last = samples[samples.length - 1] || { x: startX + dx, y: startY + dy, t: performance.now() };
        const dt = Math.max(16, last.t - first.t);
        const vx = (last.x - first.x) / dt;
        const vy = (last.y - first.y) / dt;

        const isUp = (dy < -80 || (vy < -0.58 && dy < -38)) && Math.abs(dy) > Math.abs(dx) * 1.05;
        const isRight = dx > 76 || (vx > 0.52 && dx > 34);
        const isLeft = dx < -76 || (vx < -0.52 && dx < -34);

        if (isUp) {
          triggerAction("unseal", cardEl, p);
        } else if (isRight) {
          triggerAction("bind", cardEl, p);
        } else if (isLeft) {
          triggerAction("pass", cardEl, p);
        } else {
          // Spring back
          cardEl.classList.add("is-animating");
          cardEl.style.transform = "";
          if (bindStamp) bindStamp.style.opacity = "0";
          if (passStamp) passStamp.style.opacity = "0";
          if (unsealStamp) unsealStamp.style.opacity = "0";
          const n1 = next1();
          if (n1) {
            n1.style.transition = "";
            n1.style.transform = "";
            n1.style.filter = "";
          }
          if (Math.hypot(dx, dy) < 9) {
            window.LOTM_AUDIO?.playClick?.();
            haptic("light");
            callbacks?.toast?.(`${p.name}: → Bind · ← Pass · ↑ Unseal`);
          }
        }
      }

      cardEl.addEventListener("pointerdown", onDown);
      cardEl.addEventListener("pointermove", onMove);
      cardEl.addEventListener("pointerup", onUp);
      cardEl.addEventListener("pointercancel", onUp);
    }

    function doShuffle() {
      if (busy) return;
      deck = shuffle(allPathways);
      boundThisRun = 0;
      window.LOTM_AUDIO?.playCardFlip?.();
      const c = elCenter(stage);
      window.LOTM_FX?.burst?.(c.x, c.y, "#f5dda2", 18);
      window.LOTM_FX?.shockwave?.(c.x, c.y, "#f5dda2", 120);
      haptic("medium");
      renderStack();
    }

    shuffleBtn.addEventListener("click", doShuffle);
    actionBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        if (!deck.length) return;
        const topCard = stage.querySelector(".fate-card.is-top");
        triggerAction(btn.getAttribute("data-act"), topCard, deck[0]);
      });
    });

    renderStack();
    setCleanup(() => {
      timers.forEach(id => window.clearTimeout(id));
    });
  }

  /* ============================================================
     2. INTERACTIVE RUNE-TRACING RITUAL CANVAS
     ============================================================ */
  const RUNE_SYMBOLS = [
    {
      id: "fools-eye",
      name: "The Fool's Eye",
      glyph: "👁",
      color: "#f5dda2",
      coins: 40,
      digestion: 14,
      xp: 50,
      lore: "The pupil above the Gray Fog perceives what lies behind every veil.",
      // Normalized [x, y] inside 0..1 casting circle box
      nodes: [
        [0.18, 0.54],
        [0.50, 0.25],
        [0.82, 0.54],
        [0.50, 0.80],
        [0.50, 0.52]
      ],
      extraLines: [[0, 4], [2, 4]]
    },
    {
      id: "door-stars",
      name: "Door of Stars",
      glyph: "✦",
      color: "#8fc6f5",
      coins: 45,
      digestion: 15,
      xp: 55,
      lore: "Five starlight hinges unseal a silent corridor through the Spirit World.",
      nodes: [
        [0.32, 0.82],
        [0.24, 0.44],
        [0.50, 0.20],
        [0.76, 0.44],
        [0.68, 0.82]
      ],
      extraLines: [[0, 4], [1, 3]]
    },
    {
      id: "evernight-crescent",
      name: "Evernight Crescent",
      glyph: "☾",
      color: "#c1b8f5",
      coins: 42,
      digestion: 14,
      xp: 52,
      lore: "Beneath concealed night, dreams whisper softly without inviting madness.",
      nodes: [
        [0.68, 0.22],
        [0.38, 0.30],
        [0.25, 0.56],
        [0.42, 0.80],
        [0.72, 0.78]
      ],
      extraLines: [[4, 0]]
    },
    {
      id: "storm-trident",
      name: "Storm Trident",
      glyph: "Ψ",
      color: "#7ee0ff",
      coins: 52,
      digestion: 17,
      xp: 62,
      lore: "Lightning obeys the Tyrant's wrath and cleaves the tempest sea.",
      nodes: [
        [0.50, 0.86],
        [0.50, 0.20],
        [0.26, 0.26],
        [0.34, 0.48],
        [0.66, 0.48],
        [0.74, 0.26]
      ],
      extraLines: [[1, 3], [1, 4]]
    },
    {
      id: "sun-halo",
      name: "Sun Halo",
      glyph: "☼",
      color: "#ffcf66",
      coins: 55,
      digestion: 18,
      xp: 66,
      lore: "Praise the Sun! Pure golden radiance purges corruption and shadow.",
      nodes: [
        [0.50, 0.18],
        [0.78, 0.36],
        [0.78, 0.68],
        [0.50, 0.86],
        [0.22, 0.68],
        [0.22, 0.36]
      ],
      extraLines: [[0, 2], [2, 4], [4, 0], [1, 3], [3, 5], [5, 1]]
    }
  ];

  function renderRuneTrial(containerEl, callbacks = {}) {
    if (!containerEl) return;
    setCleanup(null);

    let symIndex = 0;
    const completedSet = new Set();
    let rafId = null;
    let resizeObs = null;
    let timers = [];

    let nextIdx = 0;
    let tracing = false;
    let pointerPos = null;
    let isComplete = false;
    let errorFlash = 0;
    let celebration = 0;
    let localSparks = [];
    let w = 360;
    let h = 318;

    containerEl.innerHTML = `
      <div class="rune-trial-wrap">
        <div class="gm-head">
          <div class="gm-head-left">
            <h3 class="gm-title font-display">Hermetic Rune Ritual</h3>
            <p class="gm-sub">Trace the numbered star-nodes in order</p>
          </div>
          <button type="button" class="gm-pill-btn" data-rune-reset>↻ Reset</button>
        </div>

        <div class="gm-chip-row" data-no-tab-swipe>
          ${RUNE_SYMBOLS.map((sym, i) => `
            <button type="button" class="gm-chip ${i === 0 ? "is-active" : ""}" data-sym-idx="${i}">
              <span>${escapeHtml(sym.glyph)}</span>
              <span>${escapeHtml(sym.name)}</span>
              <span class="gm-dot-done" data-done-mark="${i}" style="display:none;">✓</span>
            </button>
          `).join("")}
        </div>

        <div class="rune-canvas-wrap" data-no-tab-swipe>
          <canvas class="rune-canvas" data-rune-canvas></canvas>
          <div class="rune-hud-overlay">
            <span class="rune-step-pill" data-rune-step>Node 1 / 5</span>
            <span class="rune-reward-preview" data-rune-reward>+£40 · +14% Dig.</span>
          </div>
          <div class="rune-complete-overlay" data-rune-done style="display:none;"></div>
        </div>

        <div class="rune-footer-bar">
          <div class="rune-lore-line" data-rune-lore>${escapeHtml(RUNE_SYMBOLS[0].lore)}</div>
        </div>
      </div>
    `;

    const canvasWrap = containerEl.querySelector(".rune-canvas-wrap");
    const canvas = containerEl.querySelector("[data-rune-canvas]");
    const ctx = canvas.getContext("2d");
    const stepEl = containerEl.querySelector("[data-rune-step]");
    const rewardEl = containerEl.querySelector("[data-rune-reward]");
    const loreEl = containerEl.querySelector("[data-rune-lore]");
    const doneEl = containerEl.querySelector("[data-rune-done]");
    const resetBtn = containerEl.querySelector("[data-rune-reset]");
    const symBtns = containerEl.querySelectorAll("[data-sym-idx]");

    function curSym() {
      return RUNE_SYMBOLS[symIndex];
    }

    function sizeCanvas() {
      const rect = canvasWrap.getBoundingClientRect();
      w = Math.max(240, rect.width || 360);
      h = Math.max(240, rect.height || 318);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function nodePos(i) {
      const sym = curSym();
      const [nx, ny] = sym.nodes[i];
      // Keep shape centered & square-proportioned inside canvas
      const box = Math.min(w * 0.88, h * 0.92);
      const ox = (w - box) * 0.5;
      const oy = (h - box) * 0.5 + 8;
      return { x: ox + nx * box, y: oy + ny * box };
    }

    function updateHud() {
      const sym = curSym();
      stepEl.textContent = isComplete
        ? `Sealed ${sym.nodes.length} / ${sym.nodes.length}`
        : `Node ${nextIdx + 1} / ${sym.nodes.length}`;
      rewardEl.textContent = `+£${sym.coins} · +${sym.digestion}% Dig.`;
      loreEl.textContent = sym.lore;
      symBtns.forEach((b, i) => {
        b.classList.toggle("is-active", i === symIndex);
        b.classList.toggle("is-done", completedSet.has(RUNE_SYMBOLS[i].id));
        const dm = b.querySelector(`[data-done-mark="${i}"]`);
        if (dm) dm.style.display = completedSet.has(RUNE_SYMBOLS[i].id) ? "inline" : "none";
      });
    }

    function spawnSparks(x, y, color, count = 16) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.2 + Math.random() * 3.8;
        localSparks.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          decay: 0.02 + Math.random() * 0.026,
          size: 1.5 + Math.random() * 2.5,
          color
        });
      }
      if (localSparks.length > 160) localSparks.splice(0, localSparks.length - 160);
    }

    function resetSymbol(keepOverlayHidden = true) {
      nextIdx = 0;
      tracing = false;
      pointerPos = null;
      isComplete = false;
      errorFlash = 0;
      celebration = 0;
      if (keepOverlayHidden) doneEl.style.display = "none";
      updateHud();
    }

    function selectSymbol(idx) {
      symIndex = (idx + RUNE_SYMBOLS.length) % RUNE_SYMBOLS.length;
      window.LOTM_AUDIO?.playClick?.();
      haptic("light");
      resetSymbol(true);
    }

    function completeSymbol() {
      if (isComplete) return;
      isComplete = true;
      tracing = false;
      pointerPos = null;
      celebration = 1;
      const sym = curSym();
      completedSet.add(sym.id);
      updateHud();

      const rect = canvas.getBoundingClientRect();
      const cx = rect.left + w * 0.5;
      const cy = rect.top + h * 0.5;

      // Local fireworks
      for (let i = 0; i < sym.nodes.length; i++) {
        const p = nodePos(i);
        spawnSparks(p.x, p.y, sym.color, 18);
      }

      // Global FX + Audio celebration
      window.LOTM_AUDIO?.playAscend?.();
      window.LOTM_FX?.shockwave?.(cx, cy, sym.color, 210);
      window.LOTM_FX?.shockwave?.(cx, cy, "#ffffff", 130);
      window.LOTM_FX?.burst?.(cx, cy, sym.color, 36);
      window.LOTM_FX?.runes?.(cx, cy, 10, sym.color);
      window.LOTM_FX?.lightning?.(cx - 110, cy - 110, cx, cy, sym.color);
      window.LOTM_FX?.lightning?.(cx + 110, cy - 90, cx, cy, "#ffffff");
      window.LOTM_FX?.flash?.("rgba(245,221,162,0.28)", 320);
      window.LOTM_FX?.screenShake?.(7, 260);
      haptic("heavy");

      grantReward(callbacks, {
        coins: sym.coins,
        digestion: sym.digestion,
        xp: sym.xp,
        label: `Rune: ${sym.name}`,
        win: true,
        rune: true
      });

      const tid = window.setTimeout(() => {
        doneEl.innerHTML = `
          <div class="rc-sigil">${escapeHtml(sym.glyph)}</div>
          <h4 class="font-display">${escapeHtml(sym.name)} Sealed</h4>
          <div class="rc-gains">
            <span class="rc-gain-badge">+£${sym.coins}</span>
            <span class="rc-gain-badge is-dig">+${sym.digestion}% Digestion</span>
            <span class="rc-gain-badge">+${sym.xp} XP</span>
          </div>
          <p style="margin:4px 0 8px;font-size:11.5px;color:#c9bca5;max-width:250px;">${escapeHtml(sym.lore)}</p>
          <div style="display:flex;gap:8px;">
            <button type="button" class="gm-pill-btn" data-rc-again>Trace Again</button>
            <button type="button" class="gm-primary-btn" data-rc-next>Next Symbol →</button>
          </div>
        `;
        doneEl.style.display = "flex";
        doneEl.querySelector("[data-rc-again]")?.addEventListener("click", () => {
          window.LOTM_AUDIO?.playClick?.();
          resetSymbol(true);
        });
        doneEl.querySelector("[data-rc-next]")?.addEventListener("click", () => {
          selectSymbol(symIndex + 1);
        });
      }, 360);
      timers.push(tid);
    }

    function checkNodeHit(lx, ly, clientX, clientY) {
      if (isComplete) return;
      const sym = curSym();
      const target = nodePos(nextIdx);
      const hitRadius = 32;
      if (Math.hypot(lx - target.x, ly - target.y) <= hitRadius) {
        const hitIdx = nextIdx;
        nextIdx += 1;
        spawnSparks(target.x, target.y, sym.color, 18);
        window.LOTM_AUDIO?.playRuneNode?.(hitIdx);
        window.LOTM_FX?.burst?.(clientX, clientY, sym.color, 14);
        window.LOTM_FX?.shockwave?.(clientX, clientY, sym.color, 65);
        haptic(nextIdx === sym.nodes.length ? "heavy" : "light");
        updateHud();
        if (nextIdx >= sym.nodes.length) {
          completeSymbol();
        }
        return;
      }

      // Check accidental far-off wrong future node (subtle crimson feedback, no hard reset)
      for (let i = nextIdx + 1; i < sym.nodes.length; i++) {
        const np = nodePos(i);
        if (Math.hypot(lx - np.x, ly - np.y) <= 22 && errorFlash <= 0.15) {
          errorFlash = 1;
          window.LOTM_AUDIO?.playClick?.();
          break;
        }
      }
    }

    function getLocal(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }

    function onPointerDown(e) {
      if (isComplete) return;
      if (e.button !== undefined && e.button !== 0) return;
      const pt = getLocal(e);
      tracing = true;
      pointerPos = pt;
      safeSetCapture(canvas, e.pointerId);
      checkNodeHit(pt.x, pt.y, e.clientX, e.clientY);
    }

    function onPointerMove(e) {
      if (!tracing || isComplete) return;
      const pt = getLocal(e);
      pointerPos = pt;
      window.LOTM_FX?.trail?.(e.clientX, e.clientY, curSym().color);
      checkNodeHit(pt.x, pt.y, e.clientX, e.clientY);
    }

    function onPointerUp(e) {
      tracing = false;
      pointerPos = null;
      safeReleaseCapture(canvas, e.pointerId);
    }

    function drawFrame(nowMs) {
      const t = nowMs * 0.001;
      const sym = curSym();
      const cx = w * 0.5;
      const cy = h * 0.5 + 8;
      const radius = Math.min(w, h) * 0.42;

      ctx.clearRect(0, 0, w, h);

      // Subtle glowing nebula center
      const bgGlow = ctx.createRadialGradient(cx, cy, 8, cx, cy, radius * 1.25);
      bgGlow.addColorStop(0, celebration > 0 ? "rgba(245,221,162,0.28)" : "rgba(217,178,99,0.12)");
      bgGlow.addColorStop(0.55, "rgba(70,38,98,0.08)");
      bgGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      // Rotating Hermetic outer casting circles
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.08);
      ctx.strokeStyle = errorFlash > 0.1
        ? `rgba(255, 86, 102, ${0.45 + errorFlash * 0.45})`
        : "rgba(217, 178, 99, 0.36)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(217, 178, 99, 0.18)";
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.86, 0, Math.PI * 2);
      ctx.stroke();

      // Degree ticks & tiny star markers
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const r1 = i % 3 === 0 ? radius * 0.86 : radius * 0.93;
        const r2 = radius;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.strokeStyle = i % 3 === 0 ? "rgba(245,221,162,0.45)" : "rgba(217,178,99,0.2)";
        ctx.stroke();
      }
      ctx.restore();

      // Counter-rotating inner hexagram/glyph hint ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * 0.12);
      ctx.strokeStyle = "rgba(217, 178, 99, 0.12)";
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Faint blueprint guide lines
      ctx.save();
      ctx.strokeStyle = "rgba(245, 221, 162, 0.16)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      for (let i = 0; i < sym.nodes.length; i++) {
        const p = nodePos(i);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Extra completed sacred geometry lines fade in once symbol is sealed
      if (isComplete && sym.extraLines) {
        ctx.save();
        ctx.strokeStyle = sym.color;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 2;
        ctx.shadowColor = sym.color;
        ctx.shadowBlur = 14;
        for (const [a, b] of sym.extraLines) {
          const pa = nodePos(a);
          const pb = nodePos(b);
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Animated dashed guide for the very next segment
      if (!isComplete && nextIdx > 0 && nextIdx < sym.nodes.length) {
        const pA = nodePos(nextIdx - 1);
        const pB = nodePos(nextIdx);
        ctx.save();
        ctx.strokeStyle = sym.color;
        ctx.globalAlpha = 0.35 + Math.sin(t * 6) * 0.18;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -t * 28;
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pB.x, pB.y);
        ctx.stroke();
        ctx.restore();
      }

      // Traced glowing golden stroke connecting completed nodes
      if (nextIdx > 0) {
        ctx.save();
        ctx.strokeStyle = sym.color;
        ctx.lineWidth = isComplete ? 4.2 : 3.4;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.shadowColor = sym.color;
        ctx.shadowBlur = isComplete ? 22 : 14;
        ctx.beginPath();
        for (let i = 0; i < nextIdx; i++) {
          const p = nodePos(i);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        if (tracing && pointerPos && !isComplete) {
          ctx.lineTo(pointerPos.x, pointerPos.y);
        }
        ctx.stroke();

        // Hot white inner core
        ctx.strokeStyle = "rgba(255, 252, 240, 0.85)";
        ctx.lineWidth = 1.4;
        ctx.shadowBlur = 0;
        ctx.stroke();
        ctx.restore();
      } else if (tracing && pointerPos && !isComplete) {
        // Light glowing dot under dragging finger before hitting node 1
        ctx.save();
        ctx.fillStyle = sym.color;
        ctx.shadowColor = sym.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(pointerPos.x, pointerPos.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Star-nodes
      for (let i = 0; i < sym.nodes.length; i++) {
        const p = nodePos(i);
        const done = i < nextIdx || isComplete;
        const active = !isComplete && i === nextIdx;
        const pulse = active ? (0.5 + 0.5 * Math.sin(t * 6.5)) : 0;

        if (active) {
          ctx.save();
          ctx.strokeStyle = sym.color;
          ctx.globalAlpha = 0.25 + (1 - pulse) * 0.55;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 17 + pulse * 13, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, done ? 13 : active ? 15 : 12, 0, Math.PI * 2);
        ctx.fillStyle = done
          ? sym.color
          : active
            ? "rgba(26, 20, 12, 0.92)"
            : "rgba(14, 11, 20, 0.88)";
        ctx.shadowColor = done || active ? sym.color : "transparent";
        ctx.shadowBlur = done ? 18 : active ? 16 : 0;
        ctx.fill();
        ctx.lineWidth = active ? 2.4 : 1.5;
        ctx.strokeStyle = done
          ? "#fff8e6"
          : active
            ? sym.color
            : "rgba(217, 178, 99, 0.45)";
        ctx.stroke();
        ctx.restore();

        // Number label
        ctx.save();
        ctx.font = "700 11px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = done ? "#181006" : active ? "#fff3d0" : "#c9bca5";
        ctx.fillText(done ? "✦" : String(i + 1), p.x, p.y + 0.5);
        ctx.restore();
      }

      // Local spark particles
      for (let i = localSparks.length - 1; i >= 0; i--) {
        const sp = localSparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.95;
        sp.vy *= 0.95;
        sp.life -= sp.decay;
        if (sp.life <= 0) {
          localSparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.shadowColor = sp.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Decay flashes
      if (errorFlash > 0) errorFlash = Math.max(0, errorFlash - 0.045);
      if (celebration > 0) celebration = Math.max(0, celebration - 0.012);

      rafId = window.requestAnimationFrame(drawFrame);
    }

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    resetBtn.addEventListener("click", () => {
      window.LOTM_AUDIO?.playClick?.();
      resetSymbol(true);
    });

    symBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        selectSymbol(Number(btn.getAttribute("data-sym-idx")) || 0);
      });
    });

    sizeCanvas();
    updateHud();
    if (window.ResizeObserver) {
      resizeObs = new ResizeObserver(() => sizeCanvas());
      resizeObs.observe(canvasWrap);
    }
    const onWinResize = () => sizeCanvas();
    window.addEventListener("resize", onWinResize);
    rafId = window.requestAnimationFrame(drawFrame);

    setCleanup(() => {
      if (rafId != null) window.cancelAnimationFrame(rafId);
      if (resizeObs) resizeObs.disconnect();
      window.removeEventListener("resize", onWinResize);
      timers.forEach(id => window.clearTimeout(id));
    });
  }

  /* ============================================================
     3. BEYONDER DUEL / MADNESS VS. ANCHOR ENCOUNTER
     ============================================================ */
  const BOSSES = [
    {
      id: "marionettist",
      name: "Secret Order Marionettist",
      vol: "Vol 1 · Seq 5",
      hp: 140,
      atk: 18,
      accent: "#c59bff",
      telegraphMs: 2500,
      intervalMs: 4100,
      attackName: "Spirit Body Thread Snare",
      coins: 65,
      digestion: 15,
      xp: 80,
      svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="marGlow" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stop-color="#c59bff" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#0b0612" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="60" cy="56" r="54" fill="url(#marGlow)"/>
        <!-- Taut luminous Spirit Body Threads from shadow claws above -->
        <g stroke="#dce4ff" stroke-width="1" opacity="0.72">
          <line x1="20" y1="8" x2="36" y2="54"/>
          <line x1="34" y1="4" x2="51" y2="48"/>
          <line x1="60" y1="2" x2="60" y2="42"/>
          <line x1="86" y1="4" x2="69" y2="48"/>
          <line x1="100" y1="8" x2="84" y2="54"/>
          <line x1="28" y1="10" x2="26" y2="76"/>
          <line x1="92" y1="10" x2="94" y2="76"/>
        </g>
        <!-- Dark aristocratic cloak & high Victorian collar -->
        <path d="M22 114 L30 74 L44 64 L60 72 L76 64 L90 74 L98 114 Z" fill="#0d0814" stroke="#7d5ca8" stroke-width="1.5"/>
        <path d="M38 66 L32 54 L46 58 L60 78 L74 58 L88 54 L82 66 L60 92 Z" fill="#170f24" stroke="#a680db" stroke-width="1.1"/>
        <!-- Silk top hat silhouette -->
        <path d="M40 34 L43 10 L77 10 L80 34 Z" fill="#0a0610" stroke="#9e7bd1" stroke-width="1.3"/>
        <rect x="42" y="29" width="36" height="4.5" fill="#5e3a88" opacity="0.85"/>
        <ellipse cx="60" cy="35" rx="28" ry="4.5" fill="#0a0610" stroke="#c59bff" stroke-width="1.3"/>
        <!-- Hollow cracked porcelain mask -->
        <path d="M44 37 C42 52 46 66 60 72 C74 66 78 52 76 37 Z" fill="#ece5f5" stroke="#8a74a8" stroke-width="1.2"/>
        <path d="M51 44 L48 56 L52 63 M69 44 L73 53 L68 65" stroke="#3a2452" stroke-width="1" opacity="0.72"/>
        <!-- Empty hollow eye sockets with faint spectral pinpoints -->
        <ellipse cx="52" cy="49" rx="4.4" ry="5.6" fill="#09050e"/>
        <ellipse cx="68" cy="49" rx="4.4" ry="5.6" fill="#09050e"/>
        <circle cx="52" cy="49" r="1.2" fill="#d9b2ff"/>
        <circle cx="68" cy="49" r="1.2" fill="#d9b2ff"/>
        <!-- Subtle stitched hollow line instead of a smile -->
        <path d="M53 62 L67 62" stroke="#2c1d3d" stroke-width="1.1" opacity="0.85"/>
        <path d="M56 60 L56 64 M60 59.5 L60 64.5 M64 60 L64 64" stroke="#2c1d3d" stroke-width="0.9" opacity="0.85"/>
        <!-- Gloved clawed puppet fingers pulling threads -->
        <path d="M16 78 L24 68 L28 73 L34 65 L35 77 L28 86 Z" fill="#120c1a" stroke="#c59bff" stroke-width="1.2"/>
        <path d="M104 78 L96 68 L92 73 L86 65 L85 77 L92 86 Z" fill="#120c1a" stroke="#c59bff" stroke-width="1.2"/>
      </svg>`
    },
    {
      id: "rampaging-shadow",
      name: "Rampaging Shadow",
      vol: "Vol 2 · Lost Control",
      hp: 165,
      atk: 22,
      accent: "#e55b6b",
      telegraphMs: 2350,
      intervalMs: 3900,
      attackName: "Aberrant Flesh Roar",
      coins: 80,
      digestion: 17,
      xp: 95,
      svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="ramGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#c42038" stop-opacity="0.4"/>
            <stop offset="100%" stop-color="#0b0306" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="56" fill="url(#ramGlow)"/>
        <!-- Writhing abyssal fog tendrils -->
        <g stroke="#2a0a14" stroke-width="4.5" stroke-linecap="round">
          <path d="M60 64 C32 58 24 38 14 26"/>
          <path d="M60 64 C88 58 96 38 106 26"/>
          <path d="M58 66 C26 70 18 82 10 98"/>
          <path d="M62 66 C94 70 102 82 110 98"/>
          <path d="M44 48 C30 28 38 14 48 10"/>
          <path d="M76 48 C90 28 82 14 72 10"/>
        </g>
        <g stroke="#e55b6b" stroke-width="1.2" stroke-linecap="round" opacity="0.72">
          <path d="M54 58 C34 52 24 38 16 28"/>
          <path d="M66 58 C86 52 96 38 104 28"/>
          <path d="M50 70 C28 74 20 84 12 96"/>
          <path d="M70 70 C92 74 100 84 108 96"/>
        </g>
        <!-- Jagged obsidian crown mass -->
        <path d="M28 82 L22 52 L34 58 L38 28 L49 46 L60 18 L71 46 L82 28 L86 58 L98 52 L92 82 L76 102 L60 92 L44 102 Z" fill="#12040a" stroke="#b83045" stroke-width="1.6" stroke-linejoin="round"/>
        <!-- Inner fractured darkness -->
        <path d="M36 74 L42 46 L60 56 L78 46 L84 74 L60 88 Z" fill="#070204" opacity="0.9"/>
        <!-- Crown of asymmetric staring crimson eyes -->
        <g>
          <path d="M46 58 Q60 46 74 58 Q60 70 46 58 Z" fill="#1e050b" stroke="#ff7a89" stroke-width="1.5"/>
          <ellipse cx="60" cy="58" rx="3.4" ry="6.2" fill="#ff2d46"/>
          <circle cx="60" cy="57" r="1.3" fill="#fff0f2"/>

          <path d="M30 56 Q37 50 44 56 Q37 62 30 56 Z" fill="#1a0409" stroke="#e55b6b" stroke-width="1.1"/>
          <circle cx="37" cy="56" r="2.2" fill="#ff475e"/>

          <path d="M76 56 Q83 50 90 56 Q83 62 76 56 Z" fill="#1a0409" stroke="#e55b6b" stroke-width="1.1"/>
          <circle cx="83" cy="56" r="2.2" fill="#ff475e"/>

          <path d="M40 76 Q46 71 52 76 Q46 81 40 76 Z" fill="#1a0409" stroke="#e55b6b" stroke-width="1"/>
          <circle cx="46" cy="76" r="1.8" fill="#ff6679"/>

          <path d="M68 74 Q75 69 82 74 Q75 79 68 74 Z" fill="#1a0409" stroke="#e55b6b" stroke-width="1"/>
          <circle cx="75" cy="74" r="1.9" fill="#ff6679"/>

          <path d="M54 38 Q60 33 66 38 Q60 43 54 38 Z" fill="#1a0409" stroke="#ff9aa6" stroke-width="1"/>
          <circle cx="60" cy="38" r="1.8" fill="#ff3b54"/>
        </g>
      </svg>`
    },
    {
      id: "ince-zangwill",
      name: "Ince Zangwill & 0-08",
      vol: "Vol 4 · Seq 4 Demi",
      hp: 210,
      atk: 26,
      accent: "#e8c47a",
      telegraphMs: 2250,
      intervalMs: 3700,
      attackName: "Quill of Coincidence",
      coins: 105,
      digestion: 20,
      xp: 120,
      svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="inceGlow" cx="56%" cy="46%" r="52%">
            <stop offset="0%" stop-color="#e8c47a" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#0b080f" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="60" cy="58" r="54" fill="url(#inceGlow)"/>
        <!-- Dark crimson script arcs written by 0-08 -->
        <path d="M14 96 Q38 82 68 92 T106 72" stroke="#c43642" stroke-width="1.4" stroke-dasharray="4 3" opacity="0.88"/>
        <path d="M18 104 Q52 94 94 102" stroke="#e8c47a" stroke-width="1" stroke-dasharray="2 4" opacity="0.65"/>
        <!-- Menacing hooded archbishop mantle -->
        <path d="M18 112 L26 62 C30 34 40 16 54 14 C68 16 78 34 82 62 L90 112 Z" fill="#100c15" stroke="#a68548" stroke-width="1.5"/>
        <path d="M36 58 C34 34 42 20 54 18 C66 20 74 34 72 58 L54 78 Z" fill="#07050a" stroke="#e8c47a" stroke-width="1.2"/>
        <!-- Shadowed face beneath cowl with a single cold glint -->
        <path d="M40 46 Q54 32 68 46 L62 66 Q54 72 46 66 Z" fill="#040306"/>
        <circle cx="48" cy="48" r="1.8" fill="#ff5e6c"/>
        <circle cx="60" cy="48" r="1.1" fill="#e8c47a" opacity="0.7"/>
        <!-- Torn crimson stole -->
        <path d="M46 70 L38 110 M62 70 L68 108" stroke="#8f1e2c" stroke-width="3.2" stroke-linecap="round"/>
        <!-- Prominent Quill of Alzuhod (0-08) dripping crimson ink -->
        <g transform="translate(64,14) rotate(22)">
          <path d="M22 0 C32 14 28 38 12 64 L8 72 L4 66 C12 40 12 18 22 0 Z" fill="#f3e6ca" stroke="#b59457" stroke-width="1.2"/>
          <path d="M22 0 L6 74" stroke="#5a3f1a" stroke-width="1.4"/>
          <path d="M18 18 L24 21 M16 28 L23 30 M14 38 L21 40 M12 48 L18 49" stroke="#a88c58" stroke-width="0.9"/>
          <!-- Glowing crimson nib & ink drop -->
          <path d="M6 68 L3 80 L9 72 Z" fill="#ff475e"/>
          <circle cx="3" cy="84" r="2.6" fill="#ff2e48"/>
        </g>
        <!-- Crisp 0-08 sigil stamp -->
        <text x="20" y="34" fill="#ff7382" font-family="Georgia,serif" font-size="11" font-weight="700" letter-spacing="1" opacity="0.88">0-08</text>
      </svg>`
    },
    {
      id: "amon-avatar",
      name: "Amon's Monocle Avatar",
      vol: "Vol 5 · Error",
      hp: 240,
      atk: 30,
      accent: "#7fd9ee",
      telegraphMs: 2100,
      intervalMs: 3500,
      attackName: "Thought & Fate Theft",
      coins: 125,
      digestion: 22,
      xp: 140,
      svg: `<div class="duel-boss-portrait-wrap">
        <div class="duel-clockwork-ring"></div>
        <img class="duel-portrait-img" src="img/char_amon.jpg" alt="Amon's Monocle Avatar" draggable="false" />
        <div class="duel-portrait-vignette"></div>
        <div class="duel-monocle-glint"></div>
      </div>`
    },
    {
      id: "full-moon",
      name: "Full Moon Ravings",
      vol: "Cosmos · Outer Whisper",
      hp: 280,
      atk: 34,
      accent: "#ff536d",
      telegraphMs: 1950,
      intervalMs: 3350,
      attackName: "Crimson Cosmos Gaze",
      coins: 150,
      digestion: 25,
      xp: 165,
      svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="moonCore" cx="46%" cy="42%" r="54%">
            <stop offset="0%" stop-color="#ff536d"/>
            <stop offset="52%" stop-color="#8c0e24"/>
            <stop offset="100%" stop-color="#22030a"/>
          </radialGradient>
        </defs>
        <!-- Outer occult halo ring -->
        <circle cx="60" cy="56" r="50" stroke="#ff536d" stroke-width="0.9" stroke-dasharray="3 5" opacity="0.62"/>
        <!-- Crossed Hermetic iron chains -->
        <path d="M12 22 L108 92" stroke="#5d5366" stroke-width="3.2" stroke-dasharray="7 3"/>
        <path d="M108 22 L12 92" stroke="#5d5366" stroke-width="3.2" stroke-dasharray="7 3"/>
        <path d="M12 22 L108 92" stroke="#c8bcd4" stroke-width="0.9" stroke-dasharray="7 3" opacity="0.65"/>
        <path d="M108 22 L12 92" stroke="#c8bcd4" stroke-width="0.9" stroke-dasharray="7 3" opacity="0.65"/>
        <!-- Cracked crimson blood moon -->
        <circle cx="60" cy="56" r="35" fill="url(#moonCore)" stroke="#ff7a8f" stroke-width="1.8"/>
        <!-- Fractured lunar fissures & crimson craters -->
        <path d="M36 42 L48 52 L43 66 L54 78 M82 34 L70 49 L77 62 L66 80 M58 22 L54 36 L65 44" stroke="#180207" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M36 42 L48 52 L43 66 M82 34 L70 49 L77 62" stroke="#ff99a8" stroke-width="0.7" opacity="0.65"/>
        <!-- Vertical weeping scarlet tears dripping off the moon -->
        <path d="M43 84 L43 102 M54 88 L54 112 M66 86 L66 106 M76 81 L76 96" stroke="#ff2e4c" stroke-width="2" stroke-linecap="round"/>
        <circle cx="43" cy="104" r="2" fill="#ff4762"/>
        <circle cx="54" cy="114" r="2.3" fill="#ff4762"/>
        <circle cx="66" cy="108" r="1.9" fill="#ff4762"/>
        <!-- Ancient Hermetic runes orbiting perimeter -->
        <g fill="#ffb3be" font-family="Georgia,serif" font-size="9" opacity="0.88">
          <text x="56" y="13">☿</text>
          <text x="106" y="59">☽</text>
          <text x="6" y="59">♄</text>
          <text x="56" y="116" opacity="0.55">✦</text>
        </g>
        <!-- Piercing slit inside deepest fissure -->
        <path d="M46 56 Q60 48 74 56 Q60 64 46 56 Z" fill="#120105" stroke="#ffccd3" stroke-width="1.2"/>
        <ellipse cx="60" cy="56" rx="2.6" ry="5" fill="#ff2143"/>
        <circle cx="60" cy="56" r="1" fill="#fff"/>
      </svg>`
    }
  ];

  function getStrikeName(pathway) {
    if (!pathway) return "Arcane Strike";
    const s5 = pathway.sequences?.find(s => s.seq === 5)?.name;
    const s7 = pathway.sequences?.find(s => s.seq === 7)?.name;
    const map = {
      "fool": "Air Bullet Barrage",
      "error": "Logic Theft Strike",
      "door": "Starlight Exile",
      "visionary": "Mind Storm",
      "sun": "Radiant Smite",
      "tyrant": "Thunder Judgment",
      "white-tower": "Spell Analysis",
      "hanged-man": "Shadow Grazing",
      "darkness": "Requiem Sever",
      "death": "Underworld Gaze",
      "twilight-giant": "Dawn Blade",
      "demoness": "Frostfire Mirror",
      "red-priest": "Spear of War",
      "hermit": "Starlight Spell",
      "paragon": "Arcane Railgun",
      "wheel-of-fortune": "Calamity Coin",
      "abyss": "Malice Flame",
      "chained": "Wraith Shackle",
      "black-emperor": "Distort Decree",
      "justiciar": "Verdict: Deprive",
      "mother": "Wild Overgrowth",
      "moon": "Crimson Lance"
    };
    return map[pathway.id] || s5 || s7 || `${pathway.name} Authority`;
  }

  function renderDuel(containerEl, callbacks = {}) {
    if (!containerEl) return;
    setCleanup(null);

    let bossIdx = 0;
    const pathway = resolveBoundPathway(callbacks) || { id: "fool", name: "Fool", accent: "#e6c373", sequences: [] };
    const strikeName = getStrikeName(pathway);

    let bossHp = BOSSES[0].hp;
    let maxBossHp = BOSSES[0].hp;
    let sanity = 100;
    let combo = 0;
    let state = "idle"; // idle | telegraph | open | won | lost
    let ended = false;
    let nextAttackTimer = null;
    let telegraphTimer = null;
    let openTimer = null;
    let extraTimers = [];

    function clearDuelTimers() {
      if (nextAttackTimer) { window.clearTimeout(nextAttackTimer); nextAttackTimer = null; }
      if (telegraphTimer) { window.clearTimeout(telegraphTimer); telegraphTimer = null; }
      if (openTimer) { window.clearTimeout(openTimer); openTimer = null; }
      extraTimers.forEach(id => window.clearTimeout(id));
      extraTimers = [];
    }

    containerEl.innerHTML = `
      <div class="duel-wrap">
        <div class="gm-head">
          <div class="gm-head-left">
            <h3 class="gm-title font-display">Beyonder Duel</h3>
            <p class="gm-sub">↑ Strike · ←/→ Dodge telegraph · ◈ Anchor</p>
          </div>
          <button type="button" class="gm-pill-btn" data-duel-reset>↻ Retry</button>
        </div>

        <div class="gm-chip-row" data-no-tab-swipe>
          ${BOSSES.map((b, i) => `
            <button type="button" class="gm-chip ${i === 0 ? "is-active" : ""}" data-boss-idx="${i}">
              <span>${escapeHtml(b.name.split(" ")[0])}</span>
              <span style="opacity:0.65;font-size:9px;">${escapeHtml(b.vol.split(" · ")[0])}</span>
            </button>
          `).join("")}
        </div>

        <div class="duel-arena" data-no-tab-swipe style="--boss-accent:${BOSSES[0].accent};--p-accent:${escapeHtml(pathway.accent || "#f5dda2")};">
          <div class="duel-boss-hud">
            <div class="duel-boss-meta">
              <h4 class="duel-boss-name font-display" data-boss-name>${escapeHtml(BOSSES[0].name)}</h4>
              <span class="duel-boss-vol" data-boss-vol>${escapeHtml(BOSSES[0].vol)}</span>
            </div>
            <div class="duel-bar-track">
              <div class="duel-bar-ghost" data-hp-ghost style="width:100%;"></div>
              <div class="duel-bar-fill is-hp" data-hp-fill style="width:100%;"></div>
            </div>
            <div class="duel-bar-nums">
              <span>HP</span>
              <span data-hp-text>${BOSSES[0].hp} / ${BOSSES[0].hp}</span>
            </div>
          </div>

          <div class="duel-boss-stage" data-boss-stage>
            <div class="duel-boss-aura"></div>
            <div class="duel-boss-svg" data-boss-svg>${BOSSES[0].svg}</div>
          </div>

          <div class="duel-intent-banner" data-intent>
            <span data-intent-text>Swipe ↑ to unleash ${escapeHtml(strikeName)}!</span>
            <div class="duel-telegraph-bar" data-telegraph-bar></div>
          </div>

          <div class="duel-player-hud">
            <div class="duel-player-row">
              <span class="duel-pathway-tag">◈ ${escapeHtml(pathway.name)} Path · Sanity</span>
              <span class="duel-combo-pill" data-combo-pill>Combo ×0</span>
            </div>
            <div class="duel-bar-track">
              <div class="duel-bar-fill is-sanity" data-san-fill style="width:100%;"></div>
            </div>
            <div class="duel-bar-nums">
              <span class="duel-log-line" data-duel-log>Your anchor holds steady above the fog.</span>
              <span data-san-text>100%</span>
            </div>
          </div>

          <div class="duel-end-overlay" data-duel-end style="display:none;"></div>
        </div>

        <div class="duel-actions">
          <button type="button" class="duel-act-btn is-dodge" data-d-act="dodge">
            <span class="da-ico">⇄</span>
            <span class="da-lbl">Dodge</span>
            <span class="da-sub">Paper Figurine</span>
          </button>
          <button type="button" class="duel-act-btn is-strike" data-d-act="strike">
            <span class="da-ico">↑</span>
            <span class="da-lbl">Strike</span>
            <span class="da-sub">${escapeHtml(strikeName)}</span>
          </button>
          <button type="button" class="duel-act-btn is-anchor" data-d-act="anchor">
            <span class="da-ico">◈</span>
            <span class="da-lbl">Anchor</span>
            <span class="da-sub">+24 Sanity</span>
          </button>
        </div>
      </div>
    `;

    const arena = containerEl.querySelector(".duel-arena");
    const bossNameEl = containerEl.querySelector("[data-boss-name]");
    const bossVolEl = containerEl.querySelector("[data-boss-vol]");
    const bossSvgEl = containerEl.querySelector("[data-boss-svg]");
    const hpFill = containerEl.querySelector("[data-hp-fill]");
    const hpGhost = containerEl.querySelector("[data-hp-ghost]");
    const hpText = containerEl.querySelector("[data-hp-text]");
    const sanFill = containerEl.querySelector("[data-san-fill]");
    const sanText = containerEl.querySelector("[data-san-text]");
    const comboEl = containerEl.querySelector("[data-combo-pill]");
    const intentEl = containerEl.querySelector("[data-intent]");
    const intentText = containerEl.querySelector("[data-intent-text]");
    const teleBar = containerEl.querySelector("[data-telegraph-bar]");
    const logEl = containerEl.querySelector("[data-duel-log]");
    const endEl = containerEl.querySelector("[data-duel-end]");
    const dodgeBtn = containerEl.querySelector('[data-d-act="dodge"]');
    const strikeBtn = containerEl.querySelector('[data-d-act="strike"]');
    const anchorBtn = containerEl.querySelector('[data-d-act="anchor"]');
    const bossBtns = containerEl.querySelectorAll("[data-boss-idx]");
    const resetBtn = containerEl.querySelector("[data-duel-reset]");

    function curBoss() {
      return BOSSES[bossIdx];
    }

    function floatText(text, cls = "is-dmg") {
      const f = document.createElement("div");
      f.className = `duel-float-num ${cls}`;
      f.style.setProperty("--fx", `${(Math.random() - 0.5) * 70}px`);
      f.textContent = text;
      arena.appendChild(f);
      const id = window.setTimeout(() => f.remove(), 920);
      extraTimers.push(id);
    }

    function updateBars() {
      const hpPct = Math.max(0, Math.min(100, (bossHp / maxBossHp) * 100));
      hpFill.style.width = `${hpPct}%`;
      hpGhost.style.width = `${hpPct}%`;
      hpText.textContent = `${Math.max(0, Math.round(bossHp))} / ${maxBossHp}`;

      const sanPct = Math.max(0, Math.min(100, sanity));
      sanFill.style.width = `${sanPct}%`;
      sanFill.classList.toggle("is-danger", sanPct <= 35);
      sanText.textContent = `${Math.round(sanPct)}%`;

      comboEl.textContent = `Combo ×${combo}`;
    }

    function setIntent(mode, msg, durMs = 0) {
      intentEl.classList.toggle("is-warn", mode === "warn");
      intentEl.classList.toggle("is-open", mode === "open");
      arena.classList.toggle("is-telegraph", mode === "warn");
      dodgeBtn.classList.toggle("is-pulse", mode === "warn");
      strikeBtn.classList.toggle("is-pulse", mode === "open");
      intentText.textContent = msg;

      teleBar.style.transition = "none";
      teleBar.style.width = mode === "warn" ? "100%" : "0%";
      if (mode === "warn" && durMs > 0) {
        // Trigger reflow so width animates smoothly
        void teleBar.offsetWidth;
        teleBar.style.transition = `width ${durMs}ms linear`;
        teleBar.style.width = "0%";
      }
    }

    function scheduleNextTelegraph(delayOverride) {
      if (ended) return;
      if (nextAttackTimer) window.clearTimeout(nextAttackTimer);
      const b = curBoss();
      const delay = delayOverride || (b.intervalMs - 600 + Math.random() * 1100);
      nextAttackTimer = window.setTimeout(startTelegraph, delay);
    }

    function startTelegraph() {
      if (ended) return;
      const b = curBoss();
      state = "telegraph";
      setIntent("warn", `⚠ ${b.attackName} — SWIPE ← / → TO DODGE!`, b.telegraphMs);
      window.LOTM_AUDIO?.playWhisper?.();
      haptic("light");

      telegraphTimer = window.setTimeout(() => {
        if (ended || state !== "telegraph") return;
        // Boss strike lands!
        sanity = Math.max(0, sanity - b.atk);
        combo = 0;
        logEl.textContent = `${b.name} strikes your Sanity (-${b.atk})!`;
        floatText(`-${b.atk} SAN`, "is-boss-hit");
        window.LOTM_AUDIO?.playDamage?.();
        window.LOTM_FX?.flash?.("rgba(196,32,48,0.34)", 300);
        window.LOTM_FX?.screenShake?.(10, 280);
        haptic("heavy");
        updateBars();

        state = "idle";
        setIntent("idle", `Strike back! Swipe ↑ for ${strikeName}.`);
        if (sanity <= 0) {
          finishDuel(false);
        } else {
          scheduleNextTelegraph();
        }
      }, b.telegraphMs);
    }

    function openBossWindow(msg) {
      if (ended) return;
      state = "open";
      setIntent("open", msg);
      if (openTimer) window.clearTimeout(openTimer);
      openTimer = window.setTimeout(() => {
        if (ended || state !== "open") return;
        state = "idle";
        setIntent("idle", `Keep pressing! Swipe ↑ for ${strikeName}.`);
      }, 2400);
    }

    function performStrike() {
      if (ended) return;
      const b = curBoss();
      const isCrit = state === "open" || combo >= 3;
      const base = 18 + Math.floor(Math.random() * 10);
      const dmg = Math.round((isCrit ? base * 1.65 : base) + Math.min(14, combo * 2.5));
      bossHp = Math.max(0, bossHp - dmg);
      combo += 1;

      if (state === "open") {
        if (openTimer) window.clearTimeout(openTimer);
        state = "idle";
        setIntent("idle", `Counter landed! Keep attacking!`);
      }

      const ac = elCenter(arena);
      const bc = elCenter(bossSvgEl);
      window.LOTM_AUDIO?.playHit?.(isCrit);
      window.LOTM_FX?.lightning?.(ac.x, ac.y + 90, bc.x, bc.y, isCrit ? "#ffe38e" : (pathway.accent || "#f5dda2"));
      window.LOTM_FX?.burst?.(bc.x, bc.y, isCrit ? "#ffe38e" : (pathway.accent || "#f5dda2"), isCrit ? 26 : 16);
      if (isCrit) {
        window.LOTM_FX?.shockwave?.(bc.x, bc.y, "#ffe38e", 130);
        window.LOTM_FX?.screenShake?.(9, 220);
      } else {
        window.LOTM_FX?.screenShake?.(5, 140);
      }
      haptic(isCrit ? "heavy" : "medium");

      bossSvgEl.classList.remove("is-hit");
      void bossSvgEl.offsetWidth;
      bossSvgEl.classList.add("is-hit");
      const hid = window.setTimeout(() => bossSvgEl.classList.remove("is-hit"), 180);
      extraTimers.push(hid);

      floatText(isCrit ? `CRIT -${dmg}!` : `-${dmg}`, isCrit ? "is-crit" : "is-dmg");
      logEl.textContent = isCrit ? `Devastating ${strikeName}!` : `${strikeName} connects.`;
      updateBars();

      if (bossHp <= 0) finishDuel(true);
    }

    function performDodge() {
      if (ended) return;
      arena.classList.remove("is-dodge-flash");
      void arena.offsetWidth;
      arena.classList.add("is-dodge-flash");

      if (state === "telegraph") {
        if (telegraphTimer) { window.clearTimeout(telegraphTimer); telegraphTimer = null; }
        combo += 1;
        sanity = Math.min(100, sanity + 8);
        window.LOTM_AUDIO?.playSwipe?.(1.3);
        window.LOTM_FX?.burst?.(elCenter(arena).x, elCenter(arena).y, "#9de2ff", 18);
        haptic("medium");
        floatText("FIGURINE DODGE!", "is-dodge");
        logEl.textContent = `Paper Figurine fooled ${curBoss().name}! +8 Sanity.`;
        updateBars();
        openBossWindow("✧ EXPOSED! Swipe ↑ for CRITICAL counter!");
        scheduleNextTelegraph(curBoss().intervalMs + 800);
      } else {
        window.LOTM_AUDIO?.playSwipe?.(0.95);
        haptic("light");
        floatText("EVADE", "is-dodge");
        logEl.textContent = "You slip briefly behind a veil of fog.";
      }
    }

    function performAnchor() {
      if (ended) return;
      const heal = 24;
      sanity = Math.min(100, sanity + heal);
      const ac = elCenter(arena);
      window.LOTM_AUDIO?.playMagicCast?.(587.33);
      window.LOTM_FX?.shockwave?.(ac.x, ac.y + 40, "#9af0b9", 110);
      haptic("medium");
      floatText(`+${heal} SAN`, "is-heal");
      logEl.textContent = "Your Honorific Anchor steadies your mind.";
      updateBars();
    }

    function finishDuel(won) {
      ended = true;
      state = won ? "won" : "lost";
      clearDuelTimers();
      setIntent("idle", won ? "Threat banished!" : "Anchor shattered...");

      const b = curBoss();
      const bc = elCenter(bossSvgEl);

      if (won) {
        window.LOTM_AUDIO?.playAscend?.();
        window.LOTM_FX?.shockwave?.(bc.x, bc.y, "#f5dda2", 220);
        window.LOTM_FX?.burst?.(bc.x, bc.y, b.accent, 40);
        window.LOTM_FX?.runes?.(bc.x, bc.y, 10, "#f5dda2");
        window.LOTM_FX?.flash?.("rgba(245,221,162,0.28)", 320);
        haptic("heavy");

        grantReward(callbacks, {
          coins: b.coins,
          digestion: b.digestion,
          xp: b.xp,
          label: `Defeated ${b.name}`,
          win: true,
          duel: true
        });

        endEl.className = "duel-end-overlay";
        endEl.innerHTML = `
          <div style="font-size:34px;color:#f5dda2;text-shadow:0 0 20px rgba(245,221,162,0.8);">✦</div>
          <h4 class="font-display">Victory Above the Fog</h4>
          <p>${escapeHtml(b.name)} dissolves into drifting crimson sparks.</p>
          <div class="rc-gains" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:4px 0;">
            <span class="rc-gain-badge">+£${b.coins}</span>
            <span class="rc-gain-badge is-dig">+${b.digestion}% Digestion</span>
            <span class="rc-gain-badge">+${b.xp} XP</span>
          </div>
          <div class="duel-end-btns">
            <button type="button" class="gm-pill-btn" data-duel-rematch>Rematch</button>
            <button type="button" class="gm-primary-btn" data-duel-next>Next Threat →</button>
          </div>
        `;
      } else {
        window.LOTM_AUDIO?.playDamage?.();
        window.LOTM_FX?.flash?.("rgba(180,22,36,0.4)", 360);
        haptic("heavy");

        endEl.className = "duel-end-overlay is-loss";
        endEl.innerHTML = `
          <div style="font-size:34px;color:#ff6b78;">☾</div>
          <h4 class="font-display">Lost to the Ravings</h4>
          <p>The whispers overwhelm your anchors. Recite the Honorific Name and rise again.</p>
          <div class="duel-end-btns">
            <button type="button" class="gm-primary-btn" data-duel-rematch>Regain Anchor & Retry</button>
          </div>
        `;
      }

      endEl.style.display = "flex";
      endEl.querySelector("[data-duel-rematch]")?.addEventListener("click", () => startBoss(bossIdx));
      endEl.querySelector("[data-duel-next]")?.addEventListener("click", () => startBoss((bossIdx + 1) % BOSSES.length));
    }

    function startBoss(idx) {
      clearDuelTimers();
      bossIdx = (idx + BOSSES.length) % BOSSES.length;
      const b = curBoss();
      bossHp = b.hp;
      maxBossHp = b.hp;
      sanity = 100;
      combo = 0;
      state = "idle";
      ended = false;

      arena.style.setProperty("--boss-accent", b.accent);
      bossNameEl.textContent = b.name;
      bossVolEl.textContent = b.vol;
      bossSvgEl.innerHTML = b.svg;
      endEl.style.display = "none";
      logEl.textContent = `Facing ${b.name}. Stay anchored!`;
      bossBtns.forEach((btn, i) => btn.classList.toggle("is-active", i === bossIdx));

      updateBars();
      setIntent("idle", `Swipe ↑ to unleash ${strikeName}!`);
      scheduleNextTelegraph(2200);
    }

    // Arena swipe gestures (UP = Strike, LEFT/RIGHT = Dodge)
    let sx = 0, sy = 0, swiping = false;
    arena.addEventListener("pointerdown", e => {
      if (ended || e.target.closest("button")) return;
      swiping = true;
      sx = e.clientX;
      sy = e.clientY;
    });
    arena.addEventListener("pointermove", e => {
      if (!swiping || ended) return;
      window.LOTM_FX?.trail?.(e.clientX, e.clientY, pathway.accent || "#f5dda2");
    });
    arena.addEventListener("pointerup", e => {
      if (!swiping || ended) return;
      swiping = false;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (dy < -36 && Math.abs(dy) >= Math.abs(dx) * 0.85) {
        performStrike();
      } else if (Math.abs(dx) > 40) {
        performDodge();
      }
    });
    arena.addEventListener("pointercancel", () => { swiping = false; });

    strikeBtn.addEventListener("click", performStrike);
    dodgeBtn.addEventListener("click", performDodge);
    anchorBtn.addEventListener("click", performAnchor);
    resetBtn.addEventListener("click", () => {
      window.LOTM_AUDIO?.playClick?.();
      startBoss(bossIdx);
    });
    bossBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        window.LOTM_AUDIO?.playClick?.();
        startBoss(Number(btn.getAttribute("data-boss-idx")) || 0);
      });
    });

    startBoss(0);
    setCleanup(() => {
      ended = true;
      clearDuelTimers();
    });
  }

  /* ============================================================
     GAME HUB (RPG HUD + MODE SWITCHER)
     ============================================================ */
  function mountHub(containerEl, callbacks = {}) {
    if (!containerEl) return;
    setCleanup(null);

    let activeMode = "deck"; // deck | rune | duel

    containerEl.innerHTML = `
      <div class="lotm-game-hub">
        <div class="game-hud-strip" data-hud-strip>
          <div class="game-hud-top">
            <div class="game-rank-pill">
              <div class="game-rank-crest" data-hud-crest>◈</div>
              <div class="game-rank-meta">
                <span class="game-rank-label" data-hud-seq>Seq 9 · Rank</span>
                <span class="game-rank-name font-display" data-hud-rank>Seeker</span>
              </div>
            </div>
            <div class="game-hud-stats">
              <span class="game-stat-chip is-gold" data-hud-coins>£ 0</span>
              <span class="game-stat-chip is-wins" data-hud-wins>⚔ 0</span>
            </div>
          </div>
          <div class="game-hud-bars">
            <div class="game-hud-bar-wrap">
              <div class="game-hud-bar-head"><span>Rank XP</span><b data-hud-xp>0 XP</b></div>
              <div class="game-hud-track"><div class="game-hud-fill is-xp" data-hud-xp-fill style="width:0%"></div></div>
            </div>
            <div class="game-hud-bar-wrap">
              <div class="game-hud-bar-head"><span>Sanity</span><b data-hud-san>100%</b></div>
              <div class="game-hud-track"><div class="game-hud-fill is-sanity" data-hud-san-fill style="width:100%"></div></div>
            </div>
          </div>
        </div>

        <div class="game-mode-tabs" role="tablist" aria-label="Game modes">
          <button type="button" class="game-mode-btn is-active" data-mode="deck" role="tab" aria-selected="true">
            <span class="gm-ico">🂠</span>
            <span class="gm-lbl">Swipe Deck</span>
          </button>
          <button type="button" class="game-mode-btn" data-mode="rune" role="tab" aria-selected="false">
            <span class="gm-ico">✧</span>
            <span class="gm-lbl">Trace Rune</span>
          </button>
          <button type="button" class="game-mode-btn" data-mode="duel" role="tab" aria-selected="false">
            <span class="gm-ico">⚔</span>
            <span class="gm-lbl">Duel Boss</span>
          </button>
        </div>

        <div class="game-stage-mount" data-game-stage></div>
      </div>
    `;

    const crestEl = containerEl.querySelector("[data-hud-crest]");
    const seqEl = containerEl.querySelector("[data-hud-seq]");
    const rankEl = containerEl.querySelector("[data-hud-rank]");
    const coinsEl = containerEl.querySelector("[data-hud-coins]");
    const winsEl = containerEl.querySelector("[data-hud-wins]");
    const xpEl = containerEl.querySelector("[data-hud-xp]");
    const xpFill = containerEl.querySelector("[data-hud-xp-fill]");
    const sanEl = containerEl.querySelector("[data-hud-san]");
    const sanFill = containerEl.querySelector("[data-hud-san-fill]");
    const modeBtns = containerEl.querySelectorAll("[data-mode]");
    const stageEl = containerEl.querySelector("[data-game-stage]");

    function refreshHud() {
      const s = loadStats();
      const r = computeRank(s.xp);
      crestEl.textContent = r.crest;
      seqEl.textContent = `${r.seq} · Hunter Rank`;
      rankEl.textContent = r.title;
      coinsEl.textContent = `£ ${s.coins}`;
      winsEl.textContent = `⚔ ${s.trialsWon}`;
      xpEl.textContent = r.nextXp ? `${s.xp}/${r.nextXp}` : `${s.xp} MAX`;
      xpFill.style.width = `${r.progress}%`;
      sanEl.textContent = `${Math.round(s.sanity)}%`;
      sanFill.style.width = `${Math.round(s.sanity)}%`;
      sanFill.classList.toggle("is-low", s.sanity <= 35);
    }

    hubUpdater = refreshHud;

    function switchMode(mode) {
      activeMode = mode;
      modeBtns.forEach(b => {
        const on = b.getAttribute("data-mode") === mode;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });

      window.LOTM_AUDIO?.playClick?.();
      window.LOTM_AUDIO?.setMood?.(mode === "duel" ? "battle" : "divination");
      window.LOTM_FX?.setMood?.(mode === "duel" ? "battle" : "divination");
      haptic("light");

      // Trigger smooth entrance reflow
      stageEl.style.animation = "none";
      void stageEl.offsetWidth;
      stageEl.style.animation = "";

      if (mode === "deck") renderCardStack(stageEl, callbacks);
      else if (mode === "rune") renderRuneTrial(stageEl, callbacks);
      else if (mode === "duel") renderDuel(stageEl, callbacks);
    }

    modeBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const m = btn.getAttribute("data-mode");
        if (m) switchMode(m);
      });
    });

    refreshHud();
    switchMode(activeMode);
  }

  return {
    getStats,
    mountHub,
    renderCardStack,
    renderRuneTrial,
    renderDuel,
    cleanup() { setCleanup(null); }
  };
})();
