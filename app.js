/* =====================================================================
   THE VEIL OF LIFE — front-end logic
   Consumes window.LIFE_TREE (life_tree.js) and window.VEIL_MODEL (model.js)
   Hard constraint: Homo sapiens node delegates entirely to window.VEIL_MODEL.
   ===================================================================== */
(function () {
  "use strict";

  const T = window.LIFE_TREE;
  const M = window.VEIL_MODEL;           // Mollick's model — referenced, never duplicated
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];

  /* ---- navigation state ---- */
  let path = [T];                        // breadcrumb path: array of nodes root→current
  let drawnTotal = 0, drawnComplex = 0, drawnHuman = 0;

  /* ---- Mollick helper functions (ported from his app.js) ---- */
  const YEARS = {
    paleo:[-190000,-50000], mesolithic:[-50000,-8000], neolithic:[-8000,1],
    classical:[1,1200], latemed:[1200,1650], earlymod:[1650,1750], indust:[1750,1850],
    imperial:[1850,1900], modern1:[1900,1950], modern2:[1950,2000],
    contemp1:[2000,2010], contemp2:[2010,2022]
  };
  const RECENT = new Set(["imperial","modern1","modern2","contemp1","contemp2"]);
  const fmt = n => Math.round(n).toLocaleString("en-US");

  function gauss() {
    let u = 0, v = 0;
    while (!u) u = Math.random();
    while (!v) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function weightedPick(items, weightFn) {
    const tot = items.reduce((s, x) => s + weightFn(x), 0);
    let r = Math.random() * tot;
    for (const item of items) { r -= weightFn(item); if (r <= 0) return item; }
    return items[items.length - 1];
  }

  function yearLabel(eid) {
    const [a, b] = YEARS[eid];
    let y = Math.round(a + Math.random() * (b - a));
    if (y < 0) {
      const v = Math.abs(y);
      const r = v > 10000 ? Math.round(v / 1000) * 1000 : Math.round(v / 100) * 100;
      return `c. ${fmt(r)} BCE`;
    }
    return `c. ${y} CE`;
  }

  function station(eraId) {
    if (RECENT.has(eraId)) {
      const r = Math.random();
      return r < 0.015 ? "a soldier" : r < 0.05 ? "a person of means" : "a worker or commoner";
    }
    const r = Math.random();
    if (r < 0.012) return "a noble or aristocrat";
    if (r < 0.037) return "clergy / a monk";
    if (r < 0.050) return "a full-time warrior";
    if (r < 0.130) return "an enslaved person";
    if (r < 0.210) return "a town-dweller or artisan";
    return "a peasant farmer";
  }

  function humanRole(regionId, eraId) {
    const forage = eraId === "paleo" || eraId === "mesolithic";
    const map = {
      south_asia: forage ? "A forager in the South Asian plains" : "A farmer in the Indian river plains",
      east_asia:  forage ? "A forager in East Asia" : "A farmer in the East Asian river valleys",
      europe:     forage ? "A forager in Ice-Age Europe" : "A peasant tilling European soil",
      ssa:        forage ? "A forager in sub-Saharan Africa" : "A farmer or herder in sub-Saharan Africa",
      mena:       forage ? "A forager of the Near East" : "A cultivator of the Fertile Crescent & Nile",
      sea:        forage ? "A forager of Southeast Asia" : "A wet-rice farmer in Southeast Asia",
      americas:   forage ? "A forager in the Americas" : "A maize or tuber farmer in the Americas",
      central:    forage ? "A forager of inner Eurasia" : "A herder on the Eurasian steppe",
      oceania:    forage ? "A forager of Sahul & the Pacific" : "An islander-cultivator of the Pacific",
    };
    return map[regionId] || "A person of their time";
  }

  /* ---- log-scale bar width for children list ---- */
  // Maps share-as-percent to a 0-100 log scale for visual comparison
  function logBarWidth(shareOfParent) {
    if (shareOfParent == null || shareOfParent <= 0) return 3;
    const pct = shareOfParent * 100;
    // Map log10(pct) from -10 to 2 → 0 to 100%
    const logVal = Math.log10(Math.max(pct, 1e-10));
    const w = (logVal + 10) / 12 * 100;
    return Math.max(3, Math.min(100, w));
  }

  /* ---- format share for display ---- */
  function formatShare(shareOfParent) {
    if (shareOfParent == null) return "???";
    const pct = shareOfParent * 100;
    if (pct >= 99) return ">99%";
    if (pct >= 1) return pct.toFixed(1) + "%";
    if (pct >= 0.01) return pct.toFixed(3) + "%";
    const exp = Math.floor(Math.log10(shareOfParent));
    return `~10<sup>${exp}</sup>`;
  }

  /* ---- format lives count ---- */
  function formatLives(node) {
    if (node.isMollickNode) return "~117 billion";
    if (node.totalLivesDisplay) return node.totalLivesDisplay;
    return "~10?";
  }

  /* ---- format cumulative odds ---- */
  function formatOdds(cumulativeOdds) {
    if (cumulativeOdds >= 0.5) return "1 in 1";
    const exp = Math.round(-Math.log10(Math.max(cumulativeOdds, 1e-50)));
    return `1 in 10<sup>${exp}</sup>`;
  }

  /* ---- update jackpot meter ---- */
  function updateJackpotMeter(node) {
    const odds = node.cumulativeOdds || 1;
    const exp = node.cumulativeExponent || 0;
    const valueEl = $("#jmValue");
    valueEl.innerHTML = formatOdds(odds);
    // pulse animation — restart by removing and re-adding class
    valueEl.classList.remove("pulse");
    void valueEl.offsetWidth;
    valueEl.classList.add("pulse");
    $("#jmAnalogy").textContent = node.analogy || "You exist. Start here.";
    const barW = Math.max(3, 100 - exp * 2.4);
    $("#jmBar").style.width = barW + "%";
    $("#jmBar").style.background = exp > 20
      ? `linear-gradient(90deg,#4a0e0e,var(--ember))`
      : `linear-gradient(90deg,var(--ember-lo),var(--gold))`;
  }

  /* ---- render breadcrumb ---- */
  function renderBreadcrumb() {
    const el = $("#breadcrumb");
    el.innerHTML = path.map((node, i) => {
      const isLast = i === path.length - 1;
      return `${i > 0 ? '<span class="bc-sep">▸</span>' : ''}
        <span class="bc-item${isLast ? ' active' : ''}" data-idx="${i}">${node.label}</span>`;
    }).join("");
    $$(".bc-item").forEach(item => {
      if (!item.classList.contains("active")) {
        item.addEventListener("click", () => {
          const idx = +item.dataset.idx;
          path = path.slice(0, idx + 1);
          renderAll();
        });
      }
    });
  }

  /* ---- render vignette card ---- */
  function renderVignette(node) {
    const el = $("#vignetteCard");
    // kingdom accent: use path[1] (top-level kingdom we're under)
    const kingdomNode = path.length > 1 ? path[1] : null;
    const kingdomClass = kingdomNode ? `kingdom-${kingdomNode.id}` : "";
    el.className = `vignette-card reveal in ${kingdomClass}`;
    // restart appear animation
    el.classList.remove("vc-appear");
    void el.offsetWidth;
    el.classList.add("vc-appear");
    if (node.isMollickNode) el.classList.add("mollick-node");

    const d = node.topDraw;
    const isPerson = node.person === "second";
    const youLabel = isPerson ? "You" : "It";

    let conditionsHtml = "";
    if (node.isMollickNode && M) {
      // Use Mollick's CONDITION data for the most common era (neolithic)
      const neoCond = M.CONDITION.neolithic;
      conditionsHtml = `
        <div class="conditions-table">
          <div class="ct-head">Typical conditions · Mollick's data</div>
          <div class="ct-row">
            <span class="ct-label">Extreme poverty</span>
            <span class="ct-val">${Math.round(neoCond.poverty*100)}%</span>
          </div>
          <div class="ct-row">
            <span class="ct-label">Child mortality (before 15)</span>
            <span class="ct-val">${Math.round(neoCond.childDeath*100)}%</span>
          </div>
          <div class="ct-row">
            <span class="ct-label">Adult literacy</span>
            <span class="ct-val">${Math.round(neoCond.literate*100)}%</span>
          </div>
          <div class="ct-row">
            <span class="ct-label">Life expectancy at birth</span>
            <span class="ct-val">~${neoCond.le} years</span>
          </div>
          <p class="ct-note" style="margin-top:8px;font-size:12px;color:var(--bone-faint)">
            Neolithic era (39% of all human births). Full distribution at
            <a href="https://veil-of-history.netlify.app" target="_blank" rel="noopener">Mollick's Veil of History ↗</a>
          </p>
        </div>`;
    } else if (node.conditions && node.conditions.length) {
      conditionsHtml = `
        <div class="conditions-table">
          <div class="ct-head">Conditions at this level</div>
          ${node.conditions.map(c => `
            <div class="ct-row">
              <span class="ct-label">${c.label}</span>
              <span class="ct-val">${c.value}</span>
            </div>
            ${c.note ? `<div class="ct-row"><span class="ct-note">${c.note}</span></div>` : ''}
          `).join("")}
        </div>`;
    }

    const neverList = d.neverExperiences && d.neverExperiences.length
      ? d.neverExperiences.map(x => `<span style="color:var(--bone-faint)">${x}</span>`).join(", ")
      : "—";

    const mollickBadge = node.isMollickNode ? `
      <div class="mollick-badge">
        ↳ Full human distribution at <a href="https://veil-of-history.netlify.app" target="_blank" rel="noopener">Mollick's Veil of History ↗</a>
      </div>` : "";

    const jackpotLine = d.jackpotOddsToNext ? `
      <div class="vc-jackpot">Next jackpot: ${d.jackpotOddsToNext}</div>` : "";

    el.innerHTML = `
      <div class="vc-kingdom">${node.label} · Most probable life</div>
      <div class="vc-species">${d.species}</div>
      <div class="vc-location">${d.location}</div>
      <div class="vc-meta">
        <div class="vc-row">
          <span class="vc-key">Duration</span>
          <span class="vc-val">${d.duration}${d.humanComparison ? ` <span style="color:var(--bone-faint);font-size:12px">— ${d.humanComparison}</span>` : ''}</span>
        </div>
        <div class="vc-row">
          <span class="vc-key">${youLabel} ${isPerson ? "do" : "does"}</span>
          <span class="vc-val" style="max-width:30ch;text-align:right">${d.whatYouDo}</span>
        </div>
        <div class="vc-row">
          <span class="vc-key">Never experiences</span>
          <span class="vc-val" style="max-width:28ch;text-align:right;font-size:13px">${neverList}</span>
        </div>
        <div class="vc-row">
          <span class="vc-key">Greatest threat</span>
          <span class="vc-val" style="max-width:28ch;text-align:right">${d.greatestThreat}</span>
        </div>
      </div>
      ${conditionsHtml}
      <div class="vc-note">${d.philosophicalNote}</div>
      ${jackpotLine}
      ${mollickBadge}
    `;
  }

  /* ---- render children list ---- */
  function renderChildren(node) {
    const el = $("#childrenList");

    if (!node.children || node.children.length === 0) {
      el.innerHTML = `<div class="leaf-indicator">
        <p>${node.isMollickNode
          ? 'This is the final level. <a href="https://veil-of-history.netlify.app" target="_blank" rel="noopener">Mollick\'s Veil of History</a> explores the full human distribution — eras, regions, conditions, and the draw.'
          : 'This is a leaf node — no further subdivision in this model.'}</p>
      </div>`;
      return;
    }

    const isLogScale = node.children.some(c => c.shareOfParent != null && c.shareOfParent < 0.01);

    el.innerHTML = `
      <div class="cl-head">Navigate into a branch</div>
      ${node.children.map(child => {
        const shareHtml = formatShare(child.shareOfParent);
        const barW = logBarWidth(child.shareOfParent);
        const isUnit = child.unitProblem;
        return `
          <div class="child-item${isUnit ? ' unit-problem' : ''}" data-id="${child.id}">
            <div class="ci-head">
              <span class="ci-label">${child.label}</span>
              <span class="ci-share">${shareHtml}</span>
            </div>
            <div class="ci-sub">${child.sublabel || ''}</div>
            <div class="ci-bar-wrap">
              <div class="ci-bar" data-w="${barW}" style="width:0%"></div>
            </div>
            <div class="ci-lives">
              ${child.totalLivesDisplay || '???'} lives ever
              ${isUnit ? ' · <em style="color:var(--bone-faint)">unit undefined — excluded from odds</em>' : ''}
            </div>
            ${isUnit ? '' : '<span class="ci-arrow">→</span>'}
          </div>`;
      }).join("")}
      ${isLogScale ? '<div class="log-note">Bar width is log-scale — bacteria at 99.99% and archaea at 0.001% are both visible. All lengths are orders of magnitude apart.</div>' : ''}
    `;

    // animate bars
    requestAnimationFrame(() => {
      $$(".ci-bar[data-w]", el).forEach(b => {
        b.style.transition = "width .9s cubic-bezier(.22,1,.36,1)";
        b.style.width = b.dataset.w + "%";
      });
    });

    // click handlers
    $$(".child-item:not(.unit-problem)", el).forEach(item => {
      item.addEventListener("click", () => {
        const childId = item.dataset.id;
        const child = node.children.find(c => c.id === childId);
        if (child) navigateTo(child);
      });
    });
  }

  /* ---- navigate to a node ---- */
  function navigateTo(node) {
    path.push(node);
    renderAll();
    // smooth scroll to navigator
    const nav = $("#navigator");
    if (nav) nav.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---- find a node by id anywhere in the tree ---- */
  function findNodeById(node, id) {
    if (node.id === id) return node;
    if (node.children) {
      for (const c of node.children) {
        const found = findNodeById(c, id);
        if (found) return found;
      }
    }
    return null;
  }

  /* ---- build the full root→target path ---- */
  function buildPath(node, target, current = []) {
    const p = [...current, node];
    if (node.id === target.id) return p;
    if (node.children) {
      for (const c of node.children) {
        const r = buildPath(c, target, p);
        if (r) return r;
      }
    }
    return null;
  }

  /* ---- navigate directly to any node in the tree ---- */
  function navigateToNode(target) {
    const newPath = buildPath(T, target);
    if (newPath) {
      path = newPath;
      renderAll();
      const nav = $("#navigator");
      if (nav) nav.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ---- render the full-tree sidebar ---- */
  function renderTreeSidebar() {
    const el = $("#treeSidebar");
    if (!el) return;

    const currentNode = path[path.length - 1];
    const pathIds = new Set(path.map(n => n.id));

    function renderNode(node, depth) {
      const isCurrent  = node.id === currentNode.id;
      const isAncestor = pathIds.has(node.id) && !isCurrent;
      const isMollick  = !!node.isMollickNode;
      const isUnit     = !!node.unitProblem;
      const hasKids    = node.children && node.children.length > 0;

      const cls = ["ts-node",
        isCurrent  ? "ts-current"  : "",
        isAncestor ? "ts-ancestor" : "",
        isMollick  ? "ts-mollick"  : "",
        isUnit     ? "ts-unit"     : "",
      ].filter(Boolean).join(" ");

      const icon = isCurrent ? "▶" : (hasKids ? "└" : "·");
      let pct = "";
      if (node.shareOfParent != null && node.shareOfParent < 1) {
        pct = `<span class="ts-pct">${formatShare(node.shareOfParent)}</span>`;
      }
      const star = isMollick ? `<span class="ts-star">★</span>` : "";

      const wrapOpen  = isMollick ? `<div class="ts-mollick-wrap">` : "";
      const wrapClose = isMollick ? `</div>` : "";

      let html = `${wrapOpen}<div class="${cls}" data-id="${node.id}" style="--depth:${depth}">
        <span class="ts-icon">${icon}</span>
        <span class="ts-label">${node.label}</span>${pct}${star}
      </div>`;

      if (hasKids) {
        for (const child of node.children) {
          html += renderNode(child, depth + 1);
        }
      }
      html += wrapClose;
      return html;
    }

    el.innerHTML = `
      <div class="ts-head">Life Tree</div>
      <div class="ts-subhead">Click any level to explore</div>
      ${renderNode(T, 0)}
    `;

    // click handlers — navigate directly to any node
    $$(".ts-node:not(.ts-unit)", el).forEach(item => {
      item.addEventListener("click", () => {
        const target = findNodeById(T, item.dataset.id);
        if (target) navigateToNode(target);
      });
    });
  }

  /* ---- render all navigator components ---- */
  function renderAll() {
    const node = path[path.length - 1];
    renderBreadcrumb();
    renderVignette(node);
    renderChildren(node);
    renderTreeSidebar();
    updateJackpotMeter(node);
    // update draw level label
    const drawLabel = $("#drawLevelLabel");
    if (drawLabel) drawLabel.textContent = node.label;
  }

  /* ---- EMERGENCE TIMELINE ---- */
  const EMERGENCE_EVENTS = [
    { id: "bacteria",    label: "Bacteria",          mya: 3800, color: "#1a5c3a" },
    { id: "archaea",     label: "Archaea",            mya: 3500, color: "#1e3a5c" },
    { id: "eukaryotes",  label: "Eukaryotes",         mya: 2100, color: "#2e4a6a" },
    { id: "multicell",   label: "Multicellular life", mya: 800,  color: "#3a3a2a" },
    { id: "animals",     label: "Animals",            mya: 600,  color: "#5a3a1a" },
    { id: "land_plants", label: "Land plants",        mya: 470,  color: "#3a5a1a" },
    { id: "insects",     label: "Insects",            mya: 400,  color: "#6a4a1a" },
    { id: "tetrapods",   label: "Tetrapods",          mya: 375,  color: "#7a3a1a" },
    { id: "mammals",     label: "Mammals",            mya: 200,  color: "#8a3a20" },
    { id: "birds",       label: "Birds",              mya: 150,  color: "#6a4a30" },
    { id: "primates",    label: "Primates",           mya: 55,   color: "#9a3020" },
    { id: "humans",      label: "Homo sapiens",       mya: 0.3,  color: "#cf5b3c" },
  ];

  // Log scale: map MYA to 0-100% (old=left, recent=right)
  const LOG_MIN = Math.log10(0.1);   // 0.1 Mya
  const LOG_MAX = Math.log10(4000);  // 4000 Mya
  function myaToPos(mya) {
    const logMya = Math.log10(Math.max(mya, 0.05));
    // old = left (0%), recent = right (100%)
    const frac = (logMya - LOG_MIN) / (LOG_MAX - LOG_MIN);
    return (1 - frac) * 100;
  }

  function renderEmergenceTimeline() {
    const el = $("#emergenceTimeline");
    if (!el) return;

    const eventsHtml = EMERGENCE_EVENTS.map((ev, i) => {
      const pos = myaToPos(ev.mya);
      const above = i % 2 === 0; // alternate above / below the scale line
      const timeLabel = ev.mya >= 1000 ? `${(ev.mya/1000).toFixed(1)} Bya`
                       : ev.mya >= 1 ? `${Math.round(ev.mya)} Mya`
                       : `${Math.round(ev.mya * 1000)} kya`;
      return `<div class="et-event ${above ? 'et-above' : 'et-below'}" style="left:${pos}%">
        <div class="et-dot" style="border-color:${ev.color};background:var(--ink)"></div>
        <div class="et-line" style="background:${ev.color}55"></div>
        <div class="et-label">
          <span class="et-name">${ev.label}</span>
          <span class="et-time">${timeLabel}</span>
        </div>
      </div>`;
    }).join("");

    el.innerHTML = `
      <div class="et-scale">${eventsHtml}</div>
      <div class="et-axis-labels">
        <span>← older</span>
        <span>· logarithmic scale ·</span>
        <span>recent →</span>
      </div>
      <p style="margin-top:24px;color:var(--bone-faint);font-size:14px;font-style:italic">
        3.8 billion years of microbial accumulation before complex life — the visual argument for the lottery's result.
      </p>
    `;
  }

  /* ---- DRAW A LIFE ---- */

  function drawLifeAtNode(node) {
    drawnTotal++;
    const ticket = $("#ticket");
    const lot = String(Math.floor(Math.random() * 900000 + 100000));

    if (node.isMollickNode || node.id === "homo_sapiens") {
      drawHumanLife(ticket, lot);
      drawnHuman++;
    } else if (!node.children) {
      // leaf non-human node: draw from this node's topDraw
      drawLeafLife(node, ticket, lot);
    } else {
      // internal node: pick a child weighted by totalLives, recurse
      const eligible = node.children.filter(c => !c.unitProblem && c.totalLives != null);
      if (!eligible.length) { drawLeafLife(node, ticket, lot); return; }
      const picked = weightedPick(eligible, c => c.totalLives);
      drawLifeAtNodeDirect(picked, ticket, lot);
    }

    updateDrawTally();
  }

  function drawLifeAtNodeDirect(node, ticket, lot) {
    if (node.isMollickNode || node.id === "homo_sapiens") {
      drawHumanLife(ticket, lot);
      drawnHuman++;
    } else if (!node.children) {
      drawLeafLife(node, ticket, lot);
    } else {
      const eligible = node.children.filter(c => !c.unitProblem && c.totalLives != null);
      if (!eligible.length) { drawLeafLife(node, ticket, lot); return; }
      const picked = weightedPick(eligible, c => c.totalLives);
      drawLifeAtNodeDirect(picked, ticket, lot);
    }
  }

  function drawLeafLife(node, ticket, lot) {
    const d = node.topDraw;
    const isComplex = ["fish","aves","reptilia","mammalia","rodentia_chiroptera",
      "other_mammals","primates","non_human_primates"].includes(node.id);
    if (isComplex) drawnComplex++;

    ticket.className = "ticket";
    ticket.innerHTML = `
      <div class="stub"><span>LOT № ${lot}</span><span>${node.label}</span></div>
      <div class="verdict">A <span class="em">${d.species}</span></div>
      <div class="meta">
        <div><span>Kingdom</span><span>${node.label}</span></div>
        <div><span>Location</span><span>${d.location.length > 50 ? d.location.slice(0,50)+'…' : d.location}</span></div>
        <div><span>Duration</span><span>${d.duration}</span></div>
        <div><span>Greatest threat</span><span>${d.greatestThreat.slice(0,60)}${d.greatestThreat.length > 60 ? '…':''}</span></div>
      </div>
      <div class="fate">${d.philosophicalNote}</div>
    `;
    void ticket.offsetWidth;
    ticket.classList.add("ticket-appear");
  }

  function drawHumanLife(ticket, lot) {
    // HARD CONSTRAINT: use window.VEIL_MODEL exclusively for human draws
    const era = weightedPick(M.ERAS, e => e.births);
    const row = M.SHARES[era.id];
    const reg = weightedPick(M.REGIONS.map((r, i) => ({ r, w: row[i] })), x => x.w).r;
    const c = M.CONDITION[era.id];
    const sex = Math.random() < 0.5 ? "girl" : "boy";
    const poor = Math.random() < c.poverty;
    const diedYoung = Math.random() < c.childDeath;
    const literate = !diedYoung && Math.random() < c.literate;
    let age, fate;
    if (diedYoung) {
      age = Math.max(0, Math.round(Math.random() * Math.random() * 14));
      fate = age < 1 ? "Did not survive the first year of life." : `Died in childhood, at age ${age}.`;
    } else {
      const mean = Math.max(48, c.le + 24);
      age = Math.min(98, Math.max(16, Math.round(mean + gauss() * 13)));
      fate = `Lived to about ${age}.`;
    }
    const stn = station(era.id);
    const elec = Math.random() < (M.AMENITY.electricity[era.id] || 0);
    const san = Math.random() < (M.AMENITY.sanitation[era.id] || 0);
    const comforts = elec && san ? "Electricity & plumbing"
      : elec ? "Electricity, no plumbing"
      : san ? "Plumbing, no electricity"
      : "Neither";
    const yr = yearLabel(era.id);
    const role = humanRole(reg.id, era.id);

    if (!poor && !diedYoung && (era.id === "contemp1" || era.id === "contemp2")) drawnComplex++;

    ticket.className = "ticket";
    ticket.innerHTML = `
      <div class="stub"><span>LOT № ${lot}</span><span>${yr}</span></div>
      <div class="verdict">A ${sex}, <span class="em">${role.replace(/^An? /, '')}</span>.</div>
      <div class="meta">
        <div><span>Era</span><span>${era.label}</span></div>
        <div><span>Region</span><span>${reg.label}</span></div>
        <div><span>Station</span><span>${stn[0].toUpperCase() + stn.slice(1)}</span></div>
        <div><span>Standard of living</span><span>${poor ? "Extreme poverty" : "Above subsistence"}</span></div>
        <div><span>Literacy</span><span>${literate ? "Could read" : "Illiterate"}</span></div>
        <div><span>Modern comforts</span><span>${comforts}</span></div>
        <div><span>Lifespan</span><span>${diedYoung ? "Age " + age : "~" + age + " years"}</span></div>
      </div>
      <div class="fate">${fate}</div>
    `;
    void ticket.offsetWidth;
    ticket.classList.add("ticket-appear");
  }

  function updateDrawTally() {
    const tally = $("#drawTally");
    if (!tally) return;
    const complexPct = drawnTotal ? (drawnComplex / drawnTotal * 100).toFixed(0) : 0;
    tally.innerHTML = `<b>${drawnTotal}</b> ${drawnTotal === 1 ? 'life' : 'lives'} drawn
      &nbsp;·&nbsp; <b>${drawnComplex}</b> (${complexPct}%) landed something complex
      &nbsp;·&nbsp; <b>${drawnHuman}</b> human`;
  }

  /* ---- SCROLL REVEAL ---- */
  function observe() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        // animate CI bars
        $$("[data-w]", en.target).forEach(b => { b.style.width = b.dataset.w + "%"; });
        io.unobserve(en.target);
      });
    }, { threshold: 0.1 });
    $$(".reveal").forEach(el => io.observe(el));
  }

  /* ---- BOOT ---- */
  document.addEventListener("DOMContentLoaded", () => {
    // initial render
    renderAll();
    renderEmergenceTimeline();
    observe();

    // jackpot meter toggle
    const jmMeter = document.getElementById("jackpotMeter");
    const jmToggle = document.getElementById("jmToggle");
    if (jmToggle && jmMeter) {
      jmToggle.addEventListener("click", () => {
        jmMeter.classList.toggle("jm-mini");
        const mini = jmMeter.classList.contains("jm-mini");
        jmToggle.textContent = mini ? "+" : "−";
        jmToggle.title = mini ? "Expand" : "Minimize";
      });
    }

    // draw buttons
    $("#drawBtn").addEventListener("click", () => {
      const currentNode = path[path.length - 1];
      drawLifeAtNode(currentNode);
    });

    $("#drawHumanBtn").addEventListener("click", () => {
      drawnTotal++;
      drawnHuman++;
      const ticket = $("#ticket");
      const lot = String(Math.floor(Math.random() * 900000 + 100000));
      drawHumanLife(ticket, lot);
      updateDrawTally();
    });
  });

})();
