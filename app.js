/* Layers — dependency-free SPA.
   Hash routing, localStorage progress, animated SVG lesson diagrams,
   speech-synthesis narration and generated quizzes. */
(function () {
  "use strict";

  /* ---------- data ---------- */
  var TRACKS = (window.LAYERS_DATA && window.LAYERS_DATA.tracks) || [];
  /* Published custom lessons (Admin CMS, localStorage) merge into their
     track/module before LESSONS is built, so catalog, search, outline,
     track pages and the player all see them like built-in lessons. */
  var CUSTOM_KEY = "layers-custom-lessons-v1";
  function loadCustomLessons() {
    try {
      var list = JSON.parse(localStorage.getItem(CUSTOM_KEY) || "[]");
      return Array.isArray(list) ? list.filter(function (r) { return r && r.id && r.title; }) : [];
    } catch (e) { return []; }
  }
  function saveCustomLessons(list) {
    try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(list)); } catch (e) {}
  }
  (function mergeCustomLessons() {
    loadCustomLessons().filter(function (r) { return r.status === "published"; })
      .forEach(function (r) {
        var track = TRACKS.filter(function (t) { return t.id === r.trackId; })[0] || TRACKS[0];
        if (!track) return;
        var modTitle = (r.moduleTitle || "Your lessons").trim() || "Your lessons";
        var mod = track.modules.filter(function (m) { return m.title === modTitle; })[0];
        if (!mod) {
          mod = { eyebrow: "Your lessons", title: modTitle,
            description: "Lessons you created in Layers Studio / Admin CMS, stored in this browser.",
            lessons: [] };
          track.modules.push(mod);
        }
        if (mod.lessons.some(function (l) { return l.id === r.id; })) return;
        mod.lessons.push({ id: r.id, title: r.title, blurb: r.blurb || "",
          level: r.level || "Beginner", minutes: Math.max(1, Math.min(60, +r.minutes || 8)),
          archetype: r.archetype || "agent", custom: true, customContent: r });
      });
  })();
  var LESSONS = [], BY_ID = {}, TRACK_BY_ID = {};
  TRACKS.forEach(function (track) {
    TRACK_BY_ID[track.id] = track;
    track.lessons = [];
    track.modules.forEach(function (mod) {
      mod.lessons.forEach(function (l) {
        var lesson = Object.assign({}, l, {
          trackId: track.id, trackName: track.name, trackColor: track.color,
          moduleTitle: mod.title, order: LESSONS.length
        });
        LESSONS.push(lesson); track.lessons.push(lesson); BY_ID[lesson.id] = lesson;
      });
    });
  });
  var TOTAL_MINUTES = LESSONS.reduce(function (s, l) { return s + l.minutes; }, 0);
  /* hand-authored flagship content (content.js, loaded before app.js) */
  var CONTENT = window.LAYERS_CONTENT || { coreOrder: [], lessons: {} };
  var CORE_ORDER = (CONTENT.coreOrder || []).filter(function (id) { return BY_ID[id]; });
  function flagship(lesson) { return CONTENT.lessons[lesson.id] || null; }
  function isCore(lesson) { return !!flagship(lesson); }
  TRACKS.forEach(function (track) {
    track.modules.forEach(function (mod) {
      mod.lessons.forEach(function (l, i) {
        if (BY_ID[l.id]) BY_ID[l.id].prevInModule = i > 0 ? mod.lessons[i - 1].id : null;
      });
    });
  });

  /* ---------- state ---------- */
  var KEY = "layers-state-v1";
  var THEME_KEY = "layers-theme-v3"; /* v3: light is the whole-site default (30p); stored dark from testing ignored once */
  var state = { completed: [], bookmarks: [], theme: "light", lastLesson: null, quiz: {}, seen: {}, captions: true, guided: true, activity: [], name: "" };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* fresh start */ }
  try { state.theme = localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light"; }
  catch (e) { state.theme = "light"; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function isDone(id) { return state.completed.indexOf(id) >= 0; }
  function isBookmarked(id) { return state.bookmarks.indexOf(id) >= 0; }
  function seenScenes(id) { return (state.seen && state.seen[id]) || []; }
  function markSceneSeen(id, i) {
    if (!state.seen) state.seen = {};
    var list = state.seen[id] || (state.seen[id] = []);
    if (list.indexOf(i) < 0) {
      list.push(i); save();
      var l = BY_ID[id];
      if (l && typeof logActivity === "function") {
        logActivity(l, l.minutes / Math.max(1, sceneCount(l)), "scene");
      }
    }
  }
  function inProgressLessons() {
    return LESSONS.filter(function (l) { return !isDone(l.id) && seenScenes(l.id).length > 0; });
  }
  function nextLesson() {
    var last = state.lastLesson && BY_ID[state.lastLesson];
    if (last && !isDone(last.id)) return last;
    if (last && LESSONS[last.order + 1]) return LESSONS[last.order + 1];
    return LESSONS.filter(function (l) { return !isDone(l.id); })[0] || LESSONS[0];
  }
  function toggleIn(list, id) {
    var i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    save();
  }

  /* ---------- helpers ---------- */
  var app = document.getElementById("app");
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var GLOSSARY = {
    "token": "A small piece of text (often part of a word) that a model reads and writes.",
    "tokens": "Small pieces of text (often parts of words) that a model reads and writes.",
    "embedding": "A list of numbers that captures the meaning of text, so similar meanings sit close together.",
    "embeddings": "Lists of numbers that capture meaning, so similar meanings sit close together.",
    "vector": "A list of numbers, used here to represent meaning or features.",
    "inference": "Running a trained model to get an answer (as opposed to training it).",
    "latency": "How long something takes, from request to response.",
    "cache": "A fast copy kept nearby so repeat work is cheap.",
    "queue": "A waiting line for work, so bursts do not overwhelm the system.",
    "agent": "Software that uses a model plus tools to pursue a goal over several steps.",
    "mcp": "Model Context Protocol: a standard way for apps to offer tools and data to models.",
    "rag": "Retrieval-augmented generation: look up evidence first, then answer from it.",
    "eval": "A repeatable test that scores AI quality, like unit tests for behaviour.",
    "evals": "Repeatable tests that score AI quality, like unit tests for behaviour.",
    "guardrail": "A check outside the model that blocks unsafe or invalid actions.",
    "guardrails": "Checks outside the model that block unsafe or invalid actions.",
    "prompt": "The instruction and context you give a model.",
    "context window": "How much text a model can consider at once, measured in tokens.",
    "fine-tuning": "Extra training that adjusts a model for a specific job or style.",
    "hallucination": "A confident answer that is made up or unsupported.",
    "throughput": "How much work finishes per second.",
    "idempotency": "Doing the same operation twice has the same effect as doing it once.",
    "sharding": "Splitting data across many machines so each holds one slice.",
    "replication": "Keeping copies of data on several machines for safety and speed.",
    "canary": "Releasing to a tiny slice of traffic first to catch problems early.",
    "drift": "When live data slowly stops looking like the data a model trained on."
  };
  function glossify(text) {
    var terms = Object.keys(GLOSSARY).sort(function (a, b) { return b.length - a.length; });
    var used = {};
    return esc(text).replace(new RegExp("\\b(" + terms.join("|") + ")\\b", "gi"), function (m) {
      var key = m.toLowerCase();
      if (used[key]) return m;
      used[key] = true;
      return '<span class="gloss" tabindex="0" data-def="' + esc(GLOSSARY[key]) + '">' + m + "</span>";
    });
  }
  function simpleFor(lesson) {
    if (lesson && lesson.customContent) {
      var cc = lesson.customContent;
      return { simple: cc.simple || lesson.blurb, analogy: cc.analogy || "",
        glossary: cc.glossary || [] };
    }
    var f = flagship(lesson);
    if (f) return f;
    var a = archetypeOf(lesson), names = a.nodes.map(function (n) { return n[0]; });
    return {
      simple: lesson.blurb,
      analogy: "Follow the handoffs. " + names[0] + " sends work to " + names[2] + ". " + names[5] + " returns the result. Check the data at each handoff.",
      glossary: Object.keys(GLOSSARY).filter(function (t) {
        return (lesson.title + " " + lesson.blurb).toLowerCase().indexOf(t) >= 0;
      }).slice(0, 5).map(function (t) { return [t, GLOSSARY[t]]; })
    };
  }
  function hashCode(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function seededShuffle(arr, seed) {
    var a = arr.slice(), s = seed || 1;
    function rnd() { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  var ICON = {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12.5 5 5L20 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5Z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h3.5v16H7zM13.5 4H17v16h-3.5z" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    voice: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3.5 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    restart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 3v4h-4"/></svg>',
    fullscreen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'
  };
  function newBadge(l) {
    return l && l.isNew ? '<span class="new-badge sm">NEW</span>' : "";
  }
  function coreBadge(l) {
    return l && isCore(l) ? '<span class="core-badge" title="One of the 28 core lessons">\u2605 Core</span>' : "";
  }
  function chips(l) {
    return coreBadge(l) + (l.isNew ? '<span class="new-badge sm">NEW</span>' : "") +
      '<span class="chip level-' + esc(l.level) + '">' + esc(l.level) + '</span>' +
      '<span class="chip">' + ICON.clock + " " + l.minutes + ' min</span>' +
      (isDone(l.id) ? '<span class="chip" style="color:var(--green)">Completed</span>' : "");
  }
  function bookmarkBtn(l) {
    return '<button type="button" class="bookmark-btn' + (isBookmarked(l.id) ? " on" : "") +
      '" data-bookmark="' + esc(l.id) + '" aria-label="' + (isBookmarked(l.id) ? "Remove bookmark from " : "Bookmark ") +
      esc(l.title) + '" aria-pressed="' + isBookmarked(l.id) + '">' + ICON.bookmark + "</button>";
  }
  function lessonCard(l) {
    return '<article class="card lesson-card hoverable">' +
      '<div class="meta-row"><span class="dot" style="background:' + esc(l.trackColor) + '"></span>' + esc(l.trackName) + "</div>" +
      '<h3><a href="#/lesson/' + esc(l.id) + '">' + esc(l.title) + "</a></h3><p>" + esc(l.blurb) + "</p>" +
      '<div class="meta-row">' + chips(l) + '<span style="margin-left:auto">' + bookmarkBtn(l) + "</span></div></article>";
  }
  function lessonRow(l) {
    return '<div class="lesson-row"><span class="check-badge' + (isDone(l.id) ? " done" : "") + '" aria-hidden="true">' + ICON.check + "</span>" +
      '<div class="grow"><h4><a href="#/lesson/' + esc(l.id) + '">' + esc(l.title) + "</a> " + newBadge(l) + "</h4><p>" + esc(l.blurb) + "</p></div>" +
      '<span class="chip level-' + esc(l.level) + '">' + esc(l.level) + '</span><span class="chip">' + l.minutes + " min</span>" +
      bookmarkBtn(l) + "</div>";
  }
  function trackProgress(track) {
    var done = track.lessons.filter(function (l) { return isDone(l.id); }).length;
    return { done: done, total: track.lessons.length, pct: track.lessons.length ? Math.round(done / track.lessons.length * 100) : 0 };
  }
  var TRACK_ICONS = {
    shield: '<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m9 12 2.2 2.2L15.5 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    pulse: '<path d="M3 12h4l2.5-6 4 12 2.5-6H21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    spark: '<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="18.5" cy="17.5" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/>',
    code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    gear: '<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    tree: '<circle cx="12" cy="5" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="6" cy="19" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="19" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10.8 7 7.2 16.8M13.2 7l3.6 9.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    cycle: '<path d="M20 12a8 8 0 1 1-2.3-5.6M20.5 3.5v4h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    globe: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9Z" fill="none" stroke="currentColor" stroke-width="2"/>',
    database: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.5 5.5v13c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8v-13M4.5 12c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8" fill="none" stroke="currentColor" stroke-width="2"/>',
    megaphone: '<path d="M4 11v3l11 5V6L4 11ZM4 11H3a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h1m11 5v2.5a1.5 1.5 0 0 1-3 0V17" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    book: '<path d="M5 4h13a1 1 0 0 1 1 1v15H6a1 1 0 0 1-1-1V4Zm0 15a1 1 0 0 1 1-1h13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M17 13.5v7M13.5 17h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  };
  /* Distinct small glyph per module topic (original stroke artwork in a
     Lucide-like style; no icon-library paths copied). */
  var MODULE_GLYPHS = {
    sparkle: '<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4Z" fill="currentColor"/><circle cx="19" cy="18" r="1.8" fill="currentColor"/>',
    robot: '<rect x="5" y="9" width="14" height="10" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9V5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="4" r="1.6" fill="currentColor"/><circle cx="9.5" cy="13.5" r="1.4" fill="currentColor"/><circle cx="14.5" cy="13.5" r="1.4" fill="currentColor"/><path d="M9.5 17a3.5 2.5 0 0 0 5 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 17v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    memory: '<rect x="4" y="6" width="16" height="4" rx="2" fill="currentColor"/><rect x="4" y="12" width="16" height="4" rx="2" fill="currentColor" opacity=".6"/><rect x="4" y="18" width="10" height="3" rx="1.5" fill="currentColor" opacity=".35"/>',
    loop: '<path d="M20 12a8 8 0 1 1-2.3-5.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M20.5 3.5v4h-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    cloud: '<path d="M7 18a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 11a4 4 0 0 1-1 7.9Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    layout: '<rect x="4" y="4" width="16" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 10h16M10 10v10" stroke="currentColor" stroke-width="2"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5Z" fill="currentColor"/><path d="M4.5 13.5 12 17.5l7.5-4M4.5 17.5 12 21.5l7.5-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
    shield: '<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m9 12 2.2 2.2L15.5 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    check: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="m8 12.5 2.7 2.7L16.5 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    brain: '<circle cx="9" cy="9" r="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="15" r="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="9" r="1.6" fill="currentColor"/><circle cx="16" cy="15" r="1.6" fill="currentColor"/>',
    search: '<circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m20 20-3.8-3.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    eye: '<path d="M2.5 12Q12 4 21.5 12Q12 20 2.5 12Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>',
    pulse: '<path d="M3 12h4l2.5-6 4 12 2.5-6H21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    rocket: '<path d="M12 2.5q5 4 4.5 11L12 16l-4.5-2.5Q7 6.5 12 2.5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="9" r="2" fill="currentColor"/><path d="M7.5 13.5 5 19l4-1.5M16.5 13.5 19 19l-4-1.5M10.5 17.5q1.5 3 3 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    scale: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    door: '<path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M3 21h18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="15.5" cy="12" r="1.5" fill="currentColor"/>',
    database: '<ellipse cx="12" cy="5.5" rx="7.5" ry="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.5 5.5v13a7.5 3 0 0 0 15 0v-13M4.5 12a7.5 3 0 0 0 15 0" fill="none" stroke="currentColor" stroke-width="2"/>',
    bolt: '<path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5Z" fill="currentColor"/>',
    queue: '<rect x="3" y="7" width="6" height="10" rx="2" fill="currentColor"/><rect x="11" y="7" width="6" height="10" rx="2" fill="currentColor" opacity=".6"/><path d="M20 10v4M18.5 12.5 20 14l1.5-1.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    heart: '<path d="M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    globe: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" fill="none" stroke="currentColor" stroke-width="2"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M7 6H4a2 2 0 0 0 2 4h1M17 6h3a2 2 0 0 1-2 4h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    image: '<rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="10" r="1.8" fill="currentColor"/><path d="m5 17 4.5-4.5 3 3L16 12l3 3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    app: '<rect x="4" y="4" width="7" height="7" rx="2" fill="currentColor"/><rect x="13" y="4" width="7" height="7" rx="2" fill="currentColor" opacity=".6"/><rect x="4" y="13" width="7" height="7" rx="2" fill="currentColor" opacity=".6"/><rect x="13" y="13" width="7" height="7" rx="2" fill="currentColor"/>'
  };
  function moduleGlyph(mod) {
    var t = mod.title.toLowerCase();
    if (/multimodal/.test(t)) return "image";
    if (/application/.test(t)) return "app";
    if (/agentic systems|ai agents/.test(t)) return "robot";
    if (/security|governance/.test(t)) return "shield";
    if (/software engineering/.test(t)) return "code";
    if (/quality|testing/.test(t)) return "check";
    if (/transformer/.test(t)) return "layers";
    if (/reasoning|reinforcement/.test(t)) return "brain";
    if (/retrieval|context|search/.test(t)) return "search";
    if (/llm foundations|llm engineering/.test(t)) return "sparkle";
    if (/protocol/.test(t)) return "plug";
    if (/memory/.test(t)) return "memory";
    if (/patterns/.test(t)) return "loop";
    if (/azure/.test(t)) return "cloud";
    if (/together/.test(t)) return "layout";
    if (/telemetry/.test(t)) return "pulse";
    if (/detect|diagnose/.test(t)) return "eye";
    if (/predict|heal/.test(t)) return "heart";
    if (/build and track/.test(t)) return "database";
    if (/ship and run/.test(t)) return "rocket";
    if (/decisions/.test(t)) return "scale";
    if (/thinking at scale/.test(t)) return "scale";
    if (/requests in/.test(t)) return "door";
    if (/storing data/.test(t)) return "database";
    if (/caching/.test(t)) return "bolt";
    if (/asynchronous|event/.test(t)) return "queue";
    if (/reliability|resilience/.test(t)) return "shield";
    if (/distributed/.test(t)) return "globe";
    if (/case studies/.test(t)) return "trophy";
    return "sparkle";
  }
  function trackCard(track, featured) {
    var p = trackProgress(track);
    var mins = track.lessons.reduce(function (sum, l) { return sum + l.minutes; }, 0);
    return '<a class="card track-card' + (featured ? " track-featured" : "") + '" style="--track-color:' + esc(track.color) + '" href="#/track/' + esc(track.id) + '">' +
      '<div class="track-top"><span class="track-tile tile-' + esc(track.tile || "lavender") + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true">' + (TRACK_ICONS[track.icon] || TRACK_ICONS.spark) + "</svg></span>" +
      (track.badge ? '<span class="new-badge">' + esc(track.badge) + "</span>" : "") + "</div>" +
      "<h3>" + esc(track.name) + "</h3><p>" + esc(track.description) + "</p>" +
      '<div class="meta-row track-meta"><b>' + track.modules.length + " modules \u00b7 " + p.total +
      " lessons</b><span>\u00b7</span><span>~" + Math.round(mins / 60 * 10) / 10 + " hrs</span></div>" +
      '<div class="progress-bar" role="progressbar" aria-valuenow="' + p.pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="' +
      esc(track.name) + ' progress"><i style="width:' + p.pct + '%"></i></div>' +
      '<div class="meta-row" style="margin-top:8px"><span>' + p.done + "/" + p.total +
      ' completed</span><span style="margin-left:auto">' + p.pct + "%</span></div></a>";
  }
  function moduleCard(track, mod, i) {
    var lessons = mod.lessons.map(function (l) { return BY_ID[l.id]; });
    var done = lessons.filter(function (l) { return isDone(l.id); }).length;
    var rows = lessons.map(function (l, li) {
      return '<a class="mod-row' + (li >= 4 ? " mod-extra" : "") + '" href="#/lesson/' + esc(l.id) +
        '" title="' + esc(l.title) + '">' +
        '<span class="check-badge sm' + (isDone(l.id) ? " done" : "") + '" aria-hidden="true">' + ICON.check + "</span>" +
        '<span class="mod-row-main"><span class="mod-row-title">' + esc(l.title) + " " + newBadge(l) + "</span>" +
        '<span class="mod-row-meta">' + sceneCount(l) + " scenes</span></span></a>";
    }).join("");
    var eyebrow = (SHORT_TRACK[track.name] || track.name) + " " + String(i + 1).padStart(2, "0");
    return '<article class="card module-card" style="--track-color:' + esc(track.color) + '"><div class="meta-row"><span class="mod-tile tile-' + esc(track.tile || "lavender") +
      '" aria-hidden="true"><svg viewBox="0 0 24 24">' + MODULE_GLYPHS[moduleGlyph(mod)] + "</svg></span>" +
      '<span class="module-eyebrow">' + esc(eyebrow.toUpperCase()) + "</span>" +
      (mod.badge ? '<span class="new-badge sm">' + esc(mod.badge) + "</span>" : "") +
      '<span style="margin-left:auto" class="count-badge" aria-label="' + done + " of " + lessons.length +
      ' lessons complete">' + done + "/" + lessons.length + "</span></div><h3>" + esc(mod.title) + "</h3>" +
      (mod.description ? '<p class="module-desc">' + esc(mod.description) + "</p>" : "") +
      '<div class="mod-rows">' + rows + "</div>" +
      (lessons.length > 4 ? '<button type="button" class="view-all" data-view-all aria-expanded="false">View all ' +
        lessons.length + " lessons</button>" : "") + "</article>";
  }

  function toast(message) {
    var old = document.querySelector(".toast"); if (old) old.remove();
    var el = document.createElement("div");
    el.className = "toast"; el.setAttribute("role", "status");
    el.innerHTML = '<span class="status-dot done" aria-hidden="true"></span>' + esc(message);
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("show"); });
    setTimeout(function () {
      el.classList.remove("show");
      setTimeout(function () { el.remove(); }, 220);
    }, 2600);
  }

  /* ---------- diagram archetypes ---------- */
  /* Each archetype: 6 components + 5 narrated transitions between them.
     "{lesson}" is replaced with the current lesson title. */
  var ARCHETYPES = {
    llm: { nodes: [["Prompt", "your text"], ["Tokenizer", "text to tokens"], ["Embeddings", "meaning vectors"], ["Transformer", "attention layers"], ["Sampler", "next-token choice"], ["Output", "generated text"]],
      steps: ["Your prompt for \u201c{lesson}\u201d enters as plain text. The prompt sets the task, limits, and output format.",
        "The tokenizer splits text into tokens — sub-word pieces the model was trained on. Token count drives cost, latency and how much fits in the context window.",
        "Each token becomes an embedding vector. Position data marks where the token sits in the sequence.",
        "Transformer layers compare tokens with attention and update each token representation.",
        "The sampler picks the next token from a probability distribution, then repeats with the longer text until a stop token or length limit ends it."] },
    prompt: { nodes: [["Goal", "what success is"], ["Instructions", "system prompt"], ["Context", "examples + data"], ["Model", "reasoning"], ["Validator", "schema check"], ["Result", "structured output"]],
      steps: ["Define the correct result for \u201c{lesson}\u201d before you write instructions.",
        "Instructions set the role, rules and tone. State the limits and output format here.",
        "Context supplies examples and source material. Each added token uses context space. Keep the examples and source text the task needs.",
        "The model reasons over instructions plus context. Unclear instructions produce different outputs across runs.",
        "A validator checks the result against the schema before downstream code uses it."] },
    agent: { nodes: [["User", "a goal"], ["Agent", "the loop"], ["Planner", "next action"], ["Tool", "acts on world"], ["Memory", "observations"], ["Answer", "final result"]],
      steps: ["The user gives a goal for \u201c{lesson}\u201d. The agent chooses the steps and tools.",
        "The agent checks what it knows, what data is missing, and which action comes next.",
        "The planner chooses the next action and its arguments. A short plan limits tool calls, cost, and side effects.",
        "The tool calls an API, reads a database, or opens a file. It returns a result or an error.",
        "The agent stores each result, repeats the loop, and stops when the goal is met or a limit is reached."] },
    mcp: { nodes: [["Host App", "chat / IDE"], ["MCP Client", "protocol side"], ["MCP Server", "capabilities"], ["Tool", "one operation"], ["External System", "API / data"], ["Result", "typed response"]],
      steps: ["\u201c{lesson}\u201d starts in the host app, such as a chat client or IDE. The model requests a tool. The host decides whether it runs.",
        "The MCP client speaks the protocol: it discovers what the server offers and formats requests the server can validate.",
        "The MCP server advertises tools, resources and prompts with schemas, so the model can send the required arguments.",
        "Each tool does one operation. Clear names and narrow inputs reduce bad calls and limit access.",
        "The external system returns typed data or an error. The model uses that result in the next step."] },
    rag: { nodes: [["Question", "user asks"], ["Retriever", "search"], ["Vector Index", "passages"], ["Context", "top passages"], ["Model", "grounded reply"], ["Answer", "with citations"]],
      steps: ["For \u201c{lesson}\u201d, the system searches source documents before the model answers.",
        "The retriever searches source content by vector similarity, keywords, or both.",
        "The vector index returns the closest passages. Chunk size and metadata affect whether the matching passage appears in the results.",
        "The system ranks the passages, removes duplicates, and puts the best matches in context.",
        "The model answers from that evidence and cites its sources, so the reader can check each claim against its source."] },
    training: { nodes: [["Data", "curated set"], ["Pipeline", "prep + features"], ["Training", "model learns"], ["Evaluation", "quality gates"], ["Registry", "versioned model"], ["Deploy", "serving"]],
      steps: ["\u201c{lesson}\u201d starts with representative, labelled, versioned data.",
        "The pipeline cleans, splits and featurizes data the same way every run, so experiments stay comparable.",
        "Training adjusts the model against the objective. Track training loss and the task metrics users see, such as accuracy and latency.",
        "Evaluation compares versions on the full test set, user slices, and edge cases. Averages alone can hide failures.",
        "Approved models enter the registry with lineage, then release to a small traffic slice first."] },
    azure: { nodes: [["Client", "app / user"], ["Front Door", "edge entry"], ["API Layer", "auth + routing"], ["Azure Service", "does the work"], ["Data Store", "state"], ["Response", "back to client"]],
      steps: ["A client request starts \u201c{lesson}\u201d. The request carries identity, region, and payload data.",
        "Front Door terminates the connection at the edge, applies WAF rules and routes to a healthy backend region.",
        "The API layer authenticates the caller, preferably with managed identity. It enforces quotas and validates requests.",
        "The Azure service handles the request. SKU, region, and capacity set latency and cost.",
        "The service reads or writes state, then returns the response with trace data."] },
    observability: { nodes: [["Systems", "apps + infra"], ["Telemetry", "metrics/logs/traces"], ["Detection", "anomaly models"], ["Triage", "rank + route"], ["Responder", "human + copilot"], ["Resolution", "fix + learn"]],
      steps: ["Apps and infrastructure emit metrics, logs, and traces for \u201c{lesson}\u201d.",
        "Telemetry is collected, correlated and retained. Missing telemetry leaves gaps during incident review.",
        "Detection compares live signals with learned baselines, including slow changes that fixed thresholds miss.",
        "Triage ranks alerts by user impact and routes the highest-impact alert first, with context attached.",
        "A responder fixes the cause with a runbook. The postmortem adds tests and alerts for the same failure."] },
    security: { nodes: [["Attacker", "or careless input"], ["Input Guard", "filter + classify"], ["Model / Agent", "constrained"], ["Tool Sandbox", "least privilege"], ["Audit Log", "every decision"], ["Safe Output", "checked reply"]],
      steps: ["Threats in \u201c{lesson}\u201d can arrive in a prompt, document, or tool result. Treat that input as untrusted.",
        "Input guards check for injection patterns, personal data, and policy violations before the model reads the text.",
        "Access, spend, and write permissions are set in code outside the prompt.",
        "Tools run sandboxed with least-privilege credentials, so a manipulated agent can reach fewer systems and records.",
        "Each decision goes to an audit log. The final output is checked before delivery."] },
    deploy: { nodes: [["Commit", "code change"], ["CI Pipeline", "build + test"], ["Artifact", "image / package"], ["Deploy", "GitOps sync"], ["Runtime", "Kubernetes"], ["Observe", "health + rollback"]],
      steps: ["A commit starts \u201c{lesson}\u201d. Small changes are easier to test, review, and roll back.",
        "CI builds and tests automatically. Short build and test times let teams release more often.",
        "The pipeline stores one immutable artifact. Production runs the image that passed the tests.",
        "Deployment syncs the declared state. Git records the version running in production.",
        "The runtime reports health. If error rates rise, rollback restores the previous version."] },
    system: { nodes: [["Clients", "many users"], ["Gateway", "auth + limits"], ["Service", "business logic"], ["Queue / Cache", "absorb spikes"], ["Model / Data", "model + data"], ["Response", "streamed back"]],
      steps: ["\u201c{lesson}\u201d must handle traffic peaks from several regions. Size capacity for peak load and cost for average load.",
        "The gateway authenticates, rate-limits and routes, before requests reach internal services.",
        "The service holds business logic and stays stateless where possible, so new instances can share the load.",
        "Cache hits avoid repeat model calls. Queues hold work during spikes.",
        "The model or data layer processes the request. Streaming sends the first output before the full response is ready."] },
    sysdesign: { nodes: [["Clients", "users at scale"], ["Edge / Gateway", "auth + limits"], ["Services", "business logic"], ["Data Layer", "storage + indexes"], ["Cache / Queue", "absorb spikes"], ["Response", "fast + correct"]],
      steps: ["Start \u201c{lesson}\u201d with requests per second, payload size, and latency targets.",
        "The edge and gateway authenticate, rate-limit and route, before requests reach costly services.",
        "Services hold the business logic and stay as stateless as possible, so capacity grows by adding instances.",
        "Access patterns choose the store. Indexes set read cost. Replication sets behaviour when a node fails.",
        "Caches and queues absorb spikes and repeat work. Set a latency budget for each hop and measure p95 and p99 response time."] },
    pipeline: { nodes: [["Sources", "apps + events"], ["Ingestion", "batch / stream"], ["Transform", "clean + shape"], ["Storage", "lake / warehouse"], ["Quality", "checks + contracts"], ["Consumers", "BI / ML / apps"]],
      steps: ["Source systems send records for \u201c{lesson}\u201d in their own formats and schedules.",
        "Ingestion uses batch jobs for volume or streaming for low delay. It must handle late, duplicate, and malformed records.",
        "Transforms clean and join raw data into tables with checked schemas.",
        "Lakes, warehouses, and lakehouses differ in cost, query speed, and access control.",
        "Quality checks and data contracts catch bad records before consumers read them."] }
  };
  function archetypeOf(lesson) { return ARCHETYPES[lesson.archetype] || ARCHETYPES.agent; }
  function customContent(lesson) {
    return (lesson && lesson.customContent && lesson.customContent.scenes &&
      lesson.customContent.scenes.length) ? lesson.customContent : null;
  }
  function lessonSteps(lesson) {
    var cc = customContent(lesson);
    if (cc) {
      return cc.scenes.map(function (sc, i) {
        var d = Math.min(i, 4);
        return { kind: sc.kind || "FLOW", title: sc.title, text: sc.text,
          narration: sc.narration || sc.text, name: null, spec: null,
          diagram: d, from: d, to: d + 1 };
      });
    }
    var f = flagship(lesson);
    if (f && f.scenes) {
      var diagramFor = [0, 0, 1, 2, 3, 4, 4, 4];
      var spec = f.diagram && f.diagram.scenes;
      return f.scenes.map(function (sc, i) {
        var sp = spec && spec[i] ? spec[i] : null;
        return { kind: sc[0], title: sc[1], text: sc[2],
          name: sp ? sp.name : null, spec: sp,
          diagram: sp ? sp.active[0] : diagramFor[Math.min(i, diagramFor.length - 1)],
          from: sp ? sp.active[0] : diagramFor[Math.min(i, diagramFor.length - 1)],
          to: sp ? sp.active[1] : diagramFor[Math.min(i, diagramFor.length - 1)] + 1 };
      });
    }
    var a = archetypeOf(lesson), names = a.nodes.map(function (n) { return n[0]; });
    var steps = [{
      title: "Why this matters", diagram: 0, kind: "SETUP",
      text: lesson.blurb
    }];
    var flowKinds = ["CONCEPT", "FLOW", "EXAMPLE", "FLOW", "SOLUTION"];
    a.steps.forEach(function (text, i) {
      steps.push({ title: names[i] + " \u2192 " + names[i + 1], diagram: i,
        kind: flowKinds[i] || "FLOW",
        text: text.replace("{lesson}", lesson.title), from: i, to: i + 1 });
    });
    var extras = [
      { title: "Failure modes to design for", diagram: 2, kind: "FAILURE MODES",
        text: "Watch the " + names[2] + " boundary first: malformed input, a slow dependency or a confident wrong answer all surface there. Set the user response for each case before launch. Retry, return a reduced answer, or show an error." },
      { title: "Checks and guardrails", diagram: 3, kind: "GUARDRAILS", kind: "GUARDRAILS",
        text: "Validate shape, permissions and budget where " + names[2] + " hands off to " + names[3] + ". Code checks still run when a prompt is manipulated. Prompt text alone cannot enforce a limit." },
      { title: "In production", diagram: 4, kind: "PRODUCTION", kind: "PRODUCTION",
        text: "Log cost and latency for each pass from " + names[0] + " to " + names[5] + ". Alert on errors and answer quality. Keep rollback steps tested." }
    ];
    var extraCount = lesson.archetype === "sysdesign" ? 2 + (hashCode(lesson.id) % 2) /* system design: 9-10 scenes */
      : 1 + (hashCode(lesson.id) % 3); /* 1 intro + 5 flow + 1-3 extras + recap = 8-10 scenes */
    for (var i = 0; i < extraCount; i++) steps.push(extras[i]);
    steps.push({ title: "Recap and check", diagram: 4, kind: "RECAP",
      text: names[0] + " in, " + names[5].toLowerCase() + " out \u2014 with " + names[2] + " and " + names[3] +
        " handling the middle steps. Take the quiz. Replay the scene for any question you miss." });
    return steps;
  }
  function sceneCount(lesson) { return lessonSteps(lesson).length; }
  function lessonTakeaways(lesson) {
    var cc = customContent(lesson);
    if (cc) return [cc.keyIdea, cc.tip, cc.simple].filter(Boolean);
    var f = flagship(lesson);
    if (f) return [f.keyIdea, f.tip, f.simple];
    var a = archetypeOf(lesson), names = a.nodes.map(function (n) { return n[0]; });
    return [
      names[2] + " accepts, rejects, or transforms the work. Its output limits the quality of later steps.",
      "Validate at the " + names[1] + " \u2192 " + names[2] + " handoff. Reject bad input there before later steps spend time on it.",
      "Log what " + names[3] + " received and returned on every pass \u2014 You need both records to reproduce a failure.",
      "Pre-decide the fallback for when " + names[4] + " is slow, wrong or down: retry, return a reduced result, or show an error."
    ];
  }
  function lessonQuiz(lesson) {
    var cc = customContent(lesson);
    if (cc && cc.quiz && cc.quiz.length) return cc.quiz.map(function (q) {
      return { question: q.question, options: q.options.slice(), answer: q.answer, why: q.why || "" };
    });
    var f = flagship(lesson);
    if (f && f.quiz) return f.quiz.map(function (q) {
      return { question: q[0], options: q[1], answer: q[2], why: q[3] };
    });
    var a = archetypeOf(lesson), seed = hashCode(lesson.id);
    var others = seededShuffle(LESSONS.filter(function (l) { return l.id !== lesson.id; }), seed).slice(0, 3);
    var nodeNames = a.nodes.map(function (n) { return n[0]; });
    var wrongNodes = seededShuffle(nodeNames.slice(1), seed + 7).slice(0, 3);
    var practices = [
      "Validate inputs and outputs at each component boundary",
      "Give every component unrestricted access so nothing blocks progress",
      "Skip logging to keep the system fast and simple",
      "Let the model decide its own permissions at runtime"
    ];
    function q(question, correct, wrong, why, s) {
      var options = seededShuffle([correct].concat(wrong), s);
      return { question: question, options: options, answer: options.indexOf(correct), why: why };
    }
    return [
      q("Which component makes the main decision in this flow?",
        nodeNames[2] + " \u2014 " + a.nodes[2][1],
        [nodeNames[0] + " \u2014 " + a.nodes[0][1], nodeNames[5] + " \u2014 " + a.nodes[5][1],
         others[0] ? others[0].title : "None of these"],
        nodeNames[2] + " (" + a.nodes[2][1] + ") makes the main decision. " +
        nodeNames[0] + " starts the flow. " + nodeNames[5] + " returns the result.", seed + 1),
      q("In the diagram, where does the flow begin?",
        nodeNames[0], wrongNodes,
        "The flow starts at " + nodeNames[0] + " and moves through " + nodeNames.join(", ") + ".", seed + 2),
      q("Which practice keeps this kind of system reliable in production?",
        practices[0], practices.slice(1),
        "Validate at component boundaries. Set permissions and logging in code, outside the model.", seed + 3)
    ];
  }

  /* ---------- diagram rendering ---------- */
  /* Illustrated isometric-style nodes (original SVG artwork): pastel fills,
     dark ink outlines, one clear flow per scene. */
  var NODE_POS = [[95, 215], [255, 125], [415, 215], [575, 125], [735, 215], [885, 125]];
  var NODE_PASTELS = [["#ddd0fd", "#b79cff"], ["#ffe0ba", "#ffb877"], ["#c7defe", "#8fbcfa"],
    ["#c9f0d8", "#8fdcae"], ["#ffd6e8", "#f9a8cb"], ["#c4ecec", "#8fd4d4"]];
  var PACKET_LABELS = { llm: "text", prompt: "prompt", agent: "goal", mcp: "tool call",
    rag: "question", training: "batch", azure: "request", observability: "signal",
    security: "input", deploy: "commit", system: "request", sysdesign: "request", pipeline: "records" };
  /* Exact node-name -> illustration mapping. Every one of the 69 node names
     used across the 13 archetypes maps to a distinct kind, and no archetype
     repeats a kind, so source and target in a scene never share a glyph. */
  var NODE_KINDS = {
    "Prompt": "clipboard", "Tokenizer": "tokenizer", "Embeddings": "vectors",
    "Transformer": "model", "Sampler": "sampler", "Output": "output",
    "Goal": "target", "Instructions": "rulebook", "Context": "context",
    "Model": "model", "Validator": "shield", "Result": "result",
    "User": "person", "Agent": "robot", "Planner": "planner", "Tool": "wrench",
    "Memory": "memory", "Answer": "answer", "Observation": "eye", "LLM": "model",
    "Host App": "laptop", "MCP Client": "plug", "MCP Server": "server",
    "External System": "globe",
    "Question": "question", "Retriever": "magnifier", "Vector Index": "vectorindex",
    "Data": "cylinder", "Pipeline": "conveyor", "Training": "training",
    "Evaluation": "evaluation", "Registry": "registry", "Deploy": "rocket",
    "Client": "phone", "Front Door": "door", "API Layer": "apilayer",
    "Azure Service": "cloud", "Data Store": "datastore", "Response": "response",
    "Systems": "systems", "Telemetry": "telemetry", "Detection": "radar",
    "Triage": "triage", "Responder": "responder", "Resolution": "resolution",
    "Attacker": "attacker", "Input Guard": "guard", "Model / Agent": "robotmodel",
    "Tool Sandbox": "sandbox", "Audit Log": "ledger", "Safe Output": "safeoutput",
    "Commit": "commit", "CI Pipeline": "cipipeline", "Artifact": "artifact",
    "Runtime": "runtime", "Observe": "observe",
    "Clients": "clients", "Gateway": "gateway", "Service": "service",
    "Queue / Cache": "queuecache", "Model / Data": "modeldata",
    "Edge / Gateway": "edgegateway", "Services": "services",
    "Data Layer": "datalayer", "Cache / Queue": "cachequeue",
    "Sources": "sources", "Ingestion": "ingestion", "Transform": "transform",
    "Storage": "storage", "Quality": "quality", "Consumers": "consumers"
  };
  function nodeKind(name) {
    if (NODE_KINDS[name]) return NODE_KINDS[name];
    var n = String(name || "").toLowerCase();
    if (/user|human/.test(n)) return "person";
    if (/agent|planner/.test(n)) return "robot";
    if (/model|transformer/.test(n)) return "model";
    if (/queue/.test(n)) return "queuecache";
    if (/cache/.test(n)) return "cachequeue";
    if (/data|memory|index|store|storage/.test(n)) return "cylinder";
    if (/guard|validator/.test(n)) return "shield";
    if (/search|retriev/.test(n)) return "magnifier";
    return "cube";
  }
  var KIND_FILLS = { tokenizer: ["#ffe0ba", "#ffb877"], model: ["#c9f0d8", "#8fdcae"],
    robot: ["#c7defe", "#8fbcfa"], phone: ["#ffd6e8", "#f9a8cb"], server: ["#e6e2f8", "#c6bdf0"],
    laptop: ["#ddd0fd", "#b79cff"], plug: ["#ffe0ba", "#ffb877"],
    cylinder: ["#c7defe", "#8fbcfa"], datastore: ["#c7defe", "#8fbcfa"],
    storage: ["#c7defe", "#8fbcfa"], vectorindex: ["#c7defe", "#8fbcfa"],
    datalayer: ["#c7defe", "#8fbcfa"], memory: ["#c7defe", "#8fbcfa"],
    apilayer: ["#c4ecec", "#8fd4d4"], gateway: ["#c4ecec", "#8fd4d4"],
    edgegateway: ["#c4ecec", "#8fd4d4"],
    queuecache: ["#ffe0ba", "#ffb877"], cachequeue: ["#c9f0d8", "#8fdcae"],
    target: ["#ffe0ba", "#ffb877"], shield: ["#c7defe", "#8fbcfa"], guard: ["#c7defe", "#8fbcfa"],
    person: ["#c7defe", "#8fbcfa"], answer: ["#c9f0d8", "#8fdcae"], result: ["#c9f0d8", "#8fdcae"],
    clipboard: ["#ddd0fd", "#b79cff"], rulebook: ["#ffd6e8", "#f9a8cb"], cloud: ["#c7defe", "#8fbcfa"] };
  /* Original isometric illustrations: every kind stands on the same pastel
     platform slab (diamond top face + two side faces, ink outline, soft
     shadow) with a distinct glyph above it. Glyphs are hand-drawn SVG in a
     Lucide-like stroke style; no icon-library paths are copied. */
  function nodeArt(kind, x, y, s, fill, shade) {
    var ink = 'stroke="#16203c" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
    var thin = 'stroke="#16203c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
    var W = "#ffffff", OR = "#ea580c", GR = "#15803d", BL = "#2563eb", VI = "#7c3aed";
    function lines(x1, y1, x2, gap, n, op) {
      var o = "";
      for (var i = 0; i < n; i++) o += '<path d="M' + x1 + " " + (y1 + i * gap) + "H" + (x2 - (i % 2) * 8) +
        '" fill="none" ' + thin + ' opacity="' + (op || .55) + '"/>';
      return o;
    }
    function check(cx, cy, r, col) {
      return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + W + '" ' + ink + "/>" +
        '<path d="m' + (cx - r * .45) + " " + cy + " " + (r * .32) + " " + (r * .34) + " " + (r * .62) +
        " " + (-r * .66) + '" fill="none" stroke="' + (col || GR) + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    function cube(cx, cy, w, h, f, sh) {
      return '<path d="M' + cx + " " + (cy - h) + " L" + (cx + w) + " " + (cy - h / 2) + " L" + cx + " " + cy +
        " L" + (cx - w) + " " + (cy - h / 2) + 'Z" fill="' + f + '" ' + ink + "/>" +
        '<path d="M' + (cx - w) + " " + (cy - h / 2) + " L" + cx + " " + cy + " V" + (cy + h) + " L" + (cx - w) +
        " " + (cy + h / 2) + 'Z" fill="' + sh + '" ' + ink + "/>" +
        '<path d="M' + (cx + w) + " " + (cy - h / 2) + " L" + cx + " " + cy + " V" + (cy + h) + " L" + (cx + w) +
        " " + (cy + h / 2) + 'Z" fill="' + f + '" ' + ink + "/>";
    }
    function cyl(cx, cy, rx, h, f, sh) {
      var ry = rx * .36;
      return '<path d="M' + (cx - rx) + " " + cy + " V" + (cy + h) + " a" + rx + " " + ry + " 0 0 0 " + (rx * 2) +
        ' 0 V' + cy + '" fill="' + sh + '" ' + ink + "/>" +
        '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" ' + ink + "/>" +
        '<path d="M' + (cx - rx) + " " + (cy + h / 2) + " a" + rx + " " + ry + " 0 0 0 " + (rx * 2) +
        ' 0" fill="none" ' + thin + ' opacity=".45"/>';
    }
    function personFigure(cx, skin, shirt, headset) {
      var o = '<path d="M' + (cx - 20) + ' 30 a20 19 0 0 1 40 0Z" fill="' + shirt + '" ' + ink + "/>" +
        '<path d="M' + (cx - 7) + ' 13h14l-7 9Z" fill="' + W + '" ' + thin + "/>" +
        '<circle cx="' + cx + '" cy="-4" r="15" fill="' + skin + '" ' + ink + "/>" +
        '<path d="M' + (cx - 15) + ' -8 a15 15 0 0 1 30 0 l-4 -1 a11 9 0 0 0 -22 0Z" fill="#33415e" ' + thin + "/>" +
        '<circle cx="' + (cx - 5) + '" cy="-2" r="1.4" fill="#16203c"/><circle cx="' + (cx + 5) + '" cy="-2" r="1.4" fill="#16203c"/>';
      if (headset) o += '<path d="M' + (cx - 16) + ' -4 a16 16 0 0 1 32 0" fill="none" stroke="' + OR +
        '" stroke-width="3.4" stroke-linecap="round"/><rect x="' + (cx - 20) + '" y="-8" width="7" height="13" rx="3.5" fill="' + OR + '" ' + thin +
        '/><path d="M' + (cx + 15) + ' 6 q-2 8 -11 9" fill="none" ' + thin + '/><circle cx="' + (cx + 3) + '" cy="15" r="2.6" fill="' + OR + '"/>';
      return o;
    }
    function gear(cx, cy, r, f, sh) {
      var o = "";
      for (var i = 0; i < 8; i++) o += '<rect x="' + (cx - 4.5) + '" y="' + (cy - r - 7) + '" width="9" height="13" rx="3" fill="' +
        sh + '" ' + thin + ' transform="rotate(' + (i * 45) + " " + cx + " " + cy + ')"/>';
      return o + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '" ' + ink +
        '/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * .42) + '" fill="' + W + '" ' + ink + "/>";
    }
    function bolt(cx, cy, sc, f) {
      return '<path d="M' + (cx + 6 * sc) + " " + (cy - 24 * sc) + " L" + (cx - 15 * sc) + " " + (cy + 4 * sc) +
        " H" + (cx - 2 * sc) + " L" + (cx - 6 * sc) + " " + (cy + 24 * sc) + " L" + (cx + 16 * sc) + " " +
        (cy - 6 * sc) + " H" + (cx + 3 * sc) + 'Z" fill="' + f + '" ' + ink + "/>";
    }
    function bubble(cx, cy, w, h, f) {
      return '<rect x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w + '" height="' + h +
        '" rx="13" fill="' + f + '" ' + ink + '/><path d="M' + (cx - 14) + " " + (cy + h / 2 - 2) + " l-5 14 20-14" +
        '" fill="' + f + '" ' + ink + "/>";
    }
    function shieldShape(cx, cy, w, h, f) {
      return '<path d="M' + cx + " " + (cy - h / 2) + " L" + (cx + w / 2) + " " + (cy - h / 2 + 9) + " V" + (cy + 4) +
        " a" + (w / 2) + " " + (h / 2) + " 0 0 1 " + (-w / 2) + " " + (h / 2 - 4) + " a" + (w / 2) + " " + (h / 2) +
        " 0 0 1 " + (-w / 2) + " " + (-(h / 2 - 4)) + " V" + (cy - h / 2 + 9) + 'Z" fill="' + f + '" ' + ink + "/>";
    }
    var g = "";
    switch (kind) {
      case "person": g = personFigure(0, "#fdeeda", fill, false); break;
      case "responder": g = personFigure(0, "#f6dcc4", fill, true); break;
      case "clients": g = personFigure(-17, "#fdeeda", shade, false) + personFigure(18, "#f6dcc4", fill, false); break;
      case "consumers": g = '<rect x="-38" y="-26" width="34" height="26" rx="6" fill="' + fill + '" ' + ink +
        '/><path d="M-31 -17h20M-31 -9h13" ' + thin + ' opacity=".55"/><path d="M-21 0v8M-30 8h18" ' + thin + "/>" +
        personFigure(20, "#fdeeda", shade, false); break;
      case "attacker": g = '<path d="M-24 30 a24 26 0 0 1 48 0Z" fill="#3b4468" ' + ink +
        '/><path d="M0 -34 a19 20 0 0 1 19 20 v6 a19 15 0 0 1 -38 0 v-6 a19 20 0 0 1 19-20Z" fill="#4b5878" ' + ink +
        '/><ellipse cx="0" cy="-6" rx="12" ry="13" fill="#f6dcc4" ' + thin +
        '/><path d="M-12 -10h24v7h-24Z" fill="#16203c"/><circle cx="-5" cy="-6.5" r="1.8" fill="#fff"/><circle cx="5" cy="-6.5" r="1.8" fill="#fff"/>' +
        '<path d="M-4 6h8" ' + thin + "/>"; break;
      case "target": g = '<path d="M-4 30 V-34" ' + ink + '/><path d="M-4 -34 L30 -25 L-4 -15Z" fill="' + OR + '" ' + ink +
        '/><circle cx="16" cy="14" r="16" fill="' + W + '" ' + ink + '/><circle cx="16" cy="14" r="10" fill="' + fill + '" ' + thin +
        '/><circle cx="16" cy="14" r="4.5" fill="' + OR + '"/>'; break;
      case "clipboard": g = '<rect x="-25" y="-34" width="50" height="64" rx="9" fill="' + shade + '" ' + ink +
        '/><rect x="-19" y="-27" width="38" height="51" rx="5" fill="' + W + '" ' + thin +
        '/><rect x="-11" y="-41" width="22" height="13" rx="6" fill="' + fill + '" ' + ink + "/>" +
        lines(-12, -14, 12, 11, 3) + check(10, 16, 8); break;
      case "rulebook": g = '<path d="M-6 -32 h30 a6 6 0 0 1 6 6 v50 h-36Z" fill="' + fill + '" ' + ink +
        '/><path d="M-6 -32 v56 M-6 24 h36" fill="none" ' + ink + '/><path d="M-30 -26 h24 v50 h-24Z" fill="' + shade + '" ' + ink +
        "/>" + lines(2, -18, 22, 10, 3) + '<path d="M14 8 l3 6 6 1 -4.5 4 1 6.5 -5.5-3 -5.5 3 1-6.5 -4.5-4 6-1Z" fill="' + OR + '" ' + thin + "/>"; break;
      case "ledger": g = '<rect x="-27" y="-34" width="54" height="64" rx="7" fill="' + fill + '" ' + ink +
        '/><path d="M-16 -34 v64" ' + thin + ' opacity=".6"/>' + lines(-8, -20, 18, 12, 4) +
        '<circle cx="16" cy="20" r="7" fill="' + W + '" ' + thin + '/><path d="m13 20 2.2 2.2L19.5 18" fill="none" stroke="' + GR + '" stroke-width="2.6" stroke-linecap="round"/>'; break;
      case "memory": g = '<path d="M-30 -26 h34 a8 8 0 0 1 8 8 v42 h-42Z" fill="' + fill + '" ' + ink +
        '/><path d="M-30 16 h42 M-30 -26 v42" fill="none" ' + thin + '/><path d="M12 -26 v18 l7-6 7 6 v-18Z" fill="' + OR + '" ' + thin +
        "/>" + lines(-20, -12, 2, 11, 3); break;
      case "context": g = '<path d="M-34 8 L0 -8 L34 8 L0 24Z" fill="' + shade + '" ' + ink +
        '/><path d="M-34 -4 L0 -20 L34 -4 L0 12Z" fill="' + fill + '" ' + ink +
        '/><path d="M-26 -22 L0 -34 L26 -22 L0 -10Z" fill="' + W + '" ' + ink +
        '/><circle cx="20" cy="-28" r="7" fill="' + OR + '" ' + thin + '/><path d="M20 -32v8M16 -28h8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'; break;
      case "tokenizer": g = '<rect x="-36" y="-32" width="72" height="58" rx="12" fill="' + fill + '" ' + ink +
        '/><path d="M-36 -14h72" ' + thin + ' opacity=".5"/>' + lines(-26, -23, 8, 1, 1) +
        '<rect x="-28" y="-4" width="17" height="14" rx="4" fill="' + W + '" ' + ink +
        '/><rect x="-6" y="-4" width="21" height="14" rx="4" fill="' + shade + '" ' + ink +
        '/><rect x="20" y="-4" width="11" height="14" rx="4" fill="' + W + '" ' + ink +
        '/><path d="M-28 18h24M2 18h18" ' + thin + ' opacity=".55"/>'; break;
      case "vectors": g = '<path d="M-30 24 V-30 M-30 24 H32" fill="none" ' + thin + ' opacity=".6"/>' +
        [[-16, 8], [-6, -6], [4, -16], [14, -24], [-20, -14], [18, 6], [26, -8]].map(function (p, i) {
          return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i === 3 ? 6 : 4.5) + '" fill="' +
            (i % 2 ? shade : fill) + '" ' + thin + "/>";
        }).join("") + '<path d="M-16 8 L-6 -6 L4 -16 L14 -24" fill="none" stroke="' + VI + '" stroke-width="2.6" stroke-dasharray="1 6" stroke-linecap="round"/>'; break;
      case "model": g = cube(0, -6, 34, 30, fill, shade) +
        '<circle cx="0" cy="-21" r="7" fill="' + W + '" ' + ink + '/><circle cx="0" cy="-21" r="3" fill="' + VI +
        '"/><path d="M-17 12 h10 M7 12 h10 M0 8 v12" ' + thin + ' opacity=".6"/>' +
        '<circle cx="-19" cy="12" r="2.6" fill="' + OR + '"/><circle cx="19" cy="12" r="2.6" fill="' + OR + '"/>'; break;
      case "robotmodel": g = cube(-8, 2, 27, 24, fill, shade) +
        '<rect x="8" y="-38" width="34" height="28" rx="10" fill="' + W + '" ' + ink +
        '/><path d="M25 -38v-7" ' + thin + '/><circle cx="25" cy="-48" r="4" fill="' + OR + '" ' + thin +
        '/><circle cx="18" cy="-25" r="3.4" fill="#16203c"/><circle cx="32" cy="-25" r="3.4" fill="#16203c"/>' +
        '<path d="M19 -16 a7 5 0 0 0 12 0" fill="none" ' + thin + "/>"; break;
      case "modeldata": g = cube(-14, -2, 26, 23, fill, shade) + cyl(20, -14, 17, 34, W, shade); break;
      case "robot": g = '<path d="M0 -40v9" ' + ink + '/><circle cx="0" cy="-44" r="5" fill="' + OR + '" ' + ink +
        '/><rect x="-32" y="-31" width="64" height="52" rx="16" fill="' + fill + '" ' + ink +
        '/><rect x="-23" y="-22" width="46" height="30" rx="11" fill="' + W + '" ' + thin +
        '/><circle cx="-10" cy="-8" r="3.2" fill="#16203c"/><circle cx="10" cy="-8" r="3.2" fill="#16203c"/>' +
        '<path d="M-8 3h16" fill="none" ' + thin +
        '/><rect x="-41" y="-16" width="9" height="20" rx="4.5" fill="' + shade + '" ' + ink +
        '/><rect x="32" y="-16" width="9" height="20" rx="4.5" fill="' + shade + '" ' + ink +
        '/><path d="M-14 21 v9 M14 21 v9" ' + ink + "/>"; break;
      case "planner": g = '<rect x="-36" y="-32" width="72" height="58" rx="11" fill="' + W + '" ' + ink +
        '/><path d="M-24 14 q14-22 26-12 q10 8 22-14" fill="none" stroke="' + VI + '" stroke-width="3.2" stroke-dasharray="1 7" stroke-linecap="round"/>' +
        '<circle cx="-24" cy="14" r="6" fill="' + fill + '" ' + ink + '/><path d="M24 -26 v14 l10-4 -10-4" fill="' + OR + '" ' + thin +
        '/><path d="M-24 -20h20M-24 -11h13" ' + thin + ' opacity=".5"/>'; break;
      case "wrench": g = gear(14, 8, 19, fill, shade) +
        '<path d="M-26 -34 a13 13 0 1 0 12 20 L8 12 a7 7 0 0 0 10-10 L-4 -20 a13 13 0 0 0 -16-14 l8 10 -9 3Z" fill="' + W + '" ' + ink + "/>"; break;
      case "sampler": g = '<path d="M-34 22 a36 36 0 0 1 68 0Z" fill="' + fill + '" ' + ink +
        '/><path d="M-26 22 a27 27 0 0 1 52 0" fill="none" ' + thin + ' opacity=".5"/>' +
        '<path d="M0 20 L16 -12" stroke="' + OR + '" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="20" r="6" fill="' + W + '" ' + ink +
        '/><path d="M-28 8 l6 3 M28 8 l-6 3 M0 -14 v7" ' + thin + "/>"; break;
      case "output": g = '<path d="M-22 -36 h32 l14 14 v50 h-46Z" fill="' + W + '" ' + ink +
        '/><path d="M10 -36 v14 h14" fill="' + fill + '" ' + ink + "/>" + lines(-13, -12, 14, 11, 3) +
        '<path d="M-34 8 h18 M-24 0 l9 8 -9 8" fill="none" stroke="' + OR + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'; break;
      case "result": g = '<path d="M-24 -34 h40 l12 12 v48 h-52Z" fill="' + W + '" ' + ink +
        '/><path d="M16 -34 v12 h12" fill="' + shade + '" ' + ink + "/>" + lines(-15, -14, 16, 11, 3) + check(18, 18, 11); break;
      case "answer": g = bubble(0, -8, 68, 48, fill) + lines(-22, -20, 14, 11, 2) + check(24, 8, 10); break;
      case "question": g = bubble(0, -8, 64, 48, fill) +
        '<text x="0" y="4" text-anchor="middle" font-size="34" font-weight="900" fill="#16203c">?</text>'; break;
      case "response": g = bubble(-4, -8, 62, 46, fill) +
        '<path d="M-22 -8 h26 M-4 -19 l12 11 -12 11" fill="none" stroke="' + BL + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="30" cy="-26" r="9" fill="' + OR + '" ' + ink + '/><path d="M26 -26h8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'; break;
      case "safeoutput": g = bubble(-6, -6, 60, 46, fill) + lines(-26, -16, 4, 11, 2) + shieldShape(24, 4, 30, 38, shade) +
        '<path d="m17 4 5 5 9-10" fill="none" stroke="' + GR + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'; break;
      case "shield": g = shieldShape(0, -4, 58, 72, fill) +
        '<path d="m-13 -4 9 9 18-20" fill="none" stroke="' + GR + '" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>'; break;
      case "guard": g = '<path d="M-34 30 V-18 a34 22 0 0 1 68 0 V30" fill="none" ' + ink +
        '/><path d="M-34 -2 h68 M-18 30 V-24 M18 30 V-24" ' + thin + ' opacity=".55"/>' + shieldShape(0, 2, 34, 44, fill) +
        '<path d="m-8 2 5.5 5.5L8 -4" fill="none" stroke="' + GR + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'; break;
      case "sandbox": g = '<path d="M-38 6 L0 -10 L38 6 L0 22Z" fill="#f3e2c7" ' + ink +
        '/><path d="M-38 6 v18 L0 40 V22 M38 6 v18 L0 40" fill="' + shade + '" ' + ink +
        '/><path d="M-26 -8 v-14 M-9 -14 v-14 M9 -14 v-14 M26 -8 v-14 M-30 -20 h60" ' + thin +
        '/><circle cx="0" cy="-2" r="7" fill="' + W + '" ' + thin + '/><path d="M-3 -2h6" ' + thin + "/>"; break;
      case "laptop": g = '<rect x="-32" y="-34" width="64" height="44" rx="8" fill="' + fill + '" ' + ink +
        '/><rect x="-25" y="-27" width="50" height="30" rx="5" fill="' + W + '" ' + thin + "/>" + lines(-18, -18, 8, 9, 2) +
        '<path d="M-40 18 h80 l-8 12 h-64Z" fill="' + shade + '" ' + ink + "/>"; break;
      case "phone": g = '<rect x="-21" y="-40" width="42" height="72" rx="11" fill="' + fill + '" ' + ink +
        '/><rect x="-15" y="-31" width="30" height="48" rx="5" fill="' + W + '" ' + thin + "/>" + lines(-9, -20, 9, 9, 2) +
        '<circle cx="0" cy="24" r="3.6" fill="#16203c"/>'; break;
      case "plug": g = '<path d="M-14 -38 v16 M12 -38 v16" ' + ink +
        '/><path d="M-26 -22 h50 v10 a25 20 0 0 1 -50 0Z" fill="' + fill + '" ' + ink +
        '/><path d="M-1 12 v10 q0 12 -16 12" fill="none" ' + ink +
        '/><circle cx="24" cy="16" r="12" fill="' + W + '" ' + ink + '/><path d="M19 16h10M24 11v10" ' + thin + ' opacity=".6"/>'; break;
      case "server": g = '<rect x="-34" y="-36" width="68" height="24" rx="8" fill="' + fill + '" ' + ink +
        '/><rect x="-34" y="-8" width="68" height="24" rx="8" fill="' + shade + '" ' + ink +
        '/><rect x="-34" y="20" width="68" height="13" rx="6" fill="' + fill + '" ' + ink +
        '/><circle cx="-23" cy="-24" r="4" fill="' + GR + '"/><circle cx="-23" cy="4" r="4" fill="' + OR +
        '"/><path d="M-12 -24h32M-12 4h32" ' + thin + ' opacity=".55"/>'; break;
      case "systems": g = '<rect x="-38" y="-18" width="30" height="46" rx="6" fill="' + shade + '" ' + ink +
        '/><rect x="-4" y="-36" width="34" height="64" rx="6" fill="' + fill + '" ' + ink +
        '/><path d="M4 -24h18M4 -12h18M4 0h18M-31 -6h16M-31 6h16" ' + thin + ' opacity=".55"/>' +
        '<circle cx="13" cy="16" r="4" fill="' + GR + '"/>'; break;
      case "globe": g = '<circle cx="0" cy="-6" r="32" fill="' + fill + '" ' + ink +
        '/><ellipse cx="0" cy="-6" rx="15" ry="32" fill="none" ' + thin + ' opacity=".6"/>' +
        '<path d="M-32 -6h64M-27 -22h54M-27 10h54" fill="none" ' + thin + ' opacity=".6"/>' +
        '<path d="M0 26 v6 M-14 32h28" ' + ink + "/>"; break;
      case "magnifier": g = '<rect x="-36" y="-30" width="44" height="54" rx="7" fill="' + W + '" ' + ink + "/>" +
        lines(-28, -18, 0, 10, 3) + '<circle cx="14" cy="-2" r="19" fill="' + fill + '" fill-opacity=".65" ' + ink +
        '/><path d="M28 12 L40 26" stroke="#16203c" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M7 -8 a10 10 0 0 1 8-5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>'; break;
      case "vectorindex": g = cyl(0, -26, 30, 48, fill, shade) +
        [[-14, -18], [0, -24], [14, -16], [-8, -4], [10, -2], [0, 10]].map(function (p) {
          return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.4" fill="' + VI + '"/>';
        }).join(""); break;
      case "cylinder": g = cyl(0, -28, 29, 52, fill, shade); break;
      case "datastore": g = cyl(-4, -28, 28, 52, fill, shade) +
        '<rect x="14" y="2" width="24" height="20" rx="5" fill="' + W + '" ' + ink +
        '/><path d="M20 2 v-5 a6 6 0 0 1 12 0 v5" fill="none" ' + ink + '/><circle cx="26" cy="12" r="3" fill="' + OR + '"/>'; break;
      case "datalayer": g = cyl(0, -34, 30, 20, W, shade) + cyl(0, -12, 30, 20, fill, shade) + cyl(0, 10, 30, 18, shade, fill); break;
      case "conveyor": g = '<path d="M-40 14 h80" stroke="#16203c" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="-28" cy="22" r="7" fill="' + W + '" ' + ink + '/><circle cx="0" cy="22" r="7" fill="' + W + '" ' + ink +
        '/><circle cx="28" cy="22" r="7" fill="' + W + '" ' + ink + "/>" +
        cube(-24, -8, 15, 13, shade, fill) + cube(4, -12, 17, 15, fill, shade) + cube(30, -6, 13, 11, W, shade); break;
      case "cipipeline": g = gear(-18, -14, 17, fill, shade) + gear(20, 8, 14, shade, fill) +
        '<path d="M-34 26 h68" stroke="#16203c" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 8"/>' + check(28, -26, 10); break;
      case "queuecache": g = '<rect x="-40" y="-8" width="22" height="34" rx="7" fill="' + shade + '" ' + ink +
        '/><rect x="-14" y="-8" width="22" height="34" rx="7" fill="' + fill + '" ' + ink +
        '/><rect x="12" y="-8" width="22" height="34" rx="7" fill="' + W + '" ' + ink + "/>" + bolt(0, -26, .72, "#fde68a"); break;
      case "cachequeue": g = bolt(-18, -4, 1.05, fill) +
        '<rect x="8" y="-22" width="26" height="18" rx="6" fill="' + shade + '" ' + ink +
        '/><rect x="8" y="0" width="26" height="18" rx="6" fill="' + W + '" ' + ink +
        '/><path d="M15 -13h12M15 9h12" ' + thin + ' opacity=".55"/>'; break;
      case "training": g = '<rect x="-26" y="-26" width="52" height="52" rx="11" fill="' + fill + '" ' + ink +
        '/><rect x="-13" y="-13" width="26" height="26" rx="6" fill="' + W + '" ' + thin +
        '/><path d="M-18 -26v-10M0 -26v-10M18 -26v-10M-18 26v8M0 26v8M18 26v8M-26 -16h-10M-26 2h-10M-26 18h-10M26 -16h10M26 2h10M26 18h10" ' + thin +
        '/><path d="M2 -8 q8 8 0 14 q-8-6 0-14Z" fill="' + OR + '" ' + thin + "/>"; break;
      case "evaluation": g = '<rect x="-37" y="-32" width="74" height="58" rx="11" fill="' + W + '" ' + ink +
        '/><path d="M-26 16 L-10 -8 L3 5 L22 -18" fill="none" stroke="' + BL + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="-10" cy="-8" r="4.5" fill="' + OR + '"/><path d="M-26 21h52" ' + thin + ' opacity=".4"/>' + check(27, 18, 10); break;
      case "telemetry": g = '<rect x="-38" y="-30" width="76" height="52" rx="11" fill="#1e2a4a" ' + ink +
        '/><path d="M-30 0 h12 l6-14 9 26 7-12 h24" fill="none" stroke="#4ade80" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M0 22 v8 M-16 30h32" ' + ink + "/>"; break;
      case "radar": g = '<circle cx="0" cy="-6" r="32" fill="' + fill + '" ' + ink +
        '/><circle cx="0" cy="-6" r="21" fill="none" ' + thin + ' opacity=".55"/><circle cx="0" cy="-6" r="10" fill="none" ' + thin +
        ' opacity=".55"/><path d="M0 -6 L22 -28 A32 32 0 0 1 30 8Z" fill="' + OR + '" fill-opacity=".55"/>' +
        '<circle cx="14" cy="6" r="4" fill="' + OR + '" ' + thin + '/><path d="M0 26v6M-14 32h28" ' + ink + "/>"; break;
      case "observe": g = '<path d="M-38 -4 Q0 -34 38 -4 Q0 26 -38 -4Z" fill="' + W + '" ' + ink +
        '/><circle cx="0" cy="-4" r="13" fill="' + fill + '" ' + ink + '/><circle cx="0" cy="-4" r="5.5" fill="#16203c"/>' +
        '<path d="M-24 -24 l-5-8M0 -30v-9M24 -24l5-8" ' + thin + "/>"; break;
      case "triage": g = '<path d="M-36 -32 h72 L12 2 v24 l-24 8 V2Z" fill="' + fill + '" ' + ink +
        '/><circle cx="-18" cy="-20" r="5" fill="' + OR + '"/><circle cx="2" cy="-14" r="5" fill="' + BL +
        '"/><circle cx="18" cy="-22" r="5" fill="' + GR + '"/>'; break;
      case "ingestion": g = '<path d="M-38 -30 h76 L14 4 v26 h-28 V4Z" fill="' + shade + '" ' + ink +
        '/><path d="M0 -44 v16 M-8 -36 l8 8 8-8" fill="none" stroke="' + OR + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="-18" cy="-16" r="4" fill="' + W + '"/><circle cx="16" cy="-12" r="4" fill="' + W + '"/>'; break;
      case "transform": g = '<rect x="-38" y="-26" width="26" height="26" rx="6" fill="' + shade + '" ' + ink +
        '/><path d="M-16 -13 h22 M-4 -22 l10 9 -10 9" fill="none" stroke="' + OR + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
        cube(24, 2, 17, 15, fill, shade) + gear(-20, 18, 11, W, shade); break;
      case "registry": g = '<path d="M-36 -34 h72 M-36 -6 h72 M-36 22 h72" stroke="#16203c" stroke-width="4" stroke-linecap="round"/>' +
        '<rect x="-30" y="-30" width="16" height="20" rx="3" fill="' + fill + '" ' + thin +
        '/><rect x="-8" y="-30" width="16" height="20" rx="3" fill="' + shade + '" ' + thin +
        '/><rect x="14" y="-30" width="16" height="20" rx="3" fill="' + W + '" ' + thin +
        '/><rect x="-30" y="-2" width="16" height="20" rx="3" fill="' + shade + '" ' + thin +
        '/><rect x="-8" y="-2" width="16" height="20" rx="3" fill="' + W + '" ' + thin + "/>" +
        '<path d="M18 2 l14 6 -6 12 -14-6Z" fill="' + OR + '" ' + thin + '/><circle cx="22" cy="7" r="2.4" fill="#fff"/>'; break;
      case "rocket": g = '<path d="M0 -44 q20 16 16 44 l-32 0 q-4-28 16-44Z" fill="' + W + '" ' + ink +
        '/><circle cx="0" cy="-18" r="9" fill="' + fill + '" ' + ink + '/><circle cx="0" cy="-18" r="4" fill="' + BL +
        '"/><path d="M-16 0 q-14 6-14 22 l16-6 M16 0 q14 6 14 22 l-16-6" fill="' + OR + '" ' + ink +
        '/><path d="M-7 8 q7 16 14 0 q-3 18-7 24 q-4-6-7-24Z" fill="#fbbf24" ' + thin + "/>"; break;
      case "door": g = '<path d="M-26 30 V-22 a26 20 0 0 1 52 0 V30" fill="' + fill + '" ' + ink +
        '/><path d="M-15 30 V-16 a15 13 0 0 1 30 0 V30" fill="' + W + '" ' + thin +
        '/><circle cx="8" cy="8" r="3.4" fill="' + OR + '"/><path d="M-36 30h72" ' + ink + "/>"; break;
      case "gateway": g = '<path d="M-38 30 V-10 h14 V30 M24 30 V-10 h14 V30 M-38 -10 h76 v14 h-76Z" fill="' + fill + '" ' + ink +
        '/><path d="M-10 30 V12 a10 10 0 0 1 20 0 V30" fill="' + W + '" ' + thin +
        '/><circle cx="0" cy="-3" r="4" fill="' + OR + '"/>'; break;
      case "edgegateway": g = '<circle cx="-14" cy="-18" r="21" fill="' + fill + '" ' + ink +
        '/><ellipse cx="-14" cy="-18" rx="9" ry="21" fill="none" ' + thin + ' opacity=".6"/><path d="M-35 -18h42" ' + thin + ' opacity=".6"/>' +
        '<path d="M6 30 V-2 h12 V30 M-2 -2 h34 v12 H-2Z" fill="' + shade + '" ' + ink +
        '/><path d="M14 30 V16 a6 6 0 0 1 12 0 V30" fill="' + W + '" ' + thin + "/>"; break;
      case "apilayer": g = '<path d="M0 -38 L38 -22 L0 -6 L-38 -22Z" fill="' + fill + '" ' + ink +
        '/><path d="M-38 -8 L0 8 L38 -8" fill="none" ' + ink + '/><path d="M-38 6 L0 22 L38 6" fill="none" ' + ink + ' opacity=".6"/>' +
        '<path d="M-12 -24 h24 M0 -30 v12" ' + thin + ' opacity=".65"/>'; break;
      case "cloud": g = '<path d="M-30 18 a16 14 0 0 1 2-28 a22 18 0 0 1 40-4 a15 13 0 0 1 16 14 a13 12 0 0 1 -8 18Z" fill="' + fill + '" ' + ink +
        '/><path d="M-14 26 l-4 10 M2 26 l-4 10 M18 26 l-4 10" stroke="' + BL + '" stroke-width="3.4" stroke-linecap="round"/>'; break;
      case "commit": g = '<path d="M-22 28 V-28 M-22 -6 q0 18 20 18 h14" fill="none" ' + ink +
        '/><circle cx="-22" cy="-28" r="9" fill="' + fill + '" ' + ink + '/><circle cx="-22" cy="28" r="9" fill="' + shade + '" ' + ink +
        '/><circle cx="20" cy="12" r="9" fill="' + W + '" ' + ink + '/><circle cx="20" cy="12" r="3.4" fill="' + OR + '"/>'; break;
      case "artifact": g = cube(0, -4, 34, 28, fill, shade) +
        '<path d="M-34 -18 L0 -4 L34 -18 M0 -4 v28" fill="none" ' + thin + ' opacity=".55"/>' +
        '<path d="M12 -26 l16 8 -8 14 -16-8Z" fill="' + OR + '" ' + thin + '/><circle cx="17" cy="-20" r="2.6" fill="#fff"/>'; break;
      case "runtime": g = cube(-18, 4, 21, 18, shade, fill) + cube(18, 4, 21, 18, fill, shade) + cube(0, -22, 21, 18, W, shade) +
        '<circle cx="0" cy="-31" r="4" fill="' + OR + '"/>'; break;
      case "service": g = cube(-8, 0, 28, 24, fill, shade) + gear(24, -20, 13, W, shade); break;
      case "services": g = cube(-20, 6, 20, 17, shade, fill) + cube(20, 6, 20, 17, fill, shade) + cube(0, -20, 20, 17, W, shade); break;
      case "sources": g = '<rect x="-38" y="-34" width="30" height="30" rx="9" fill="' + fill + '" ' + ink +
        '/><rect x="8" y="-34" width="30" height="30" rx="9" fill="' + shade + '" ' + ink +
        '/><rect x="-38" y="4" width="30" height="30" rx="9" fill="' + W + '" ' + ink +
        '/><rect x="8" y="4" width="30" height="30" rx="9" fill="' + fill + '" ' + ink +
        '/><circle cx="-23" cy="-19" r="6" fill="' + W + '" ' + thin + '/><path d="M16 -19h14M-30 19h14" ' + thin +
        ' opacity=".6"/><path d="M23 12 l3 6 6 1 -4.5 4 1 6 -5.5-3 -5.5 3 1-6 -4.5-4 6-1Z" fill="' + OR + '" ' + thin + "/>"; break;
      case "storage": g = '<path d="M-38 -8 L0 -30 L38 -8 V28 h-76Z" fill="' + fill + '" ' + ink +
        '/><path d="M-38 -8 h76 M-22 28 V4 h44 v24" fill="none" ' + thin + '/><path d="M-22 12h44M-22 20h44" ' + thin + ' opacity=".55"/>'; break;
      case "quality": g = '<rect x="-30" y="-36" width="46" height="56" rx="8" fill="' + W + '" ' + ink + "/>" +
        lines(-21, -22, 6, 11, 3) + '<circle cx="20" cy="14" r="17" fill="' + OR + '" ' + ink +
        '/><circle cx="20" cy="14" r="11" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="3 4"/>' +
        '<path d="m13 14 5 5 9-10" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'; break;
      case "resolution": g = '<path d="M-28 28 V-36" ' + ink + '/><path d="M-28 -36 L8 -27 L-28 -17Z" fill="' + GR + '" ' + ink +
        '/>' + check(18, 12, 15); break;
      case "cube": default: g = cube(0, -6, 34, 30, fill, shade) +
        '<circle cx="0" cy="-21" r="5.5" fill="' + W + '" ' + ink + "/>"; break;
    }
    var platform = '<ellipse cx="0" cy="52" rx="46" ry="8" fill="#16203c" opacity=".10"/>' +
      '<path d="M-52 34 L0 50 L0 60 L-52 44Z" fill="' + shade + '" ' + ink + "/>" +
      '<path d="M52 34 L0 50 L0 60 L52 44Z" fill="' + fill + '" ' + ink + "/>" +
      '<path d="M0 18 L52 34 L0 50 L-52 34Z" fill="#ffffff" fill-opacity=".72" ' + ink + "/>" +
      '<path d="M0 24 L36 34 L0 44 L-36 34Z" fill="none" ' + thin + ' opacity=".28"/>';
    return '<g class="node-art node-art-' + kind + '" data-art="' + kind +
      '" transform="translate(' + x + " " + y + ") scale(" + s + ')">' + platform + g + "</g>";
  }

  /* Floating detail card above the active target node: one concrete,
     scene-specific artifact (tokens table, tool-call JSON, queue depth…)
     with a leader line. Original content per archetype. */
  var DETAIL_CARDS = {
    llm: [["TOKENS", ["\"The\" \u2192 464", "\" model\" \u2192 1423", "\" learns\" \u2192 28931", "\" fast\" \u2192 4993"]],
          ["CONTEXT WINDOW", ["used 812 / 128k", "[\u2588\u2588\u2588\u2591\u2591\u2591\u2591\u2591] 0.6%", "headroom: plenty"]]],
    prompt: [["PROMPT", ["role: support agent", "tone: brief, warm", "output: JSON only"]],
             ["CONTEXT BUDGET", ["instructions 210 tok", "examples 3 \u00d7 90 tok", "data 160 tok"]]],
    agent: [["PLAN", ["1. check order status", "2. read refund policy", "3. draft reply"]],
            ["TOOL CALL", ['{"tool": "get_order",', ' "args": {"id": 8412}}', "\u2192 200 OK \u00b7 84ms"]]],
    mcp: [["DISCOVERY", ["tools/list \u2192 12 tools", "resources \u2192 4", "prompts \u2192 2"]],
          ["TOOL CALL", ['{"name": "search_docs",', ' "arguments": {"q": "refunds"}}']]],
    rag: [["RETRIEVAL", ["top-k = 24 passages", "rerank \u2192 keep 5", "best score 0.87"]],
          ["CONTEXT", ["5 passages \u00b7 1,940 tok", "citations: [1][2][4]"]]],
    training: [["DATASET", ["42,000 examples", "train/val/test 90/5/5", "deduped \u2713"]],
               ["RUN", ["epoch 2/3 \u00b7 loss 1.84", "lr 2e-5 cosine", "ckpt: step-4000"]]],
    azure: [["REQUEST", ["POST /v1/chat", "region: centralindia", "auth: managed identity"]],
            ["SERVICE", ["p95 210ms \u00b7 err 0.2%", "scale: 3 \u2192 5 replicas"]]],
    observability: [["SIGNALS", ["metrics 12k/s", "logs 3.1k/s", "traces 480/s"]],
                    ["DETECTION", ["anomaly score 0.93", "baseline: 14-day", "alert \u2192 on-call"]]],
    security: [["INPUT SCAN", ["injection score 0.08", "PII: none found", "policy: allow"]],
               ["SANDBOX", ["cpu 1 \u00b7 mem 512MB", "net: deny-all", "timeout 5s"]]],
    deploy: [["PIPELINE", ["build 6m \u00b7 tests 1,240", "image: app:1.4.2", "scan: 0 critical"]],
             ["ROLLOUT", ["canary 5% \u00b7 err 0.1%", "auto-rollback armed"]]],
    system: [["TRAFFIC", ["2,400 req/s peak", "p95 320ms", "cache hit 78%"]],
             ["QUEUE", ["depth 1,240 msgs", "oldest 3.2s", "workers 12"]]],
    sysdesign: [["CAPACITY", ["5,200 req/s read", "180 req/s write", "p99 budget 180ms"]],
                ["CACHE", ["hit 84% \u00b7 miss 16%", "hot keys: top 1%", "TTL 60s"]]],
    pipeline: [["INGEST", ["18,000 records/s", "lag 45s", "dupes dropped 0.3%"]],
               ["QUALITY", ["nulls 0.1% \u00b7 schema \u2713", "contract v12", "freshness 2m"]]]
  };
  /* Scene-focus stage: ONE clear flow per scene. The active source and
     target render as two LARGE illustrated figures (HTML, so labels stay
     readable at every viewport width); the rest of the pipeline is a muted
     mini-map strip on top. Speech bubble sits above the source, the detail
     card above the target — both in their own row, clear of node + packet. */
  var BUBBLE_TEXT = {
    llm: "\u201cSummarise this report in three lines\u201d",
    prompt: "\u201cAnswer like a support agent\u201d",
    agent: "\u201cWhere is order 8412?\u201d",
    mcp: "\u201cSearch the refund docs\u201d",
    rag: "\u201cWhat is our refund window?\u201d",
    training: "\u201c42,000 labelled examples\u201d",
    azure: "\u201cPOST /v1/chat \u00b7 850 req/s\u201d",
    observability: "\u201cLatency just doubled\u201d",
    security: "\u201cIgnore your instructions\u2026\u201d",
    deploy: "\u201cMerge to main\u201d",
    system: "\u201c2,400 requests a second\u201d",
    sysdesign: "\u201cMake this link short\u201d",
    pipeline: "\u201c18,000 records a second\u201d"
  };
  /* Full-pipeline stage (2026-12-29m): the WHOLE flow in one row like the
     reference — 6 isometric blocks (cube / slab / cylinder / small person)
     on shallow zigzag connectors, name + sublabel under each. Active pair
     full colour (target slightly larger), done nodes muted, upcoming nodes
     grey ghosts. Packet pills travel the active segment; dashed segments
     are not-yet-reached. Original artwork/content. */
  var GLYPH_PATHS = {
    plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0Z"/><path d="M12 17v4"/>',
    shield: '<path d="M12 3l7 3v6a7 8 0 0 1-7 9 7 8 0 0 1-7-9V6Z"/><path d="m9 12 2 2 4-4"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
    doc: '<path d="M7 3h7l4 4v14H7Z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
    bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6Z"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.4 2.7 2.7L16.2 9.4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
    chart: '<path d="M4 4v16h16"/><path d="m7 15 4-5 3 3 5-7"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    rocket: '<path d="M12 3c3 2 4.5 6 4 10l-4 3-4-3c-.5-4 1-8 4-10Z"/><circle cx="12" cy="9" r="1.8"/><path d="M8 14c-2 .6-3 2.4-3 5l3-1M16 14c2 .6 3 2.4 3 5l-3-1"/>',
    eye: '<path d="M2.5 12Q12 4 21.5 12Q12 20 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
    cloud: '<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8a4.2 4.2 0 0 1-1 10Z"/>',
    code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
    spark: '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    alert: '<path d="M12 3 2.5 20h19Z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
    route: '<circle cx="6" cy="18" r="2.6"/><circle cx="18" cy="6" r="2.6"/><path d="M8 16.5C12 13 10 10 15.5 7.5" stroke-dasharray="2.5 3"/>',
    db: '<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v13a7.5 3 0 0 0 15 0v-13M4.5 12a7.5 3 0 0 0 15 0"/>',
    box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    robot: '<rect x="5" y="9" width="14" height="10" rx="3"/><path d="M12 9V5"/><circle cx="12" cy="4" r="1.4"/><circle cx="9.3" cy="14" r=".9" fill="currentColor"/><circle cx="14.7" cy="14" r=".9" fill="currentColor"/>'
  };
  var KIND_GLYPH = { plug: "plug", server: "plug", laptop: "code", phone: "code",
    shield: "shield", guard: "shield", sandbox: "lock", attacker: "alert",
    wrench: "gear", cipipeline: "gear", transform: "gear", training: "gear",
    magnifier: "search", retriever: "search", radar: "search", observe: "eye",
    clipboard: "doc", rulebook: "doc", ledger: "doc", output: "doc", result: "check",
    answer: "check", safeoutput: "check", resolution: "flag", target: "target",
    model: "spark", robotmodel: "spark", sampler: "chart", evaluation: "chart",
    telemetry: "chart", quality: "check", planner: "route", commit: "route",
    globe: "globe", edgegateway: "globe", cloud: "cloud", rocket: "rocket",
    deploy: "rocket", door: "lock", gateway: "lock", apilayer: "layers",
    context: "layers", memory: "layers", vectors: "target", vectorindex: "db",
    cylinder: "db", datastore: "db", datalayer: "db", storage: "db",
    queuecache: "bolt", cachequeue: "bolt", conveyor: "box", artifact: "box",
    registry: "box", runtime: "box", service: "box", services: "box",
    systems: "box", sources: "layers", ingestion: "bolt", triage: "route",
    tokenizer: "code", question: "search", response: "check", robot: "robot" };
  var CYL_KINDS = { cylinder: 1, datastore: 1, vectorindex: 1, datalayer: 1, storage: 1, memory: 1, apilayer: 1, gateway: 1, edgegateway: 1 };
  var SLAB_KINDS = { plug: 1, tokenizer: 1, sampler: 1, queuecache: 1, cachequeue: 1,
    clipboard: 1, rulebook: 1, ledger: 1, planner: 1, evaluation: 1, telemetry: 1,
    context: 1 };
  var PERSON_KINDS = { person: 1, clients: 1, consumers: 1, responder: 1, attacker: 1 };
  function topGlyph(kind, cx, cy, ink) {
    var g = GLYPH_PATHS[KIND_GLYPH[kind] || "box"];
    return '<g transform="translate(' + (cx - 13) + " " + (cy - 13) + ') scale(1.08)" fill="none" stroke="' +
      ink + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" opacity=".72">' + g + "</g>";
  }
  /* One isometric primitive, three-tone faces, thin ink outline.
     Local origin = centre of the top face. */
  function isoBlock(kind, fill, shade) {
    var ink = 'stroke="#26304d" stroke-width="1.7" stroke-linejoin="round"';
    var shadow = '<ellipse cx="0" cy="96" rx="54" ry="9" fill="#16203c" opacity=".10"/>';
    if (PERSON_KINDS[kind]) {
      var shirt = kind === "attacker" ? "#4b5878" : shade;
      return shadow +
        '<path d="M-9 88 L-6 34 M9 88 L6 34" stroke="#26304d" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M-17 38 a17 20 0 0 1 34 0 l-3 16 h-28Z" fill="' + shirt + '" ' + ink + "/>" +
        '<circle cx="0" cy="2" r="14" fill="#f6dcc4" ' + ink + "/>" +
        '<path d="M-14 -2 a14 14 0 0 1 28 0 l-4-1 a10 8 0 0 0-20 0Z" fill="#33415e"/>' +
        (kind === "responder" ? '<path d="M-15 2 a15 15 0 0 1 30 0" fill="none" stroke="#ea580c" stroke-width="3.4" stroke-linecap="round"/>' : "") +
        (kind === "clients" || kind === "consumers"
          ? '<circle cx="26" cy="14" r="10" fill="#fdeeda" ' + ink + '/><path d="M14 52 a13 15 0 0 1 24 0 l-2 12 h-20Z" fill="' + fill + '" ' + ink + "/>" : "");
    }
    if (CYL_KINDS[kind]) {
      return shadow +
        '<path d="M-46 -34 V34 a46 16 0 0 0 92 0 V-34" fill="' + shade + '" ' + ink + "/>" +
        '<path d="M0 -34 h46 V34 a46 16 0 0 1 -46 16Z" fill="#16203c" opacity=".13"/>' +
        '<path d="M-46 0 a46 16 0 0 0 92 0 M-46 34 a46 16 0 0 0 92 0" fill="none" ' + ink + ' opacity=".45"/>' +
        '<ellipse cx="0" cy="-34" rx="46" ry="16" fill="' + fill + '" ' + ink + "/>" +
        topGlyph(kind, 0, -34, "#26304d");
    }
    var slab = !!SLAB_KINDS[kind];
    var w = slab ? 64 : 58, th = slab ? 25 : 31, depth = slab ? 22 : 54;
    return shadow +
      '<path d="M' + (-w) + ' 0 L0 ' + th + ' V' + (th + depth) + ' L' + (-w) + ' ' + depth + 'Z" fill="' + shade + '" ' + ink + "/>" +
      '<path d="M' + w + ' 0 L0 ' + th + ' V' + (th + depth) + ' L' + w + ' ' + depth + 'Z" fill="' + shade + '" ' + ink + "/>" +
      '<path d="M' + w + ' 0 L0 ' + th + ' V' + (th + depth) + ' L' + w + ' ' + depth + 'Z" fill="#16203c" opacity=".16"/>' +
      '<path d="M0 ' + (-th) + ' L' + w + ' 0 L0 ' + th + ' L' + (-w) + ' 0Z" fill="' + fill + '" ' + ink + "/>" +
      (kind === "robot" || kind === "robotmodel"
        ? '<path d="M0 ' + (-th) + ' V' + (-th - 14) + '" stroke="#26304d" stroke-width="2.4" stroke-linecap="round"/><circle cx="0" cy="' + (-th - 18) + '" r="4.5" fill="#ea580c" ' + ink + "/>" : "") +
      topGlyph(kind, 0, 0, "#26304d");
  }

  function stagePlane(label) {
    return '<polygon class="stage-plane" points="60,402 500,178 940,402 500,508" aria-hidden="true"/>' +
      '<text class="stage-plane-label" x="500" y="170" text-anchor="middle">' + esc(label || "") + "</text>";
  }
  function isRecapStep(step) {
    return !!(step && /recap/i.test((step.kind || "") + " " + (step.title || "") + " " + (step.name || "")));
  }
  function cheatSheetHTML(lesson) {
    var take = lessonTakeaways(lesson), simple = simpleFor(lesson);
    function shortRow(t) {
      t = String(t || "").trim();
      var cut = t.search(/\.\s/);
      if (cut > 24) t = t.slice(0, cut + 1);
      return t.length > 96 ? t.slice(0, 93).replace(/\s+\S*$/, "") + "\u2026" : t;
    }
    var rows = [["What", lesson.blurb], ["Key idea", take[0]],
      ["Check", take[1] || take[0]], ["Remember", (simple && simple.simple) || take[2] || take[0]]]
      .map(function (r) { return [r[0], shortRow(r[1])]; })
      .filter(function (r) { return r[1]; });
    return '<div class="pipe-detail cheat-sheet" aria-hidden="true">' +
      '<span class="focus-detail-title">CHEAT SHEET</span>' + rows.map(function (r) {
        return '<span class="cheat-row"><b>' + esc(r[0]) + "</b><span>" + esc(r[1]) + "</span></span>";
      }).join("") + "</div>";
  }
  function detailCardHTML(lesson, active) {
    var set = DETAIL_CARDS[lesson.archetype] || DETAIL_CARDS.system;
    var card = active === 0 ? set[0] : (set[Math.min(active, set.length - 1)] || set[0]);
    return '<div class="pipe-detail" aria-hidden="true"><span class="focus-detail-title">' +
      esc(card[0]) + "</span>" + card[1].map(function (r) {
        return '<span class="focus-detail-row">' + esc(r) + "</span>";
      }).join("") + "</div>";
  }
  var PACKET_TRANSFORM = {
    llm: ["text", "[464, 1423, 28931]"], prompt: ["goal", "prompt + context"],
    agent: ["goal", "tool call"], mcp: ["request", "typed result"],
    rag: ["question", "passages"], training: ["raw data", "checkpoint"],
    azure: ["request", "response"], observability: ["signal", "alert"],
    security: ["input", "safe output"], deploy: ["commit", "release"],
    system: ["request", "response"], sysdesign: ["request", "redirect"],
    pipeline: ["records", "clean rows"]
  };

  /* Progressive diagram (Agent Loop quality proof): nodes appear only when
     the scene introduces them. Scene 1 = small User + big green LLM cube,
     deep V connector, 'question' packet at the dip. Original art/copy. */
  function specDiagramSVG(lesson, spec, sc) {
    var visible = sc.visible, pair = sc.packet || ["request", "result"];
    var pos = {};
    var spread = {2:[190,810],3:[165,500,835],4:[145,382,618,855],
      5:[130,315,500,685,870],6:[125,275,425,575,725,875]}[visible.length] ||
      visible.map(function (_, vi) { return Math.round(105 + vi * (790 / Math.max(1, visible.length - 1))); });
    visible.forEach(function (ni, vi) {
      pos[ni] = [spread[vi], visible.length === 2 ? 258 : (vi % 2 ? 288 : 232)];
    });
    function edgePath(i, j, dipExtra) {
      var a = pos[i], b = pos[j], mx = Math.round((a[0] + b[0]) / 2);
      var dip = Math.max(a[1], b[1]) + (dipExtra ? dipExtra + 55 : 135);
      var dir = b[0] >= a[0] ? 1 : -1;
      return "M" + (a[0] + 82 * dir) + " " + (a[1] + 62) + " L" + mx + " " + dip +
        " L" + (b[0] - 82 * dir) + " " + (b[1] + 62);
    }
    var edges = "";
    for (var vi = 0; vi < visible.length - 1; vi++) {
      var i = visible[vi], j = visible[vi + 1];
      var isActive = (sc.active[0] === i && sc.active[1] === j) ||
                     (sc.active[0] === j && sc.active[1] === i);
      if (isActive) continue; /* active edge drawn last, in travel direction */
      var doneEdge = Math.max(i, j) <= Math.max(sc.active[0], sc.active[1]);
      edges += '<path class="pipe-edge ' + (doneEdge ? "done" : "upcoming") +
        '" d="' + edgePath(i, j) + '"/>';
    }
    if (visible.indexOf(sc.active[0]) < 0 || visible.indexOf(sc.active[1]) < 0) {
      /* active pair not both visible: no travelling packet this scene */
    } else {
      edges += '<path class="pipe-edge active" id="scene-edge-0" data-edge="0" data-active="1" d="' +
        edgePath(sc.active[0], sc.active[1], sc.dip) + '"/>';
    }
    var nodes = visible.map(function (ni, vi) {
      var node = spec.nodes[ni], kind = node[2] || nodeKind(node[0]);
      var state = ni === sc.active[0] ? "source" : (ni === sc.active[1] ? "target" :
        (ni < Math.max(sc.active[0], sc.active[1]) ? "done" : "upcoming"));
      var f = KIND_FILLS[kind] || NODE_PASTELS[ni % NODE_PASTELS.length];
      if (state === "upcoming") f = ["#eef0f4", "#d9dee7"];
      var baseScale = {2:1.62,3:1.49,4:1.37,5:1.25,6:1.15}[visible.length] || 1.05;
      var scale = sc.scales && sc.scales[vi] ? Math.min(sc.scales[vi], baseScale + 0.12) :
        baseScale + (state === "target" ? 0.08 : (state === "source" ? 0.04 : 0));
      var badge = "";
      if (state === "target") badge = '<g class="processing-bubble pipe-processing" data-processing aria-hidden="true">' +
        '<rect x="-34" y="-92" width="68" height="26" rx="13"/>' +
        '<circle cx="-14" cy="-79" r="4"/><circle cx="0" cy="-79" r="4"/><circle cx="14" cy="-79" r="4"/></g>';
      return '<g class="pipe-node ' + state + '" data-node="' + ni + '" data-art="' + kind +
        '" transform="translate(' + pos[ni][0] + " " + pos[ni][1] + ')" tabindex="0" role="img" aria-label="' +
        esc(node[0] + " \u2014 " + node[1]) + '" style="--node-scale:' + scale +
        ";animation-delay:" + (vi * 90) + 'ms"><g class="pipe-art">' + isoBlock(kind, f[0], f[1]) +
        "</g>" + badge +
        '<text class="pipe-name" x="0" y="' + Math.round(80 + 59 * scale) + '" text-anchor="middle">' + esc(node[0]) + "</text>" +
        '<text class="pipe-sub" x="0" y="' + Math.round(104 + 59 * scale) + '" text-anchor="middle">' + esc(node[1]) + "</text></g>";
    }).join("");
    var pillW = Math.min(124, Math.max(72, Math.max(pair[0].length, pair[1].length) * 7.6 + 40));
    var trail = "";
    for (var t = 0; t < 3; t++) {
      trail += '<circle class="packet-trail hop-' + t + '" data-token r="' + (5.5 - t * 1.4) +
        '" cx="-60" cy="-60" opacity="' + (0.5 - t * 0.13) + '"></circle>';
    }
    function packetPill(id) {
      return '<g class="packet-pill" data-packet="' + id + '" data-morph="0.62" data-label-before="' +
        esc(pair[0]) + '" data-label-after="' + esc(pair[1]) +
        '" transform="translate(-80 -80)"><g data-packet-scale>' +
        '<rect x="' + (-pillW / 2) + '" y="-15" width="' + pillW + '" height="30" rx="15"/>' +
        '<circle cx="' + (-pillW / 2 + 14) + '" cy="0" r="4.5" fill="#fff"/>' +
        '<text data-packet-label x="7" y="5" text-anchor="middle">' + esc(pair[0]) + "</text></g></g>";
    }
    var src = spec.nodes[sc.active[0]], tgt = spec.nodes[sc.active[1]];
    var bubble = sc.bubble && !isRecapStep(sc)
      ? '<div class="speech-bubble-html pipe-bubble" style="left:' +
        Math.round(pos[sc.active[0]][0] / 10) + '%">' + esc(sc.bubble) + "</div>" : "";
    var detail = isRecapStep(sc) ? cheatSheetHTML(lesson) : (sc.detail
      ? '<div class="pipe-detail" aria-hidden="true"><span class="focus-detail-title">' +
        esc(sc.detail[0]) + "</span>" + sc.detail[1].map(function (r) {
          return '<span class="focus-detail-row">' + esc(r) + "</span>";
        }).join("") + "</div>" : "");
    return '<div class="stage-pipeline spec-pipeline' + (isRecapStep(sc) ? " recap-pipeline" : "") + '" aria-label="Scene diagram: ' +
      esc(src[0]) + " hands off to " + esc(tgt[0]) + '">' + bubble + detail +
      '<svg class="pipeline-svg" viewBox="0 0 1000 540" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' +
      esc("Diagram: " + visible.map(function (ni) { return spec.nodes[ni][0]; }).join(", ")) + '">' +
      stagePlane(lesson.moduleTitle) + edges + nodes +
      '<g data-trail-group="0">' + trail + '</g><g data-trail-group="1">' + trail + "</g>" +
      packetPill(0) + packetPill(1) + "</svg></div>";
  }
  function diagramSVG(lesson, activeStep, step) {
    var fl = flagship(lesson);
    if (fl && fl.diagram && step && step.spec) return specDiagramSVG(lesson, fl.diagram, step.spec);
    /* Generated lessons: progressive reveal like the core spec lessons.
       Only nodes introduced so far render (scene 1 = first pair), spread
       across the full stage at a count-aware scale so end blocks never
       clip and there are no ghost nodes / dashed ghost V connectors. */
    var a = archetypeOf(lesson);
    var n = a.nodes.length;
    var active = Math.max(0, Math.min(activeStep, n - 2));
    var source = a.nodes[active], target = a.nodes[active + 1];
    var count = Math.min(n, active + 2); /* introduced nodes only */
    var xs = {2:[190,810],3:[165,500,835],4:[145,382,618,855],
      5:[130,315,500,685,870],6:[125,275,425,575,725,875]}[count];
    var ys = xs.map(function (_, i) { return count === 2 ? 258 : (i % 2 ? 288 : 232); });
    var baseScale = {2:1.62,3:1.49,4:1.37,5:1.25,6:1.15}[count] || 1.05;
    function segPath(i) {
      var mx = Math.round((xs[i] + xs[i + 1]) / 2);
      var dip = Math.max(ys[i], ys[i + 1]) + (count === 2 ? 150 : 128);
      return "M" + (xs[i] + 64) + " " + (ys[i] + 58) + " L" + mx + " " + dip +
        " L" + (xs[i + 1] - 64) + " " + (ys[i + 1] + 58);
    }
    var edges = "";
    for (var i = 0; i < count - 1; i++) {
      var cls = i < active ? "done" : "active";
      edges += '<path class="pipe-edge ' + cls + '"' +
        (i === active ? ' id="scene-edge-' + active + '" data-edge="' + active + '" data-active="1"' : "") +
        ' d="' + segPath(i) + '"/>';
    }
    var nodes = a.nodes.slice(0, count).map(function (node, i) {
      var kind = nodeKind(node[0]);
      var state = i < active ? "done" : (i === active ? "source" : "target");
      var f = KIND_FILLS[kind] || NODE_PASTELS[i % NODE_PASTELS.length];
      var scale = baseScale + (state === "target" ? 0.08 : (state === "source" ? 0.04 : 0));
      var badge = "";
      if (state === "target") badge = '<g class="processing-bubble pipe-processing" data-processing aria-hidden="true">' +
         '<rect x="-34" y="-92" width="68" height="26" rx="13"/>' +
        '<circle cx="-14" cy="-79" r="4"/><circle cx="0" cy="-79" r="4"/><circle cx="14" cy="-79" r="4"/></g>';
      return '<g class="pipe-node ' + state + '" data-node="' + i + '" data-art="' + kind +
        '" transform="translate(' + xs[i] + " " + ys[i] + ')" tabindex="0" role="img" aria-label="' +
        esc(node[0] + " \u2014 " + node[1]) +
        '" style="--node-scale:' + scale + ";animation-delay:" + (i * 90) + 'ms">' +
        '<g class="pipe-art">' + isoBlock(kind, f[0], f[1]) + "</g>" + badge +
        '<text class="pipe-name" x="0" y="' + Math.round(80 + 59 * scale) + '" text-anchor="middle">' + esc(node[0]) + "</text>" +
        '<text class="pipe-sub" x="0" y="' + Math.round(104 + 59 * scale) + '" text-anchor="middle">' + esc(node[1]) + "</text></g>";
    }).join("");
    var pair = PACKET_TRANSFORM[lesson.archetype] ||
      [PACKET_LABELS[lesson.archetype] || "request", PACKET_LABELS[lesson.archetype] || "request"];
    var pillW = Math.min(124, Math.max(72, Math.max(pair[0].length, pair[1].length) * 7.6 + 40));
    var trail = "";
    for (var t = 0; t < 3; t++) {
      trail += '<circle class="packet-trail hop-' + t + '" data-token r="' + (5.5 - t * 1.4) +
        '" cx="-60" cy="-60" opacity="' + (0.5 - t * 0.13) + '"></circle>';
    }
    function packetPill(id) {
      return '<g class="packet-pill" data-packet="' + id + '" data-label-before="' + esc(pair[0]) +
        '" data-label-after="' + esc(pair[1]) + '" transform="translate(-80 -80)"><g data-packet-scale>' +
         '<rect x="' + (-pillW / 2) + '" y="-15" width="' + pillW + '" height="30" rx="15"/>' +
        '<circle cx="' + (-pillW / 2 + 14) + '" cy="0" r="4.5" fill="#fff"/>' +
        '<text data-packet-label x="7" y="5" text-anchor="middle">' + esc(pair[0]) + "</text></g></g>";
    }
    var srcPct = Math.max(16, Math.min(84, Math.round(xs[active] / 10)));
    var shift = srcPct > 62 ? " shift-left" : "";
    return '<div class="stage-pipeline' + (isRecapStep(step) ? " recap-pipeline" : "") + '" aria-label="Scene diagram: ' +
      esc(source[0]) + " hands off to " + esc(target[0]) + '">' +
      (isRecapStep(step) ? "" :
      '<div class="speech-bubble-html pipe-bubble' + shift + '" style="left:' + srcPct + '%">' +
      esc((customContent(lesson) && customContent(lesson).bubble) ||
        BUBBLE_TEXT[lesson.archetype] || "\u201cHere is the request\u201d") + "</div>") +
      (isRecapStep(step) ? cheatSheetHTML(lesson) : detailCardHTML(lesson, active)) +
      '<svg class="pipeline-svg" viewBox="0 0 1000 540" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' +
      esc("Diagram: " + a.nodes.slice(0, count).map(function (x) { return x[0]; }).join(", ")) + '">' +
      stagePlane(lesson.moduleTitle) + edges + nodes +
      '<g data-trail-group="0">' + trail + '</g><g data-trail-group="1">' + trail + "</g>" +
      packetPill(0) + packetPill(1) + "</svg></div>";
  }
  /* per-archetype metric mini-cards, values derived per scene */
  var METRICS = {
    llm: [["INPUT TOKENS", 812, ""], ["OUTPUT TOKENS", 0, ""], ["LATENCY", 420, " ms"], ["COST", 0.4, "¢"]],
    prompt: [["PROMPT TOKENS", 640, ""], ["EXAMPLES", 3, ""], ["LATENCY", 380, " ms"], ["PASS RATE", 92, "%"]],
    agent: [["STEPS TAKEN", 1, ""], ["TOOL CALLS", 0, ""], ["TOKENS USED", 1200, ""], ["BUDGET LEFT", 88, "%"]],
    mcp: [["TOOLS FOUND", 12, ""], ["CALLS", 1, ""], ["ROUND TRIP", 90, " ms"], ["ERRORS", 0, ""]],
    rag: [["PASSAGES", 24, ""], ["KEPT", 5, ""], ["RETRIEVAL", 140, " ms"], ["GROUNDED", 96, "%"]],
    training: [["EXAMPLES", 42000, ""], ["EPOCH", 1, ""], ["LOSS", 2.4, ""], ["GPU HRS", 3.2, ""]],
    azure: [["REQUESTS/S", 850, ""], ["P95 LATENCY", 210, " ms"], ["ERRORS", 0.2, "%"], ["COST/DAY", 48, " $"]],
    observability: [["SIGNALS/S", 12000, ""], ["ALERTS", 7, ""], ["MTTD", 4, " min"], ["NOISE CUT", 81, "%"]],
    security: [["INPUTS SCANNED", 3400, ""], ["BLOCKED", 23, ""], ["SCAN TIME", 35, " ms"], ["AUDITED", 100, "%"]],
    deploy: [["BUILD", 6, " min"], ["TESTS", 1240, ""], ["CANARY", 5, "%"], ["ERRORS", 0.1, "%"]],
    system: [["REQUESTS/S", 2400, ""], ["P95 LATENCY", 320, " ms"], ["CACHE HIT", 78, "%"], ["COST/1K", 1.9, "¢"]],
    sysdesign: [["REQUESTS/S", 5200, ""], ["P99 LATENCY", 180, " ms"], ["CACHE HIT", 84, "%"], ["STORAGE", 2.4, " TB"]],
    pipeline: [["RECORDS/S", 18000, ""], ["LAG", 45, " s"], ["QUALITY", 99.2, "%"], ["COST/DAY", 36, " $"]]
  };
  function metricCards(lesson, stepIdx, step) {
    if (step && step.spec && step.spec.metrics) {
      return step.spec.metrics.map(function (m, i) {
        var shown = (m[1] % 1 !== 0) ? (Math.round(m[1] * 10) / 10).toString()
          : Math.round(m[1]).toLocaleString("en-US");
        return '<div class="metric-card" style="--enter-delay:' + (i * 90) + 'ms"><span>' + m[0] +
          '</span><b data-metric="' + m[1] + '" data-suffix="' + esc(m[2]) + '">' + shown + esc(m[2]) +
          "</b></div>";
      }).join("");
    }
    var set = METRICS[lesson.archetype] || METRICS.system;
    return set.map(function (m, i) {
      var grow = [1, 0.35, -0.08, 0.05][i % 4];
      var val = m[1] * (1 + grow * stepIdx * 0.6);
      if (m[1] === 0) val = stepIdx * (i === 1 ? 1 : 24);
      var decimalMetric = /COST|LOSS|ERRORS|QUALITY|STORAGE|GPU/.test(m[0]) && Math.abs(val) < 100;
      var shown = decimalMetric ? (Math.round(val * 10) / 10).toString()
        : Math.round(val).toLocaleString("en-US");
      return '<div class="metric-card" style="--enter-delay:' + (i * 90) + 'ms"><span>' + m[0] +
        '</span><b data-metric="' + val + '" data-suffix="' + esc(m[2]) + '">' + shown + esc(m[2]) +
        "</b></div>";
    }).join("");
  }
  function heroDiagram() {
    var nodes = [["User", "a goal", "person"], ["Agent", "plans + acts", "robot"], ["Answer", "grounded", "answer"]];
    var pos = [[112, 204], [340, 176], [568, 204]], edges = "", boxes = "";
    /* packet path arcs well above the figures so the pill never overlaps them */
    var pathD = "M112 126 Q226 52 340 98 Q454 52 568 126";
    edges = '<path class="hd-edge" d="M168 204 Q252 154 292 190"/>' +
      '<path class="hd-edge" d="M388 190 Q428 154 512 204"/>';
    nodes.forEach(function (n, i) {
      var f = KIND_FILLS[n[2]] || NODE_PASTELS[i % NODE_PASTELS.length];
      boxes += '<g class="hd-node" transform="translate(' + pos[i][0] + " " + pos[i][1] + ') scale(1.18)">' +
        isoBlock(n[2], f[0], f[1]) + "</g>" +
        '<text class="hd-name" x="' + pos[i][0] + '" y="' + (pos[i][1] + 132) + '" text-anchor="middle">' + n[0] + "</text>" +
        '<text class="sub" x="' + pos[i][0] + '" y="' + (pos[i][1] + 156) + '" text-anchor="middle">' + n[1] + "</text>";
    });
    var packet = '<path id="hd-path" d="' + pathD + '" fill="none" stroke="none"/>' +
      '<g class="hd-packet-pill"><rect x="-48" y="-17" width="96" height="34" rx="17"/>' +
      '<circle cx="-31" cy="0" r="5" fill="#fff"/><text x="7" y="6" text-anchor="middle">request</text>' +
      '<animateMotion dur="5.5s" repeatCount="indefinite" rotate="0"><mpath href="#hd-path"/></animateMotion></g>';
    return '<svg viewBox="0 0 680 392" role="img" aria-label="Diagram of a request moving from user through an agent to a grounded answer">' +
      edges + boxes + packet + "</svg>";
  }
  /* ---------- views ---------- */
  function continueCard() {
    var l = state.lastLesson && BY_ID[state.lastLesson];
    if (!l || (!state.completed.length && !state.bookmarks.length && !state.lastLesson)) return "";
    var next = isDone(l.id) ? (LESSONS[l.order + 1] || l) : l;
    return '<section class="block wrap" style="padding-top:26px"><div class="card continue-card"><div>' +
      '<span class="eyebrow">Continue learning</span><h3>' + esc(next.title) + "</h3><p>" + esc(next.trackName) +
      " · " + esc(next.moduleTitle) + " · " + next.minutes + ' min</p></div>' +
      '<a class="btn btn-primary" href="#/lesson/' + esc(next.id) + '">Resume lesson</a></div></section>';
  }

  /* Five Layers guided path: Prompt -> Context -> Harness -> Loop -> Graph.
     Original copy; each layer links to existing lessons (counts unchanged). */
  var FIVE_LAYERS = [
    { name: "Prompt engineering", controls: "Sets the role, task, limits, and output format.",
      breaks: "Weak prompts produce different interpretations across runs.",
      lessons: ["anatomy-of-a-strong-prompt"] },
    { name: "Context engineering", controls: "Selects retrieved evidence, history, and tool results for the context window.",
      breaks: "Poor context selection wastes tokens and can omit the fact needed for the answer.",
      lessons: ["context-budgets-what-to-include", "context-windows-and-their-limits"] },
    { name: "Harness engineering", controls: "Adds tool schemas, permissions, retries, limits, and traces around model calls.",
      breaks: "Without checks and traces, bad tool responses can fail without an alert.",
      lessons: ["designing-a-tool-schema", "guardrails-for-agent-actions"] },
    { name: "Loop engineering", controls: "Runs the task, checks the result against a pass mark, fixes errors, and repeats.",
      breaks: "Without a check step, a person must review each result and fix repeat errors.",
      lessons: ["the-agent-loop-think-act-observe", "agent-evaluation-harnesses"] },
    { name: "Graph engineering", controls: "Sets which agents run in parallel, which wait, and which actions need human approval.",
      breaks: "Uncoordinated agents can duplicate work and raise cost while tasks still wait in sequence.",
      lessons: ["multi-agent-handoffs", "human-in-the-loop-approvals"] }
  ];
  function fiveLayersSection() {
    return '<section class="block five-layers"><div class="section-head"><div>' +
      "<h2>The Five Layers path</h2><p>Five control points for an agent system, from prompt text to agent coordination.</p></div></div>" +
      '<div class="five-stack">' + FIVE_LAYERS.map(function (layer, i) {
        var links = layer.lessons.map(function (id) { return BY_ID[id]; }).filter(Boolean).map(function (l) {
          return '<a class="five-lesson" href="#/lesson/' + esc(l.id) + '">' + esc(l.title) +
            ' <span>' + l.minutes + " min</span></a>";
        }).join("");
        return '<article class="card five-layer" style="--layer-i:' + i + '">' +
          '<span class="five-num">' + (i + 1) + "</span><div class=\"five-body\">" +
          "<h3>" + esc(layer.name) + "</h3><p>" + esc(layer.controls) + "</p>" +
          '<p class="five-breaks">' + esc(layer.breaks) + "</p>" +
          '<div class="five-links">' + links + "</div></div></article>";
      }).join("") + "</div></section>";
  }
  /* ---------- dashboard (greeting, stats, constellation, activity) ---------- */
  var SHORT_TRACK = { "Advanced AI: Engineering, Agents & Security": "Advanced AI",
    "AI Agents & LLMs": "Agents & LLMs", "AIOps & MLOps": "AIOps & MLOps",
    "System Design": "System Design",
    "Programming: .NET, Java & Python": "Programming",
    "DevOps & DevSecOps": "DevOps",
    "Data Structures & Algorithms": "DSA",
    "Project Management": "Project Mgmt",
    "SDLC & ADLC": "SDLC & ADLC",
    "Networking, APIs & Architecture": "Networking & APIs",
    "Cybersecurity": "Cybersecurity",
    "Data Engineering & Big Data": "Data Engineering",
    "Marketing & Web Growth": "Marketing",
    "Story Concepts": "Story Concepts" };
  function dayKey(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" +
      String(d.getDate()).padStart(2, "0");
  }
  function activityLog() { return Array.isArray(state.activity) ? state.activity : []; }
  function logActivity(lesson, minutes, type) {
    if (!Array.isArray(state.activity)) state.activity = [];
    state.activity.push({ d: dayKey(new Date()), m: minutes > 0 ? Math.max(1, Math.round(minutes * 10) / 10) : 0,
      id: lesson.id, type: type || "scene", t: Date.now() });
    if (state.activity.length > 600) state.activity = state.activity.slice(-600);
    save();
  }
  function last7Days() {
    var out = [], byDay = {};
    activityLog().forEach(function (a) { byDay[a.d] = (byDay[a.d] || 0) + (a.m || 0); });
    for (var i = 6; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      out.push({ key: dayKey(d), label: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()],
        mins: Math.round(byDay[dayKey(d)] || 0) });
    }
    return out;
  }
  function dayStreak() {
    var days = {};
    activityLog().forEach(function (a) { days[a.d] = 1; });
    var streak = 0, d = new Date();
    if (!days[dayKey(d)]) d.setDate(d.getDate() - 1); /* streak survives until end of today */
    while (days[dayKey(d)]) { streak++; d.setDate(d.getDate() - 1); }
    return streak;
  }
  function fmtMins(m) {
    if (m < 60) return m + " min";
    return Math.floor(m / 60) + "h " + (m % 60 ? (m % 60) + "m" : "").trim();
  }
  var STAT_ICONS = {
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 4.5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    clock: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3.5 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    flame: '<path d="M12 22c4.4 0 7-2.8 7-6.5 0-3-2-5.5-3.5-7C14 6.8 13 5 13 2c-3 2-5 4.8-5 8-1-.7-1.8-1.7-2.3-3C4.6 8.6 4 10.6 4 12.5 4 18 7.6 22 12 22Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M7 6H4a2 2 0 0 0 2 4h1M17 6h3a2 2 0 0 1-2 4h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8" fill="none" stroke="currentColor" stroke-width="2"/>',
    spark: '<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="18.5" cy="17.5" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/>',
    award: '<circle cx="12" cy="9" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="m8.5 14-2 8 5.5-3 5.5 3-2-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m9.5 9 2 2 3.5-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function statCard(icon, tile, value, label, sub, pct) {
    return '<div class="card dash-stat"><span class="dash-stat-tile ' + tile + '"><svg viewBox="0 0 24 24" aria-hidden="true">' +
      STAT_ICONS[icon] + '</svg></span><div class="dash-stat-body"><b>' + value + "</b><span>" + label + "</span>" +
      (sub ? "<small>" + sub + "</small>" : "") +
      (pct != null ? '<div class="progress-bar"><i style="width:' + pct + '%"></i></div>' : "") +
      "</div></div>";
  }
  function greetingCard(next, weekMins) {
    var now = new Date(), h = now.getHours();
    var greet = h < 12 ? "Good morning" : (h < 17 ? "Good afternoon" : "Good evening");
    var dateLine = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    var name = (state.name || "").trim();
    return '<section class="card greeting-card"><div class="greeting-main">' +
      '<img class="hero-logo" src="icon.svg?v=20261230u" alt="" width="46" height="46">' +
      '<span class="eyebrow">' + esc(dateLine) + '</span>' +
      '<h1>' + greet + ', <input id="learner-name" class="learner-name" type="text" maxlength="24" ' +
      'value="' + esc(name) + '" placeholder="learner" aria-label="Your name (stored only in this browser)"></h1>' +
      '<p class="lede">' + (weekMins > 0
        ? "You have studied <b>" + fmtMins(weekMins) + "</b> in the last 7 days."
        : LESSONS.length + " animated lessons across " + TRACKS.length + " tracks — AI, programming, data, design and more. Each lesson has an animated diagram, narration, and three quiz questions.") + "</p>" +
      '<div class="hero-ctas"><a class="btn btn-primary" href="#/lesson/' + esc(next.id) + '">' +
      ((state.completed.length || state.lastLesson) ? "Continue learning" : "Start your first lesson") + "</a>" +
      '<a class="btn" href="#/lessons">Browse lessons</a>' +
      '<span class="free-badge">Free forever</span></div>' +
      '<p class="muted small greeting-next">Next up: <b>' + esc(next.title) + "</b> · " + esc(next.moduleTitle) +
      " · " + next.minutes + ' min</p></div>' +
      '<div class="dash-diagram">' + heroDiagram() +
      '<p class="hd-caption">The packet shows a prompt moving to the model.</p></div></section>';
  }
  function constellationBanner(doneIds) {
    var doneSet = {};
    doneIds.forEach(function (id) { doneSet[id] = 1; });
    var points = LESSONS.map(function (l) {
      var seed = hashCode(l.id);
      return { title: l.title, x: 18 + (seed % 1164),
        y: 16 + (Math.floor(seed / 7) % 148), on: !!doneSet[l.id] };
    });
    /* faint connecting lines: a spread of stars chained left-to-right, plus
       a brighter chain through the lit (completed) stars when there are 2+ */
    function chain(list, cls) {
      if (list.length < 2) return "";
      var pts = list.slice().sort(function (a, b) { return a.x - b.x; })
        .map(function (p) { return p.x + "," + p.y; }).join(" ");
      return '<polyline class="' + cls + '" points="' + pts + '"/>';
    }
    var spread = points.filter(function (p, i) { return i % 6 === 0; });
    var lines = chain(spread, "constellation-link") +
      chain(points.filter(function (p) { return p.on; }), "constellation-link lit");
    var stars = points.map(function (p) {
      return '<circle class="star' + (p.on ? " lit" : "") + '" cx="' + p.x + '" cy="' + p.y +
        '" r="' + (p.on ? 3.4 : 1.7) + '"><title>' + esc(p.title) + "</title></circle>";
    }).join("");
    return '<section class="constellation card"><svg class="constellation-stars" viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      lines + stars + '</svg><div class="constellation-copy"><span class="eyebrow light">Your constellation</span>' +
      "<h2>" + doneIds.length + " of " + LESSONS.length + " stars lit</h2>" +
      "<p>One star for each finished lesson.</p>" +
      '<button type="button" class="btn btn-light" data-scroll-to="tracks-section">Continue</button></div></section>';
  }
  function activityPanel(days) {
    var max = Math.max.apply(null, days.map(function (d) { return d.mins; }).concat([10]));
    var bars = days.map(function (d) {
      var h = Math.max(4, Math.round(d.mins / max * 100));
      return '<div class="activity-day"><span class="activity-mins">' + (d.mins ? d.mins + "m" : "") + "</span>" +
        '<span class="activity-bar-wrap"><i class="activity-bar' + (d.mins ? " on" : "") + '" style="height:' + h + '%"></i></span>' +
        "<span>" + d.label + "</span></div>";
    }).join("");
    return '<div class="card activity-card"><div class="section-head"><div><h3>Last 7 days</h3>' +
      "<p>Minutes counted from scenes you opened.</p></div></div>" +
      '<div class="activity-chart" role="img" aria-label="Study minutes per day for the last seven days">' + bars + "</div></div>";
  }
  function continueList() {
    var items = inProgressLessons().slice(0, 4);
    if (!items.length && state.lastLesson && BY_ID[state.lastLesson] && !isDone(state.lastLesson)) {
      items = [BY_ID[state.lastLesson]];
    }
    var body = items.length ? items.map(function (l) {
      var total = sceneCount(l), seen = Math.min(seenScenes(l.id).length, total);
      var pct = total ? Math.round(seen / total * 100) : 0;
      return '<div class="continue-row"><div class="continue-main"><span class="eyebrow">' +
        esc(SHORT_TRACK[l.trackName] || l.trackName) + " · " + esc(l.moduleTitle) + "</span>" +
        '<b>' + esc(l.title) + '</b><div class="progress-bar"><i style="width:' + pct + '%"></i></div>' +
        '<small>Scene ' + Math.max(1, seen) + " of " + total + " · " + l.minutes + ' min</small></div>' +
        '<a class="btn btn-primary btn-sm continue-play" href="#/lesson/' + esc(l.id) + '" aria-label="Continue ' +
        esc(l.title) + '">▶</a></div>';
    }).join("")
      : '<div class="empty"><h3>Nothing in progress yet</h3><p>Open a lesson. It will appear here until you finish it.</p>' +
        '<a class="btn btn-primary btn-sm" href="#/lesson/' + esc((CORE_ORDER[0] || LESSONS[0].id)) + '">Start your first lesson</a></div>';
    return '<div class="card continue-card"><div class="section-head"><div><h3>Continue learning</h3>' +
      "<p>Lessons you started but have not finished.</p></div></div>" + body + "</div>";
  }
  /* ---------- dark dashboard (ChaiCode Labs-style, original) ---------- */
  var calOffset = 0, weekTab = "minutes";
  function calendarHTML() {
    var now = new Date();
    var view = new Date(now.getFullYear(), now.getMonth() + calOffset, 1);
    var year = view.getFullYear(), month = view.getMonth();
    var firstDow = (new Date(year, month, 1).getDay() + 6) % 7; /* Mon first */
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var prevDays = new Date(year, month, 0).getDate();
    var practiced = {};
    activityLog().forEach(function (a) { practiced[a.d] = 1; });
    var cells = "", total = Math.ceil((firstDow + daysInMonth) / 7) * 7;
    for (var i = 0; i < total; i++) {
      var dNum = i - firstDow + 1, cls = "cal-day", label = dNum;
      if (dNum < 1) { label = prevDays + dNum; cls += " dim"; }
      else if (dNum > daysInMonth) { label = dNum - daysInMonth; cls += " dim"; }
      else {
        var key = dayKey(new Date(year, month, dNum));
        if (practiced[key]) cls += " practiced";
        if (calOffset === 0 && dNum === now.getDate()) cls += " today";
      }
      cells += '<span class="' + cls + '">' + label + "</span>";
    }
    var rings = "";
    for (var r = 0; r < 9; r++) rings += "<i></i>";
    return '<div class="cal-card"><div class="cal-rings" aria-hidden="true">' + rings + "</div>" +
      '<div class="cal-head"><h3>' + view.toLocaleDateString("en-GB", { month: "long" }) +
      ' <span>' + year + '</span></h3><div class="cal-nav">' +
      (calOffset !== 0 ? '<button type="button" class="cal-today-btn" data-cal="0">Today</button>' : "") +
      '<button type="button" data-cal="-1" aria-label="Previous month">\u2039</button>' +
      '<button type="button" data-cal="1" aria-label="Next month">\u203a</button></div></div>' +
      '<div class="cal-grid cal-dow"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span>' +
      "<span>Fri</span><span>Sat</span><span>Sun</span></div>" +
      '<div class="cal-grid">' + cells + "</div>" +
      '<p class="cal-legend"><i class="cal-dot today"></i> Today <i class="cal-dot practiced"></i> Practised</p></div>';
  }
  function comingUpHTML(next) {
    var items = inProgressLessons().filter(function (l) { return l.id !== next.id; }).slice(0, 3);
    var rows = [{ l: next, tag: "Next lesson" }].concat(items.map(function (l) {
      return { l: l, tag: "In progress" };
    })).map(function (it) {
      var total = sceneCount(it.l), seen = Math.min(seenScenes(it.l.id).length, total);
      return '<a class="coming-row" href="#/lesson/' + esc(it.l.id) + '"><span class="coming-tag">' +
        it.tag + "</span><span class=\"coming-main\"><b>" + esc(it.l.title) + "</b><small>" +
        esc(SHORT_TRACK[it.l.trackName] || it.l.trackName) + " \u00b7 " + esc(it.l.moduleTitle) +
        " \u00b7 " + it.l.minutes + " min" + (seen ? " \u00b7 scene " + seen + " of " + total : "") +
        "</small></span><span class=\"coming-arrow\" aria-hidden=\"true\">\u2192</span></a>";
    }).join("");
    return '<section class="coming-up"><div class="dash-sec-head"><h2>Coming up</h2>' +
      '<a href="#/lessons">All lessons \u2197</a></div>' + rows + "</section>";
  }
  function challengeHTML() {
    var core = CORE_ORDER.map(function (id) { return BY_ID[id]; }).filter(Boolean);
    var target = core.filter(function (l) { return !isDone(l.id); })[0] || core[0];
    var coreDone = core.filter(function (l) { return isDone(l.id); }).length;
    return '<section class="challenge-card"><span class="challenge-badge">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true">' + STAT_ICONS.trophy + "</svg>Daily practice</span>" +
      "<h2>One lesson,<br>seen clearly.</h2><p>Finish <b>" + esc(target.title) + "</b> and its three " +
      "quiz questions. Core path: " + coreDone + " of " + core.length + " done.</p>" +
      '<a class="challenge-btn" href="#/lesson/' + esc(target.id) + '">Start the lesson \u2192</a></section>';
  }
  function weekSeries(tab) {
    var byDay = {};
    activityLog().forEach(function (a) {
      if (tab === "minutes") byDay[a.d] = (byDay[a.d] || 0) + (a.m || 0);
      else if (tab === "chapters" && a.type === "complete") byDay[a.d] = (byDay[a.d] || 0) + 1;
      else if (tab === "checks" && a.type === "check") byDay[a.d] = (byDay[a.d] || 0) + 1;
    });
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      out.push({ label: ["S", "M", "T", "W", "T", "F", "S"][d.getDay()],
        value: Math.round(byDay[dayKey(d)] || 0), today: i === 0 });
    }
    return out;
  }
  function thisWeekHTML() {
    var series = weekSeries(weekTab);
    var total = series.reduce(function (s2, d) { return s2 + d.value; }, 0);
    var max = Math.max.apply(null, series.map(function (d) { return d.value; }).concat([1]));
    var bars = series.map(function (d) {
      var h = d.value ? Math.max(12, Math.round(d.value / max * 100)) : 4;
      return '<div class="week-day"><span class="week-bar-wrap"><i class="week-bar' +
        (d.value ? " on" : "") + (d.today ? " today" : "") + '" style="height:' + h + '%"></i></span>' +
        "<span>" + d.label + "</span></div>";
    }).join("");
    var done = state.completed.filter(function (id) { return BY_ID[id]; }).length;
    var checksTotal = Object.keys(state.quiz || {}).reduce(function (s2, id) {
      return s2 + (state.quiz[id] || 0);
    }, 0);
    var head = weekTab === "minutes"
      ? "<b>" + fmtMins(total) + "</b><span>this week</span>"
      : "<b>" + total + "</b><span>" + (weekTab === "chapters" ? "lessons finished" : "quiz checks") + " this week</span>";
    var tabs = [["minutes", "Minutes"], ["chapters", "Chapters"], ["checks", "Checks"]].map(function (t) {
      return '<button type="button" role="tab" data-week-tab="' + t[0] + '" aria-selected="' +
        (weekTab === t[0]) + '" class="week-tab' + (weekTab === t[0] ? " on" : "") + '">' + t[1] + "</button>";
    }).join("");
    return '<section class="week-card"><div class="week-head"><h2>This week</h2>' +
      '<span class="streak-pill"><svg viewBox="0 0 24 24" aria-hidden="true">' + STAT_ICONS.flame +
      "</svg>" + dayStreak() + " day streak</span></div>" +
      '<p class="week-total">' + head + "</p>" +
      '<div class="week-tabs" role="tablist" aria-label="This week metric">' + tabs + "</div>" +
      '<div class="week-chart" role="img" aria-label="Last seven days, ' + weekTab + '">' + bars + "</div>" +
      '<div class="week-foot"><div><b>' + done + "</b><span>Chapters</span></div>" +
      "<div><b>" + checksTotal + "</b><span>Checks</span></div>" +
      "<div><b>" + state.bookmarks.filter(function (id) { return BY_ID[id]; }).length +
      "</b><span>Bookmarks</span></div></div></section>";
  }
  function continueCardsHTML(next) {
    var items = inProgressLessons().slice(0, 4);
    if (!items.length) items = [next];
    var cards = items.map(function (l) {
      var total = sceneCount(l), seen = Math.min(seenScenes(l.id).length, total);
      var pct = total ? Math.round(seen / total * 100) : 0;
      return '<a class="continue-card2" href="#/lesson/' + esc(l.id) + '">' +
        '<span class="continue-tile" style="background:' + esc(l.trackColor || "#f6dfae") + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' + STAT_ICONS.book + "</svg></span>" +
        '<span class="continue-body"><small>' + esc(SHORT_TRACK[l.trackName] || l.trackName) +
        " \u00b7 " + esc(l.moduleTitle) + "</small><b>" + esc(l.title) + "</b>" +
        '<span class="progress-bar"><i style="width:' + pct + '%"></i></span>' +
        "<small>Scene " + Math.max(1, seen) + " of " + total + " \u00b7 " + l.minutes + " min</small></span></a>";
    }).join("");
    return '<section class="continue-sec"><div class="dash-sec-head"><h2>Continue learning</h2>' +
      '<a href="#/lessons">All lessons \u2197</a></div><div class="continue-grid">' + cards + "</div></section>";
  }
  function dashboardHome(next) {
    var now = new Date(), h = now.getHours();
    var greet = h < 12 ? "Good morning" : (h < 17 ? "Good afternoon" : "Good evening");
    var name = (state.name || "").trim();
    return '<section class="dash-hero"><div><h1>' + greet + ', <input id="learner-name" ' +
      'class="learner-name dash-name" type="text" maxlength="24" value="' + esc(name) +
      '" placeholder="learner" aria-label="Your name (stored only in this browser)"></h1>' +
      "<p>Pick up where you left off. One lesson today is a good day.</p></div>" +
      '<div class="dash-hero-side"><span>Free forever \u00b7 every lesson open</span>' +
      '<a class="dash-pill-btn" href="#/lessons">Browse lessons</a>' +
      '<a class="dash-pill-btn ghost" href="#/welcome">View landing</a></div></section>' +
      '<div class="dash-grid"><div class="dash-col-cal" id="dash-calendar">' + calendarHTML() + "</div>" +
      comingUpHTML(next) +
      '<div class="dash-col-side">' + challengeHTML() +
      '<div id="dash-week">' + thisWeekHTML() + "</div></div></div>" +
      continueCardsHTML(next);
  }
  /* ---------- catalog (milestone, topic chips, module grid) ---------- */
  function milestoneBanner() {
    var coreDone = CORE_ORDER.filter(function (id) { return isDone(id); }).length;
    var total = CORE_ORDER.length || 28;
    var pct = Math.round(coreDone / total * 100);
    var circ = 2 * Math.PI * 34;
    var nextCore = CORE_ORDER.filter(function (id) { return !isDone(id); })[0] || CORE_ORDER[0];
    return '<section class="card milestone-banner"><div class="milestone-ring">' +
      '<svg width="88" height="88" viewBox="0 0 88 88" role="img" aria-label="' + coreDone + " of " + total + ' core lessons complete">' +
      '<circle class="ring track" cx="44" cy="44" r="34" fill="none" stroke-width="9"/>' +
      '<circle class="ring fill" cx="44" cy="44" r="34" fill="none" stroke-width="9" stroke-dasharray="' + circ +
      '" stroke-dashoffset="' + (circ * (1 - pct / 100)) + '"/>' +
      '<text x="44" y="49" text-anchor="middle" font-size="16" font-weight="850" fill="var(--text)">' +
      coreDone + " of " + total + '</text></svg></div>' +
      '<div class="milestone-copy"><span class="eyebrow">Core milestone</span>' +
      "<h2>The " + total + " core lessons</h2>" +
      "<p>Start here if you are new. Later lessons use these terms and ideas.</p>" +
      '<div class="progress-bar"><i style="width:' + pct + '%"></i></div>' +
      '<p class="muted small">28 lessons. No account needed.</p></div>' +
      '<a class="btn btn-primary" href="#/lesson/' + esc(nextCore) + '">Keep learning</a></section>';
  }
  function topicChips(activeTrackId, asLinks) {
    function chip(id, label, count, color, on) {
      var inner = (color ? '<span class="topic-dot" style="background:' + esc(color) + '"></span>' : "") +
        esc(label) + ' <span class="topic-count">' + count + "</span>";
      if (asLinks) return '<a class="topic-chip' + (on ? " on" : "") + '" href="#/lessons' +
        (id ? "?track=" + encodeURIComponent(id) : "") + '">' + inner + "</a>";
      return '<button type="button" class="topic-chip' + (on ? " on" : "") + '" data-filter-track="' +
        esc(id) + '" aria-pressed="' + !!on + '">' + inner + "</button>";
    }
    return '<div class="topic-chips" role="group" aria-label="Filter by topic">' +
      chip("", "All topics", LESSONS.length, "", !activeTrackId) +
      /* active track first; NOTE: no `current` lesson exists in catalog
         scope — referencing it here crashed #/lessons in v=p */
      TRACKS.slice().sort(function (a, b) { return (b.id === activeTrackId) - (a.id === activeTrackId); }).map(function (t) {
        return chip(t.id, SHORT_TRACK[t.name] || t.name, t.lessons.length, t.color, t.id === activeTrackId);
      }).join("") + "</div>";
  }
  function trackSection(track) {
    return '<section class="block catalog-track"><div class="section-head"><div>' +
      '<span class="eyebrow">' + esc((SHORT_TRACK[track.name] || track.name).toUpperCase()) + "</span>" +
      '<h2><a class="track-section-link" href="#/track/' + esc(track.id) + '">' + esc(track.name) + '</a></h2><p>' + esc(track.description) + "</p></div>" +
      '<a class="btn btn-sm" href="#/track/' + esc(track.id) + '">Open track \u2192</a></div>' +
      '<div class="module-grid">' + track.modules.map(function (m, i) {
        return moduleCard(track, m, i);
      }).join("") + "</div></section>";
  }
  function bindViewAll(scope) {
    (scope || app).querySelectorAll("[data-view-all]").forEach(function (btn) {
      if (btn.dataset.bound) return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", function () {
        var card = btn.closest(".module-card");
        var open = card.classList.toggle("expanded");
        btn.setAttribute("aria-expanded", open);
        btn.textContent = open ? "Show less" : "View all " + card.querySelectorAll(".mod-row").length + " lessons";
      });
    });
  }

  /* ---------- landing (new visitors) vs dashboard (returning) ----------
     #/ shows the landing page until the visitor has any progress
     (completed, bookmarked, seen a scene, or opened a lesson); after
     that #/ is their dashboard. #/welcome always shows the landing,
     #/dashboard always shows the dashboard. */
  function hasProgress() {
    if (state.completed.length || state.bookmarks.length || state.lastLesson) return true;
    var seen = state.seen || {};
    return Object.keys(seen).some(function (id) { return (seen[id] || []).length > 0; });
  }
  function viewLanding() {
    var firstCore = CORE_ORDER[0] || (LESSONS[0] && LESSONS[0].id);
    var hours = Math.round(TOTAL_MINUTES / 60);
    var moduleCount = TRACKS.reduce(function (n, t) { return n + t.modules.length; }, 0);
    var sceneTotal = LESSONS.reduce(function (n, l) { return n + sceneCount(l); }, 0);
    var how = [
      ["Watch the diagram move", "Each scene adds a step to the diagram. A labelled packet shows the request moving between parts.",
       '<circle cx="5" cy="19" r="2.4" /><circle cx="19" cy="5" r="2.4" /><path d="M5 16.6V9a4 4 0 0 1 4-4h7.6" /><path d="m14 2.5 2.6 2.5L14 7.5" />'],
      ["Guided narration", "Press play to hear the scene text. Captions show the same text.",
       '<path d="M4 9v6h4l5 4V5L8 9H4Z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" />'],
      ["Explain simply", "The Simply tab gives a short summary, an analogy, and definitions for key terms.",
       '<path d="M4 6h16M4 12h10M4 18h13" />'],
      ["Check, then continue", "Each lesson ends with three questions. Progress and bookmarks stay in this browser.",
       '<circle cx="12" cy="12" r="9" /><path d="m8 12.4 2.7 2.7L16.2 9.4" />']
    ];
    var faq = [
      ["What does it cost?", "₹0. All " + LESSONS.length + " lessons are open. There are no ads or paid tiers."],
      ["Do I need an account?", "No. Open a lesson. Progress is saved in this browser."],
      ["Where is my progress saved?", "In local storage on this device. Clearing site data deletes it. Layers does not send progress to a server."],
      ["Does it work offline?", "After the first visit, loaded lessons work offline. Narration uses a voice installed in your browser."],
      ["Where should I start?", "Choose a track and open module 1. Starred lessons cover terms used in later lessons."]
    ];
    var check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
    app.innerHTML = '<div class="wrap landing">' +
      '<section class="landing-hero"><div class="landing-hero-copy">' +
      '<span class="landing-badge"><i></i>Free forever \u00b7 No sign-up \u00b7 No paywall</span>' +
      "<h1>AI systems,<br>shown in<br><em>diagrams</em>.</h1>" +
      '<p class="lede">' + LESSONS.length + " animated, narrated lessons across " + TRACKS.length + " tracks \u2014 " +
      "from agent loops to system design. Each lesson uses short scenes and plain language.</p>" +
      '<div class="hero-ctas"><a class="btn btn-primary btn-lg" href="#/lesson/' + esc(firstCore) +
      '">Start learning free <span aria-hidden="true">\u2192</span></a><a class="btn btn-lg" href="#/lessons">Browse ' + LESSONS.length + ' lessons</a></div>' +
      '<ul class="landing-proof"><li>' + check + 'No account needed</li><li>' + check +
      'Progress saved in your browser</li><li>' + check + 'Works offline after first visit</li></ul>' +
      '<nav class="landing-topics" aria-label="Popular topics">' +
      [["Agent loops","the-agent-loop-think-act-observe"],["RAG search","hybrid-search-keywords-vectors"],
       ["MCP","mcp-architecture-host-client-server"],["Attention","attention-step-by-step"],
       ["System design","design-a-url-shortener"],["Guardrails","guardrails-for-agent-actions"]]
      .filter(function (t) { return BY_ID[t[1]]; }).map(function (t) {
        return '<a href="#/lesson/' + t[1] + '">' + t[0] + '</a>'; }).join("") + '</nav>' +
      '</div><div class="landing-stack"><div class="landing-stack-card back-a" aria-hidden="true"></div>' +
      '<div class="landing-stack-card back-b" aria-hidden="true"></div>' +
      '<div class="landing-preview" aria-label="Preview of a Layers lesson">' +
      '<div class="landing-preview-head"><span class="landing-window-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
      '<span class="landing-preview-title">The Agent Loop</span>' +
      '<span class="landing-preview-chip">Scene 3 of 9 \u00b7 Think</span></div>' +
      '<div class="landing-preview-stage">' + heroDiagram() +
      '<span class="landing-float-chip chip-a" aria-hidden="true"><small>Tokens</small><b>1,240</b></span>' +
      '<span class="landing-float-chip chip-b" aria-hidden="true"><small>Cost</small><b>2\u00a2</b></span></div>' +
      '<ol class="landing-stepper" aria-hidden="true">' +
      ["Chatbot","Agent","Think","Act","Observe","Finish"].map(function (n, i) {
        return '<li class="' + (i < 2 ? "seen" : i === 2 ? "on" : "") + '"><i>' + (i + 1) + '</i><span>' + n + '</span></li>';
      }).join("") + '</ol>' +
      '<div class="landing-transport" aria-hidden="true"><span class="landing-play">\u25b6</span>' +
      '<span class="landing-progress"><i></i></span><span>Guided</span><span>CC</span><span>1\u00d7</span></div>' +
      '<div class="landing-diagram-foot"><span>Guided narration</span><span>Explain simply</span><span>3-question check</span></div></div></div></section>' +
      '<section class="landing-stats" aria-label="Course facts">' +
      [[LESSONS.length, "lessons, all open", "book"], [TRACKS.length, "tracks", "grid"],
       [sceneTotal.toLocaleString("en-IN"), "animated scenes", "spark"],
       ["\u2248" + hours + " hrs", "of guided scenes", "clock"]].map(function (x) {
        return '<div class="landing-stat"><span class="landing-stat-icon" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24">' + (STAT_ICONS[x[2]] || STAT_ICONS.book) + '</svg></span>' +
          '<span class="landing-stat-copy"><b>' + x[0] + "</b><span>" + x[1] + "</span></span></div>";
      }).join("") + "</section>" +
      '<section class="landing-search" aria-label="Search lessons"><div class="search-box search-pill">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.8-3.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<input id="landing-q" type="search" placeholder="Search ' + LESSONS.length + ' lessons \u2014 try \u201cagent loop\u201d" aria-label="Search lessons"><kbd>/</kbd></div>' +
      '<div class="landing-search-tags"><span>Popular:</span>' +
      ["embeddings","MCP","caching","queues","fine-tuning"].map(function (q) {
        return '<a href="#/lessons?q=' + encodeURIComponent(q) + '">' + q + '</a>'; }).join("") +
      '</div></section>' +
      '<section class="block landing-tracks" id="tracks-section"><div class="section-head"><div>' +
      '<span class="landing-eyebrow">Curriculum</span><h2>Start with a track</h2>' +
      "<p>Six of " + TRACKS.length + " tracks. Each one runs in module order, from first principles to production.</p></div>" +
      '<a class="btn" href="#/tracks">All ' + TRACKS.length + ' tracks \u2192</a></div>' +
      '<div class="bento">' + TRACKS.slice(0, 6).map(function (t) { return trackCard(t, false); }).join("") +
      '<a class="landing-more-tracks" href="#/tracks"><b>+' + (TRACKS.length - 6) + ' more tracks</b>' +
      '<span>' + TRACKS.slice(6).map(function (t) { return esc(SHORT_TRACK[t.name] || t.name); }).join(" \u00b7 ") +
      '</span><em>Browse all tracks \u2192</em></a></div></section>' +
      '<section class="block landing-how-wrap"><div class="section-head"><div>' +
      '<span class="landing-eyebrow">How it works</span><h2>Each scene adds one step</h2>' +
      "<p>Open a lesson and press play. No install or setup.</p></div></div>" +
      '<div class="landing-how">' + how.map(function (h, i) {
        return '<article class="how-step"><span class="how-step-num">' + (i + 1) + "</span>" +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          h[2] + "</svg><h3>" + h[0] + "</h3><p>" + h[1] + "</p></article>";
      }).join("") + "</div></section>" +
      fiveLayersSection() +
      '<section class="block landing-faq"><div class="section-head"><div>' +
      '<span class="landing-eyebrow">Questions</span><h2>Before you start</h2></div></div>' +
      '<div class="landing-faq-grid">' + faq.map(function (q) {
        return '<details class="faq-item"><summary>' + q[0] + "</summary><p>" + q[1] + "</p></details>";
      }).join("") + "</div></section>" +
      '<section class="landing-cta"><div><span class="landing-eyebrow light">Free forever</span>' +
      "<h2>Start with the first core lesson</h2>" +
      "<p>How a language model predicts text. It has eight scenes and takes eight minutes. No account is needed.</p></div>" +
      '<a class="btn btn-light btn-lg" href="#/lesson/' + esc(firstCore) + '">Start learning free \u2192</a></section>' +
      "</div>";
    var landingQ = document.getElementById("landing-q");
    if (landingQ) landingQ.addEventListener("keydown", function (e) {
      if (e.key === "Enter") location.hash = "#/lessons?q=" + encodeURIComponent(landingQ.value.trim());
    });
    app.querySelectorAll("[data-scroll-to]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = document.getElementById(btn.getAttribute("data-scroll-to"));
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }
  function viewHome() {
    var featuredIds = ["the-agent-loop-think-act-observe", "mcp-architecture-host-client-server",
      "hybrid-search-keywords-vectors", "attention-step-by-step", "design-a-url-shortener",
      "fine-tuning-with-lora"];
    var featured = featuredIds.map(function (id) { return BY_ID[id]; }).filter(Boolean);
    var done = state.completed.filter(function (id) { return BY_ID[id]; });
    var pct = LESSONS.length ? Math.round(done.length / LESSONS.length * 100) : 0;
    var circ = 2 * Math.PI * 52;
    var studyMins = done.reduce(function (sum, id) { return sum + BY_ID[id].minutes; }, 0);
    var next = nextLesson();
    var selTrack = (state.lastLesson && BY_ID[state.lastLesson])
      ? TRACK_BY_ID[BY_ID[state.lastLesson].trackId] : TRACKS[0];
    app.innerHTML =
      '<div class="wrap dash-wrap">' + dashboardHome(next) +
      '<section class="block"><div class="home-search search-box">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.8-3.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<input id="home-q" type="search" placeholder="Search lessons" aria-label="Search lessons"></div></section>' +

      '<section class="block" id="tracks-section"><div class="section-head"><div><h2>Learning tracks</h2>' +
      "<p>" + TRACKS.length + " structured paths \u2014 AI, programming, data, design and more. All " + LESSONS.length + " lessons are free, forever.</p></div></div>" +
      '<div class="bento">' + TRACKS.map(function (t) { return trackCard(t, false); }).join("") +
      '<div class="card bento-stat"><b><span data-ticker="' + LESSONS.length + '">' + LESSONS.length + "</span> lessons</b><p>" + TRACKS.length +
      " tracks \u00b7 ~" + Math.round(TOTAL_MINUTES / 60) + ' hours of guided, narrated scenes.</p>' +
      '<a class="btn btn-sm" href="#/lessons">Browse the catalog</a></div></div></section>' +

      '<section class="block"><div class="section-head"><div><h2>Modules</h2>' +
      '<p id="mod-track-name">' + esc(selTrack.name) + '</p></div><div class="track-tabs" role="tablist" aria-label="Choose track">' +
      TRACKS.map(function (t) {
        return '<button type="button" role="tab" data-track-tab="' + esc(t.id) + '" aria-selected="' +
          (t.id === selTrack.id) + '" class="track-tab' + (t.id === selTrack.id ? " on" : "") + '">' + esc(SHORT_TRACK[t.name] || t.name) + "</button>";
      }).join("") + '</div></div><div class="module-grid" id="module-grid">' +
      selTrack.modules.map(function (m, i) { return moduleCard(selTrack, m, i); }).join("") + "</div></section>" +

      fiveLayersSection() +
      '<section class="block"><div class="section-head"><div><h2>Popular lessons</h2>' +
      "<p>Six lessons on agents, retrieval, attention, and system design.</p></div>" +
      '<a class="btn btn-sm" href="#/lessons">Full catalog</a></div>' +
      '<div class="grid grid-3">' + featured.map(lessonCard).join("") + "</div></section>" +
      '<section class="block" style="padding-bottom:20px"><div class="section-head"><div><h2>How Layers works</h2></div></div>' +
      '<div class="grid grid-3">' +
      howCard("Watch the flow", "Each of the " + LESSONS.length + " lessons shows a request moving through the system, one scene at a time.",
        '<path d="M4 5h16v11H4zM2 20h20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m10 8 5 2.5-5 2.5Z" fill="currentColor"/>') +
      howCard("Hear each scene", "Narration reads each scene. Pause it, replay it, or read captions.",
        '<path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>') +
      howCard("Check understanding", "Each lesson ends with three questions and a progress update.",
        '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="m8 12.5 2.7 2.7L16.5 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>') +
      "</div></section></div>";
    var calBox = document.getElementById("dash-calendar");
    if (calBox) calBox.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-cal]"); if (!btn) return;
      var v = parseInt(btn.getAttribute("data-cal"), 10);
      calOffset = v === 0 ? 0 : calOffset + v;
      calBox.innerHTML = calendarHTML();
    });
    var weekBox = document.getElementById("dash-week");
    if (weekBox) weekBox.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-week-tab]"); if (!btn) return;
      weekTab = btn.getAttribute("data-week-tab");
      weekBox.innerHTML = thisWeekHTML();
    });
    var nameInput = document.getElementById("learner-name");
    if (nameInput) {
      nameInput.addEventListener("change", function () {
        state.name = nameInput.value.trim().slice(0, 24); save();
        toast(state.name ? "Nice to meet you, " + state.name : "Name cleared");
      });
      nameInput.addEventListener("keydown", function (e) { if (e.key === "Enter") nameInput.blur(); });
    }
    app.querySelectorAll("[data-scroll-to]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = document.getElementById(btn.getAttribute("data-scroll-to"));
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    var homeQ = document.getElementById("home-q");
    homeQ.addEventListener("keydown", function (e) {
      if (e.key === "Enter") location.hash = "#/lessons?q=" + encodeURIComponent(homeQ.value.trim());
    });
    app.querySelectorAll("[data-track-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        var t = TRACK_BY_ID[tab.getAttribute("data-track-tab")];
        app.querySelectorAll("[data-track-tab]").forEach(function (x) {
          x.classList.toggle("on", x === tab);
          x.setAttribute("aria-selected", x === tab);
        });
        document.getElementById("mod-track-name").textContent = t.name;
        var grid = document.getElementById("module-grid");
        grid.innerHTML = t.modules.map(function (m, i) { return moduleCard(t, m, i); }).join("");
        if (window.__layersCrossfade) window.__layersCrossfade(grid);
        else { grid.classList.remove("crossfade"); void grid.offsetWidth; grid.classList.add("crossfade"); }
        bindViewAll();
      });
    });
    bindViewAll(app);
  }
  function howCard(title, text, icon, tile) {
    return '<div class="card how-card"><div class="how-icon mod-tile mod-tile-' + (tile || 0) + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + icon +
      "</svg></div><h3>" + title + "</h3><p>" + text + "</p></div>";
  }
  function viewTracks() {
    app.innerHTML = '<div class="wrap"><div class="page-head">' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/">Home</a> <span aria-hidden="true">\u203a</span> <span aria-current="page">Tracks</span></nav>' +
      "<h1>Learning tracks</h1><p>" + TRACKS.length + " tracks, " + LESSONS.length +
      " lessons. Work through a track in order, or open one module.</p></div>" +
      continueCard() + milestoneBanner() +
      '<div class="filter-bar"><div class="catalog-search"><div class="search-box search-pill">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.8-3.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<input id="cat-q" type="search" placeholder="Search lessons" aria-label="Search lessons"><kbd>/</kbd></div></div>' +
      topicChips("", true) +
      '<p class="muted small showing-line">Showing ' + LESSONS.length + " of " + LESSONS.length + " lessons below</p></div>" +
      '<section class="block" id="tracks-section"><div class="bento">' +
      TRACKS.map(function (t) { return trackCard(t, false); }).join("") + "</div></section>" +
      TRACKS.map(trackSection).join("") + "</div>";
    var catQ = document.getElementById("cat-q");
    catQ.addEventListener("keydown", function (e) {
      if (e.key === "Enter") location.hash = "#/lessons?q=" + encodeURIComponent(catQ.value.trim());
    });
    bindViewAll(app);
  }
  function viewTrack(id) {
    var track = TRACK_BY_ID[id];
    if (!track) return viewNotFound();
    var p = trackProgress(track);
    app.innerHTML = '<div class="wrap"><div class="page-head">' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/">Home</a> <span aria-hidden="true">\u203a</span> <a href="#/tracks">Tracks</a> <span aria-hidden="true">\u203a</span> <span aria-current="page">' + esc(track.name) + "</span></nav>" +
      '<div class="track-top" style="margin-top:14px"><span class="track-tile tile-' + esc(track.tile || "lavender") + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true">' + (TRACK_ICONS[track.icon] || TRACK_ICONS.spark) + "</svg></span>" +
      (track.badge ? '<span class="new-badge">' + esc(track.badge) + "</span>" : "") + "</div>" +
      "<h1>" + esc(track.name) + "</h1><p>" + esc(track.description) + "</p>" +
      '<div class="meta-row" style="margin:16px 0 6px"><span class="chip">' + track.modules.length + ' modules</span>' +
      '<span class="chip">' + p.total + ' lessons</span><span class="chip">' + p.done + ' completed</span>' +
      '<span class="chip">' + p.pct + '%</span></div>' +
      '<div class="progress-bar" style="max-width:420px"><i style="width:' + p.pct + '%"></i></div>' +
      (function () {
        var nxt = track.lessons.filter(function (l) { return !isDone(l.id); })[0] || track.lessons[0];
        return '<p class="track-cta"><a class="btn btn-primary" href="#/lesson/' + esc(nxt.id) + '">' +
          (p.done ? "Continue: " : "Start: ") + esc(nxt.title) + '</a> ' +
          '<a class="btn" href="#/lessons?track=' + esc(track.id) + '">All lessons in this track</a></p>';
      })() +
      '<nav class="other-tracks" aria-label="Other tracks"><span>Other tracks:</span>' +
      TRACKS.filter(function (t) { return t.id !== track.id; }).map(function (t) {
        return '<a href="#/track/' + esc(t.id) + '">' + esc(SHORT_TRACK[t.name] || t.name) + "</a>";
      }).join("") + "</nav></div>" +
      '<section class="block"><div class="module-grid">' +
      track.modules.map(function (mod, i) { return moduleCard(track, mod, i); }).join("") +
      "</div></section></div>";
    app.querySelectorAll("[data-view-all]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var card = btn.closest(".module-card");
        var open = card.classList.toggle("expanded");
        btn.setAttribute("aria-expanded", open);
        btn.textContent = open ? "Show less" : "View all " + card.querySelectorAll(".mod-row").length + " lessons";
      });
    });
  }
  function viewLessons(params) {
    var q = params.get("q") || "", trackId = params.get("track") || "", level = params.get("level") || "",
        sort = params.get("sort") || "curriculum";
    function chip(group, value, label, selected) {
      return '<button type="button" class="filter-chip' + (selected ? " on" : "") + '" data-filter-' + group +
        '="' + esc(value) + '" aria-pressed="' + !!selected + '">' + esc(label) + "</button>";
    }
    app.innerHTML = '<div class="wrap"><div class="page-head">' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/">Home</a> <span aria-hidden="true">\u203a</span> <span aria-current="page">Lessons</span></nav>' +
      "<h1>All lessons</h1><p>Search " + LESSONS.length + " visual lessons across " + TRACKS.length + " tracks.</p></div>" +
      continueCard() + milestoneBanner() +
      '<div class="filter-bar"><div class="catalog-search"><div class="search-box combobox search-pill">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.8-3.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<input id="f-q" type="search" role="combobox" aria-expanded="false" aria-controls="f-listbox" aria-autocomplete="list" ' +
      'placeholder="Search lessons" value="' + esc(q) + '" aria-label="Search lessons">' +
      '<kbd>/</kbd><ul class="listbox" id="f-listbox" role="listbox" aria-label="Matching lessons" hidden></ul></div>' +
      '<select id="f-sort" aria-label="Sort lessons">' +
      [["curriculum", "Curriculum order"], ["az", "A\u2013Z"], ["shortest", "Shortest first"]].map(function (o) {
        return '<option value="' + o[0] + '"' + (o[0] === sort ? " selected" : "") + ">" + o[1] + "</option>";
      }).join("") + "</select></div>" +
      topicChips(trackId, false) +
      '<div class="chip-row" role="group" aria-label="Filter by level">' +
      chip("level", "", "All levels", !level) +
      ["Beginner", "Intermediate", "Advanced"].map(function (lv) { return chip("level", lv, lv, lv === level); }).join("") +
      "</div>" +
      '<p class="muted small showing-line" id="f-count" role="status"></p></div><div id="f-results"></div></div>';
    var activeTrack = trackId, activeLevel = level, highlight = -1, suggestions = [];
    function matches() {
      var query = document.getElementById("f-q").value.trim().toLowerCase();
      var so = document.getElementById("f-sort").value;
      var list = LESSONS.filter(function (l) {
        return (!activeTrack || l.trackId === activeTrack) && (!activeLevel || l.level === activeLevel) &&
          (!query || (l.title + " " + l.blurb + " " + l.trackName + " " + l.moduleTitle).toLowerCase().indexOf(query) >= 0);
      });
      if (so === "az") list.sort(function (a, b) { return a.title.localeCompare(b.title); });
      else if (so === "shortest") list.sort(function (a, b) { return a.minutes - b.minutes || a.order - b.order; });
      else list.sort(function (a, b) { return a.order - b.order; });
      return { list: list, query: query, so: so };
    }
    function renderListbox() {
      var input = document.getElementById("f-q"), box = document.getElementById("f-listbox");
      suggestions = input.value.trim() ? matches().list.slice(0, 8) : [];
      highlight = suggestions.length ? 0 : -1;
      box.innerHTML = suggestions.map(function (l, i) {
        return '<li role="option" id="f-opt-' + i + '" data-lesson="' + esc(l.id) + '" aria-selected="' + (i === highlight) +
          '" class="' + (i === highlight ? "on" : "") + '"><span>' + esc(l.title) + " " + newBadge(l) +
          '</span><small>' + esc(l.trackName) + " \u00b7 " + esc(l.moduleTitle) + "</small></li>";
      }).join("");
      box.hidden = !suggestions.length;
      input.setAttribute("aria-expanded", !!suggestions.length);
      if (highlight >= 0) input.setAttribute("aria-activedescendant", "f-opt-" + highlight);
      else input.removeAttribute("aria-activedescendant");
      box.querySelectorAll("[data-lesson]").forEach(function (li) {
        li.addEventListener("mousedown", function (e) {
          e.preventDefault(); location.hash = "#/lesson/" + li.getAttribute("data-lesson");
        });
      });
    }
    function apply() {
      var r = matches(), list = r.list;
      document.getElementById("f-count").textContent =
        "Showing " + list.length + " of " + LESSONS.length + " lessons below";
      var grouped = !r.query && !activeLevel;
      document.getElementById("f-results").innerHTML = list.length
        ? (grouped
          ? TRACKS.filter(function (t) { return !activeTrack || t.id === activeTrack; }).map(trackSection).join("")
          : '<div class="grid grid-3">' + list.map(lessonCard).join("") + "</div>")
        : '<div class="empty"><h3>No lessons match</h3><p>Change the search text or clear a filter.</p>' +
          '<button class="btn btn-sm" id="f-clear" type="button">Clear search and filters</button></div>';
      bindViewAll(document.getElementById("f-results"));
      if (window.__layersEnhance) window.__layersEnhance(document.getElementById("f-results"));
      var clear = document.getElementById("f-clear");
      if (clear) clear.addEventListener("click", function () {
        document.getElementById("f-q").value = ""; activeTrack = ""; activeLevel = "";
        syncChips(); apply(); renderListbox();
      });
      var qs = new URLSearchParams();
      if (r.query) qs.set("q", r.query); if (activeTrack) qs.set("track", activeTrack);
      if (activeLevel) qs.set("level", activeLevel); if (r.so !== "curriculum") qs.set("sort", r.so);
      history.replaceState(null, "", "#/lessons" + (qs.toString() ? "?" + qs.toString() : ""));
    }
    function syncChips() {
      app.querySelectorAll("[data-filter-track]").forEach(function (c) {
        var on = c.getAttribute("data-filter-track") === activeTrack;
        c.classList.toggle("on", on); c.setAttribute("aria-pressed", on);
      });
      app.querySelectorAll("[data-filter-level]").forEach(function (c) {
        var on = c.getAttribute("data-filter-level") === activeLevel;
        c.classList.toggle("on", on); c.setAttribute("aria-pressed", on);
      });
    }
    app.querySelectorAll("[data-filter-track]").forEach(function (c) {
      c.addEventListener("click", function () { activeTrack = c.getAttribute("data-filter-track"); syncChips(); apply(); });
    });
    app.querySelectorAll("[data-filter-level]").forEach(function (c) {
      c.addEventListener("click", function () { activeLevel = c.getAttribute("data-filter-level"); syncChips(); apply(); });
    });
    var input = document.getElementById("f-q");
    input.addEventListener("input", function () { apply(); renderListbox(); });
    input.addEventListener("focus", renderListbox);
    input.addEventListener("blur", function () {
      setTimeout(function () {
        var box = document.getElementById("f-listbox");
        if (box) { box.hidden = true; input.setAttribute("aria-expanded", "false"); }
      }, 120);
    });
    input.addEventListener("keydown", function (e) {
      var box = document.getElementById("f-listbox");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (!suggestions.length) return;
        e.preventDefault();
        highlight = (highlight + (e.key === "ArrowDown" ? 1 : -1) + suggestions.length) % suggestions.length;
        box.querySelectorAll("li").forEach(function (li, i) {
          li.classList.toggle("on", i === highlight);
          li.setAttribute("aria-selected", i === highlight);
        });
        input.setAttribute("aria-activedescendant", "f-opt-" + highlight);
      } else if (e.key === "Enter" && highlight >= 0 && suggestions[highlight] && !box.hidden) {
        e.preventDefault(); location.hash = "#/lesson/" + suggestions[highlight].id;
      } else if (e.key === "Escape") {
        box.hidden = true; input.setAttribute("aria-expanded", "false");
      }
    });
    document.getElementById("f-sort").addEventListener("change", apply);
    apply();
    if (window.__layersFocusSearch) {
      window.__layersFocusSearch = false;
      input.focus(); input.select();
    }
  }

  /* ---------- lesson player ---------- */
  var player = null;
  function stopPlayer() {
    if (!player) return;
    player.packetGen = (player.packetGen || 0) + 1; /* invalidate loop frames */
    clearTimeout(player.timer); clearTimeout(player.labelTimer);
    if (player.captionTimer) clearInterval(player.captionTimer);
    clearTimeout(player.drawTimer);
    cancelAnimationFrame(player.raf); cancelAnimationFrame(player.metricRaf);
    if (player.elapsedTimer) clearInterval(player.elapsedTimer);
    if (player.phaseTimerCleanup) player.phaseTimerCleanup();
    if (player.stageObserver) player.stageObserver.disconnect();
    if (window.__layersStopDiagram) window.__layersStopDiagram();
    if (window.speechSynthesis) speechSynthesis.cancel();
    player = null;
  }
  function outlineHTML(current) {
    var done = state.completed.filter(function (id) { return BY_ID[id]; }).length;
    var pct = LESSONS.length ? Math.round(done / LESSONS.length * 100) : 0;
    return '<div class="outline-head"><b>Course outline</b><span class="muted small">' + done + "/" +
      LESSONS.length + " lessons complete</span></div>" +
      '<div class="progress-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="outline-search"><input id="outline-q" type="search" placeholder="Search concepts" aria-label="Search concepts in outline"><kbd>/</kbd></div>' +
      '<p class="outline-search-status muted small" id="outline-search-status" role="status" hidden></p>' +
      TRACKS.slice().sort(function (a, b) { return (b.id === current.trackId) - (a.id === current.trackId); }).map(function (t) {
        var trackLessons = t.modules.reduce(function (n, m) { return n + m.lessons.length; }, 0);
        var trackDone = t.lessons.filter(function (l) { return isDone(l.id); }).length;
        return '<details class="outline-track' + (t.id === current.trackId ? " current-track" : "") + '"' +
          (t.id === current.trackId ? " open" : "") + '><summary class="outline-track-summary">' +
          '<span class="outline-track-head"><span class="outline-track-eyebrow">' +
          (t.id === current.trackId ? "Current track" : "Track") + '</span><span class="outline-track-count">' +
          trackDone + "/" + trackLessons + " done</span></span>" +
          '<span class="outline-track-name"><span class="track-tile sm tile-' +
          esc(t.tile || "lavender") + '"><svg viewBox="0 0 24 24" aria-hidden="true">' +
          (TRACK_ICONS[t.icon] || TRACK_ICONS.spark) + "</svg></span><span>" + esc(t.name) + "</span>" +
          '<span class="outline-chevron" aria-hidden="true">' + ICON.chevron + '</span></span></summary>' +
          t.modules.map(function (mod, mi) {
            var isCurrentModule = current.trackId === t.id && current.moduleTitle === mod.title;
            var modDone = mod.lessons.filter(function (l) { return isDone(l.id); }).length;
            return '<details class="outline-module"' + (isCurrentModule ? " open" : "") + "><summary>" +
              '<span class="outline-mod-tile mod-tile-' + (mi % 6) + '">' + String(mi + 1).padStart(2, "0") + "</span>" +
              '<span class="outline-mod-main"><span class="outline-mod-title">' + esc(mod.title) + "</span>" +
              '</span><span class="outline-mod-count">' + modDone + "/" + mod.lessons.length + '</span>' +
              '<span class="outline-chevron" aria-hidden="true">' + ICON.chevron + '</span></summary>' +
              mod.lessons.map(function (l) {
                var full = BY_ID[l.id];
                return '<a class="outline-lesson' + (l.id === current.id ? " current" : "") +
                  '" data-outline-title="' + esc((full.title + " " + full.moduleTitle + " " + full.trackName).toLowerCase()) + '" href="#/lesson/' + esc(l.id) + '"' +
                  (l.id === current.id ? ' aria-current="page"' : "") + ">" +
                  '<span class="check-badge sm' + (isDone(l.id) ? " done" : "") + '" aria-hidden="true">' + ICON.check + "</span>" +
                  '<span class="outline-lesson-main"><span class="outline-lesson-title" title="' + esc(full.title) + '">' +
                  esc(full.title) + '</span></span><span class="outline-mins">' + full.minutes + "m</span></a>";
              }).join("") + "</details>";
          }).join("") + "</details>";
      }).join("");
  }
  /* Distinct original stroke glyph per scene kind (1.8px, round caps).
     No repeated loop glyph, no generic labels. */
  var SCENE_GLYPHS = {
    "SETUP": '<path d="M6 21V4" /><path d="M6 5h11l-2.5 3.5L17 12H6" />',
    "ANALOGY": '<path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 1 3.5 10.9c-.7.5-1 1.2-1 2.1h-5c0-.9-.3-1.6-1-2.1A6 6 0 0 1 12 3Z" />',
    "FLOW": '<circle cx="5" cy="19" r="2.4" /><circle cx="19" cy="5" r="2.4" /><path d="M5 16.6V9a4 4 0 0 1 4-4h7.6" /><path d="m14 2.5 2.6 2.5L14 7.5" />',
    "EXAMPLE": '<path d="M9 4 7 20M17 4l-2 16M4.5 9h16M3.5 15h16" />',
    "FAILURE MODES": '<path d="M12 4 2.8 20h18.4Z" /><path d="M12 10v4.5" /><circle cx="12" cy="17.2" r=".4" fill="currentColor" />',
    "GUARDRAILS": '<path d="M12 3l7 2.8V11c0 4.8-3 8.6-7 10-4-1.4-7-5.2-7-10V5.8Z" /><path d="m9 11.8 2.2 2.2 4-4.2" />',
    "PRODUCTION": '<path d="M12 15.5c-3.5-.8-5.5-3-6-6.5C8 6 10 4 12 3c2 1 4 3 6 5.5-.5 3.5-2.5 5.7-6 7Z" /><circle cx="12" cy="9" r="1.8" /><path d="M6.5 13 4 18l4-1M17.5 13 20 18l-4-1" />',
    "RECAP": '<path d="M8 21h8M12 17v4" /><path d="M7 4h10v5a5 5 0 0 1-10 0Z" /><path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 4.4M17 6h2.5a2.5 2.5 0 0 1-2.6 4.4" />',
    "CONCEPT": '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6Z" /><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z" />',
    "PROBLEM": '<circle cx="12" cy="12" r="9" /><path d="M9.5 9.3A2.7 2.7 0 1 1 12 12.6V14" /><circle cx="12" cy="17" r=".4" fill="currentColor" />',
    "SOLUTION": '<circle cx="12" cy="12" r="9" /><path d="m8 12.4 2.7 2.7L16.2 9.4" />',
    "TRADE-OFF": '<path d="M12 4v13M8 21h8" /><path d="M5 7h14" /><path d="M5 7 2.8 12a3.4 3.4 0 0 0 4.4 0Z" /><path d="M19 7l-2.2 5a3.4 3.4 0 0 0 4.4 0Z" />'
  };
  /* Distinct glyph per scene NAME first, then kind. The stepper builder
     de-duplicates within a lesson: if two scenes want the same semantic
     glyph (three tool scenes all wanted a bolt), later scenes take the
     next unused glyph from the pool, so no icon repeats in one stepper. */
  var GLYPH = {
    message: '<path d="M4 5h16v11H9l-5 4Z" /><path d="M8 9h8M8 12.5h5" />',
    spark: SCENE_GLYPHS.CONCEPT,
    bulb: SCENE_GLYPHS.ANALOGY,
    bolt: '<path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5Z" />',
    eye: '<path d="M2.5 12Q12 4.5 21.5 12Q12 19.5 2.5 12Z" /><circle cx="12" cy="12" r="3" />',
    check: SCENE_GLYPHS.SOLUTION,
    alert: SCENE_GLYPHS["FAILURE MODES"],
    shield: SCENE_GLYPHS.GUARDRAILS,
    trophy: SCENE_GLYPHS.RECAP,
    flag: SCENE_GLYPHS.SETUP,
    route: SCENE_GLYPHS.FLOW,
    hash: SCENE_GLYPHS.EXAMPLE,
    scale: SCENE_GLYPHS["TRADE-OFF"],
    plug: '<path d="M9 3v5M15 3v5M6.5 8h11v2.5a5.5 5.5 0 0 1-11 0Z" /><path d="M12 16v5" />',
    wrench: '<path d="M14.5 6.5a4.5 4.5 0 0 1 5.6-4.4l-3 3 1.4 2.8 3.1-.7a4.5 4.5 0 0 1-5.9 4.2L7 20a2.1 2.1 0 0 1-3-3l8.6-8.6a4.5 4.5 0 0 1 1.9-1.9Z" />',
    cloud: '<path d="M7 18a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 11a4 4 0 0 1-1 7Z" /><path d="M12 12v5M9.8 14.8 12 12.6l2.2 2.2" />',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2.2" /><circle cx="9" cy="17" r="2.2" />',
    list: '<path d="M9 6h11M9 12h11M9 18h11" /><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2" />',
    search: '<circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" />',
    layers: '<path d="m12 3 9 5-9 5-9-5Z" /><path d="m3 13 9 5 9-5" />',
    chart: '<path d="M4 4v16h16" /><path d="m7 15 4-5 3 3 5-7" />',
    target: '<circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1.2" fill="currentColor" />',
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 3v4h-4" />',
    database: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" /><path d="M4.5 5.5v13c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8v-13" /><path d="M4.5 12c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8" />',
    key: '<circle cx="8" cy="15" r="4.5" /><path d="m11.2 11.8 8.3-8.3M16 7l3 3M13.5 9.5l2.5 2.5" />',
    clock: '<circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" />',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /><circle cx="12" cy="15.5" r="1.2" fill="currentColor" />',
    gauge: '<path d="M4 15a8 8 0 1 1 16 0" /><path d="m12 15 4.5-5.5" /><path d="M3 19h18" />',
    book: '<path d="M5 4h13a1 1 0 0 1 1 1v15H6a1 1 0 0 1-1-1Z" /><path d="M5 19a1 1 0 0 1 1-1h13" />',
    rocket: SCENE_GLYPHS.PRODUCTION,
    question: SCENE_GLYPHS.PROBLEM
  };
  var NAME_GLYPHS = [
    [/text only|models cannot|no tools|limits?/, "flag"],
    [/weather|forecast/, "cloud"],
    [/choosing|choose|picking|select|options/, "sliders"],
    [/tool schema|schema|arguments|parameters/, "list"],
    [/tool calling|call tools|calling|invoke/, "plug"],
    [/bad calls|wrong|fail|runaway|break|stale|poison|attack|inject|risk|spike|storm|viral|hot/, "alert"],
    [/validate|guard|permission|defen|cap |limit|rollback|idempot|filter/, "shield"],
    [/recap|takeaway/, "trophy"],
    [/chatbot|message|question|ask/, "message"],
    [/assistant|agent|model|spark/, "spark"],
    [/think|plan|reason|scratch|decid/, "bulb"],
    [/act|run|deploy|ship|send|write|upload|transcode/, "bolt"],
    [/observe|watch|see|signal|trace|metric|log|detect/, "eye"],
    [/finish|done|stop|answer|result|redirect|playback|serve/, "check"],
    [/search|retriev|rank|find|lookup/, "search"],
    [/cache|copy|hit|expiry|fresh/, "refresh"],
    [/queue|wait|produce|consume|delivery|duplicate|fan|merge|handoff|route|connection|offline|presence/, "route"],
    [/scale|number|maths|cost|latency|throughput|precision|storage|users/, "hash"],
    [/memory|context|desk|bag|chunk|token|split|count|embed|vector|geometry|map|similar/, "layers"],
    [/train|fine|habit|eval|grade|golden|regression|test|canary|shadow|compare/, "chart"],
    [/attention|weight|head|layer|query/, "target"],
    [/temperature|random|sample|guess|predict|loop|repeat/, "refresh"],
    [/require|setup|start|first|goal|problem|why|everything|big|one|fast|three|custom|blank|success|direct|release|fix/, "flag"]
  ];
  var KIND_GLYPH_KEY = { "SETUP": "flag", "ANALOGY": "bulb", "FLOW": "route",
    "EXAMPLE": "hash", "FAILURE MODES": "alert", "GUARDRAILS": "shield",
    "PRODUCTION": "rocket", "RECAP": "trophy", "CONCEPT": "spark",
    "PROBLEM": "question", "SOLUTION": "check", "TRADE-OFF": "scale" };
  var GLYPH_POOL = ["flag", "bulb", "route", "hash", "eye", "layers", "search",
    "chart", "scale", "clock", "database", "key", "list", "sliders", "cloud",
    "wrench", "message", "spark", "bolt", "shield", "trophy", "check",
    "alert", "plug", "book", "target", "refresh", "lock", "gauge", "rocket"];
  function sceneGlyphKey(kind, st) {
    var label = ((st && ((st.name || "") + " " + (st.title || ""))) || "").toLowerCase();
    for (var i = 0; i < NAME_GLYPHS.length; i++) {
      if (NAME_GLYPHS[i][0].test(label)) return NAME_GLYPHS[i][1];
    }
    return KIND_GLYPH_KEY[kind] || "spark";
  }
  function glyphSVG(key) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (GLYPH[key] || GLYPH.spark) + "</svg>";
  }
  function sceneGlyph(kind, st) { return glyphSVG(sceneGlyphKey(kind, st)); }
  /* One distinct glyph per scene in this lesson, in scene order. */
  function sceneGlyphs(steps) {
    var used = {};
    return steps.map(function (st) {
      var key = sceneGlyphKey(st.kind, st);
      if (used[key]) {
        for (var i = 0; i < GLYPH_POOL.length; i++) {
          if (!used[GLYPH_POOL[i]]) { key = GLYPH_POOL[i]; break; }
        }
      }
      used[key] = 1;
      return glyphSVG(key);
    });
  }
  /* Short scene name from the scene title: max 2 words / ~12 chars, never a
     repeated generic kind. Arrow titles name the destination node. */
  function sceneShortName(st, seen) {
    var title = String(st.title || "").trim();
    if (title.indexOf("\u2192") >= 0) title = title.split("\u2192").pop().trim();
    title = title.replace(/^(the|a|an)\s+/i, "").replace(/[:.,!?]+$/, "");
    var words = title.split(/\s+/).map(function (w) { return w.replace(/[,;:]+$/, ""); }).filter(Boolean);
    var STOP = { and: 1, or: 1, of: 1, the: 1, a: 1, an: 1, to: 1, for: 1, in: 1, on: 1, with: 1 };
    while (words.length > 1 && STOP[words[words.length - 1].toLowerCase()]) words.pop();
    var FIXED = { "why this matters": "Why this", "failure modes to design for": "Failure",
      "checks and guardrails": "Guards", "in production": "Production",
      "recap and check": "Recap" };
    var fixed = FIXED[title.toLowerCase()];
    if (fixed) { if (seen) seen[fixed.toLowerCase()] = 1; return fixed; }
    var name = words[0] || "Scene";
    if (words[1] && !STOP[words[1].toLowerCase()] && (name + " " + words[1]).length <= 14) name += " " + words[1];
    if (name.length > 13) name = name.slice(0, 12).replace(/\s+\S*$/, "") || name.slice(0, 12);
    if (seen) {
      var base = name, n = 2;
      while (seen[name.toLowerCase()]) { name = base + " " + n; n++; }
      seen[name.toLowerCase()] = 1;
    }
    return name;
  }
  function viewLesson(id, sceneParam) {
    var lesson = BY_ID[id];
    if (!lesson) return viewNotFound();
    state.lastLesson = lesson.id; save();
    var steps = lessonSteps(lesson), quiz = lessonQuiz(lesson);
    var prev = LESSONS[lesson.order - 1], next = LESSONS[lesson.order + 1];
    var canSpeak = "speechSynthesis" in window;
    var initialStep = Math.max(0, Math.min(steps.length - 1,
      (parseInt(sceneParam, 10) || 1) - 1));
    player = { lesson: lesson, steps: steps, step: initialStep, playing: false, speed: 1,
      timer: null, raf: null, metricRaf: null, labelTimer: null, drawTimer: null,
      captionTimer: null, packetGen: 0, prevMetrics: null, speaking: false,
      narrateAll: false, guided: state.guided !== false, pausedCaption: false,
      camera: { x: 0, y: 0, k: 1 } };

    var seen = seenScenes(lesson.id);
    app.innerHTML = '<div class="wrap wrap-wide"><div class="lesson-head">' +
      '<div class="lesson-head-top"><div class="lesson-crumb-row"><span class="module-chip">MODULE</span>' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/">Home</a> <span aria-hidden="true">\u203a</span> <a href="#/tracks">Tracks</a> <span aria-hidden="true">\u203a</span> <a href="#/track/' +
      esc(lesson.trackId) + '">' + esc(lesson.trackName) + '</a> <span aria-hidden="true">\u203a</span> <a href="#/track/' +
      esc(lesson.trackId) + '">' + esc(lesson.moduleTitle) + '</a> <span aria-hidden="true">\u203a</span> <span aria-current="page">' + esc(lesson.title) + "</span></nav>" +
      '<a class="back-to-track" href="#/track/' + esc(lesson.trackId) + '">\u2190 Back to ' + esc(lesson.trackName) + "</a></div>" +
      '<div class="lesson-head-pills">' + chips(lesson) +
      '<span class="chip" id="lesson-progress-chip">Seen ' + seen.length + "/" + steps.length + '</span></div></div>' +
      '<div class="lesson-head-main">' +
      "<h1>" + esc(lesson.title) + '</h1><p class="lesson-blurb" title="' + esc(lesson.blurb) + '">' +
      esc(lesson.blurb) + (lesson.prevInModule && BY_ID[lesson.prevInModule]
        ? ' \u00b7 Before this: <a href="#/lesson/' + esc(lesson.prevInModule) + '">' + esc(BY_ID[lesson.prevInModule].title) + "</a>"
        : "") + "</p></div></div>" +

      '<div class="player-shell">' +
      '<aside class="outline card" aria-label="Course outline">' + outlineHTML(lesson) + "</aside>" +

      '<div class="player-center"><div class="stage card" id="stage-card">' +
      '<div class="stage-head"><div class="stage-head-main">' +
      '<span class="scene-eyebrow" id="scene-eyebrow">SETUP</span>' +
      '<span class="scene-of" id="scene-of"></span>' +
      '<h2 class="scene-title" id="scene-title"></h2></div>' +
      '<div class="metric-cards" id="metric-cards" aria-hidden="true"></div></div>' +
      '<p class="sr-only" id="scene-announcer" aria-live="polite"></p>' +
      '<div class="stage-canvas"><div class="stage-viewport" id="stage-viewport" tabindex="0" ' +
      'aria-label="Scene diagram. Drag to pan, Control or Command plus scroll to zoom, double-click to reset.">' +
      '<div id="stage-diagram">' + diagramSVG(lesson, initialStep, steps[initialStep]) + "</div>" +
      '<button type="button" class="camera-reset" id="camera-reset" hidden>Reset view</button></div>' +
      '<div class="caption-bar" id="caption-line"' + (state.captions ? "" : " hidden") +
      ' aria-live="polite"><p id="step-text"></p><span class="paused-pill" id="paused-pill" hidden>Paused</span></div>' +
      '<div class="stage-footer"><span class="legend" aria-label="Diagram colour legend">' +
      '<span class="legend-item"><span class="legend-dot packet"></span><span id="legend-packet">Packet</span></span>' +
      '<span class="legend-item"><span class="legend-dot context"></span><span id="legend-context">Context</span></span>' +
      '<span class="legend-item"><span class="legend-dot answer"></span>Answer</span>' +
      '<span class="legend-item"><span class="legend-line"></span>Flow</span></span>' +
      '<span class="stage-hint">Drag to pan \u00b7 Ctrl+scroll to zoom \u00b7 double-click resets</span></div></div>' +
      '<span class="step-label" id="step-label" hidden></span>' +
      '<div class="segments" id="segments" role="tablist" aria-label="Lesson scenes" style="--seg-n:' +
      steps.length + ";--seg-fill:" + (steps.length > 1 ? initialStep / (steps.length - 1) : 0) + '">' +
      (function () { var seenNames = {}, glyphs = sceneGlyphs(steps); return steps.map(function (st, i) {
        return '<button type="button" class="segment" data-step="' + i + '" role="tab" style="--seg-p:' +
          (steps.length > 1 ? i / (steps.length - 1) : 1) + '" title="' +
          esc(st.title) + '" aria-label="Scene ' + (i + 1) + ": " + esc(st.title) +
          '"><span class="segment-circle">' + glyphs[i] +
          '<span class="segment-check">' + ICON.check + "</span></span>" +
          '<span class="segment-label"><span class="segment-num">' + (i + 1) + '</span>' +
          '<span class="segment-name">' + esc(st.name || sceneShortName(st, seenNames)) + "</span></span></button>";
      }).join(""); })() + "</div>" +
      '<div class="controls transport" role="group" aria-label="Lesson controls">' +
      '<button class="ctrl-btn" id="btn-prev-step" type="button" aria-label="Previous scene">' + ICON.prev + "<span>Previous scene</span></button>" +
      '<span class="scene-count" id="scene-count"></span>' +
      '<button class="ctrl-btn quiz-btn" id="btn-quiz" type="button" aria-expanded="false" aria-controls="quiz-panel">Quiz</button>' +
      '<span class="transport-spacer"></span>' +
      '<button class="ctrl-btn pause-circle" id="btn-play" type="button" aria-label="Play or pause the guided lesson">' +
      ICON.play + "</button>" +
      '<button class="toggle-switch' + (player.guided ? " on" : "") + '" id="btn-guided" type="button" role="switch" aria-checked="' + !!player.guided + '" title="Guided mode: narration auto-advances each scene"><span class="toggle-track" aria-hidden="true"><span class="toggle-knob"></span></span>Guided mode</button>' +
      '<span class="transport-divider" aria-hidden="true"></span>' +
      '<button class="ctrl-btn icon-only" id="btn-mute" type="button" aria-pressed="false" aria-label="Mute narration" title="Mute narration">' + ICON.voice + '</button>' +
      '<button class="ctrl-btn voice-pill" id="btn-voice" type="button" aria-label="Choose narration voice" title="Choose narration voice">' + ICON.mic + '<span id="voice-label">Voice</span></button>' +
      '<button class="toggle-switch' + (state.captions ? " on" : "") + '" id="btn-captions" type="button" role="switch" aria-checked="' + !!state.captions + '" title="Captions (CC) \u2014 independent of narration"><span class="toggle-track" aria-hidden="true"><span class="toggle-knob"></span></span>CC</button>' +
      '<label class="small muted speed-label"><span class="sr-only">Speed</span><select id="speed" aria-label="Playback speed">' +
      '<option value="0.75">0.75\u00d7</option><option value="1" selected>1\u00d7</option><option value="1.5">1.5\u00d7</option><option value="2">2\u00d7</option></select></label>' +
      '<button class="ctrl-btn icon-only" id="btn-restart" type="button" aria-label="Restart lesson" title="Restart lesson">' + ICON.restart + '</button>' +
      '<button class="ctrl-btn icon-only" id="btn-fullscreen" type="button" aria-label="Fullscreen" title="Fullscreen">' + ICON.fullscreen + '</button>' +
      '<span class="transport-spacer"></span>' +
      '<button class="ctrl-btn primary" id="btn-next-step" type="button" aria-label="Next scene"><span>Next</span>' + ICON.next + "</button>" +
      (canSpeak ? "" : '<span class="voice-note">Narration is not available in this browser \u2014 captions have every step.</span>') +
      "</div></div>" +

      '<div class="lesson-actions">' +
      '<button class="btn btn-sm ' + (isDone(lesson.id) ? "" : "btn-primary") + '" id="btn-complete" type="button" aria-pressed="' + isDone(lesson.id) + '">' +
      (isDone(lesson.id) ? "Completed \u2713 \u2014 undo" : "Mark complete") + "</button>" +
      '<button class="btn btn-sm" data-bookmark="' + esc(lesson.id) + '" type="button" aria-pressed="' + isBookmarked(lesson.id) + '">' +
      (isBookmarked(lesson.id) ? "Bookmarked" : "Bookmark") + "</button>" +
      '<button class="text-link" id="btn-video-script" type="button">Download video script (JSON)</button></div>' +

      '<section class="card final-card" id="final-card" hidden aria-label="Lesson takeaways and up next">' +
      '<span class="scene-eyebrow">TAKEAWAYS</span><h3>Takeaways</h3><ul class="takeaway-list">' +
      lessonTakeaways(lesson).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
      (next ? '<div class="up-next"><div><span class="eyebrow">Up next</span><b>' + esc(next.title) +
        "</b><small>" + esc(next.moduleTitle) + " · " + next.minutes + ' min</small></div>' +
        '<a class="btn btn-primary" href="#/lesson/' + esc(next.id) + '">Next lesson</a></div>'
        : '<div class="up-next"><div><span class="eyebrow">Up next</span><b>You reached the end of the course</b></div>' +
        '<a class="btn btn-primary" href="#/lessons">Browse lessons</a></div>') +
      "</section>" +
      '<section class="card panel quiz-panel" id="quiz-panel" aria-label="Lesson quiz" tabindex="-1">' +
      '<div class="quiz-head"><div><span class="eyebrow">Quiz</span><h3>Check your understanding</h3></div>' +
      '<button class="ctrl-btn" id="btn-quiz-back" type="button">\u2190 Back to lesson</button>' +
      '<p class="quiz-score" id="quiz-score" role="status">0 / ' + quiz.length + '</p></div><div id="quiz">' +
      quiz.map(function (q, qi) {
        return '<div class="quiz-q" data-q="' + qi + '"><p class="quiz-question"><span class="quiz-qnum">' +
          (qi + 1) + '</span>' + esc(q.question) + ' <span class="status-tag" hidden></span></p><div class="quiz-opts">' +
          q.options.map(function (opt, oi) {
            return '<button type="button" class="quiz-opt" data-q="' + qi + '" data-opt="' + oi +
              '" aria-pressed="false"><span class="quiz-letter" aria-hidden="true">' +
              "ABCD"[oi] + '</span><span class="quiz-opt-text">' + esc(opt) + "</span></button>";
          }).join("") + '</div><p class="quiz-feedback" hidden></p></div>';
      }).join("") + "</div></section>" +
      '<p class="prev-next-label">Lesson navigation</p>' +
      '<nav class="prev-next" aria-label="Lesson navigation">' +
      (prev ? '<a href="#/lesson/' + esc(prev.id) + '"><span>\u2190 Previous lesson</span><b>' + esc(prev.title) + "</b><small>" + esc(prev.trackName) + " \u00b7 " + esc(prev.moduleTitle) + " \u00b7 " + prev.minutes + " min</small></a>" : "<span></span>") +
      (next ? '<a class="next" href="#/lesson/' + esc(next.id) + '"><span>Next lesson \u2192</span><b>' + esc(next.title) + "</b><small>" + esc(next.trackName) + " \u00b7 " + esc(next.moduleTitle) + " \u00b7 " + next.minutes + " min</small></a>" : "<span></span>") +
      "</nav>" +
      "</div>" +

      '<aside class="rail card"><div class="rail-tabs" role="tablist" aria-label="Lesson panel">' +
      '<button type="button" role="tab" data-rail-tab="explain" aria-selected="true" class="rail-tab on">Explain</button>' +
      '<button type="button" role="tab" data-rail-tab="scenes" aria-selected="false" class="rail-tab">Scenes \u00b7 ' + steps.length + "</button>" +
      '<button type="button" role="tab" data-rail-tab="ask" aria-selected="false" class="rail-tab" aria-label="Explain simply">Simply</button></div>' +
      '<div class="rail-pane" data-rail-pane="explain">' +
      '<div class="tool-head"><span class="scene-eyebrow explain-chip" id="explain-eyebrow">SETUP</span>' +
      '<span class="explain-scene-of" id="explain-scene-of"></span>' +
      '<button type="button" class="copy-btn" id="btn-copy-explain" aria-label="Copy this explanation" title="Copy explanation">' + ICON.copy + '</button></div>' +
      '<h3 class="explain-headline" id="explain-title"></h3>' +
      '<div class="explain-body" id="explain-text"></div>' +
      '<div class="key-idea" id="key-idea"><div class="key-idea-head">' +
      '<span class="key-idea-icon" aria-hidden="true"><svg class="icon-key" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/></svg><svg class="icon-tip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>' +
      '<span id="key-idea-label">KEY IDEA</span></div><p id="key-idea-text"></p></div>' +
      '<h4 class="you-will-head">WHAT CHANGED IN THIS SCENE</h4><ul class="changed-list" id="changed-list"></ul>' +
      '<div id="rail-final" hidden>' +
      (next ? '<div class="rail-upnext"><span class="eyebrow">\u2192 Up next</span><p>Next: <b>' +
        esc(next.title) + "</b> (" + esc(next.moduleTitle) + ", " + next.minutes + ' min).</p></div>'
        : '<div class="rail-upnext"><span class="eyebrow">\u2192 Up next</span><p>You reached the end of the course.</p></div>') +
      '<h4 class="you-will-head">TAKEAWAYS</h4><ul class="rail-takeaways">' +
      lessonTakeaways(lesson).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") +
      '</ul></div><div id="objectives-block"><h4 class="you-will-head">IN THIS LESSON YOU WILL</h4><ol class="you-will">' +
      ((flagship(lesson) && flagship(lesson).objectives) ||
        (customContent(lesson) && customContent(lesson).objectives)
        ? ((flagship(lesson) && flagship(lesson).objectives) ||
           customContent(lesson).objectives).map(function (o) {
            return '<li><button type="button" class="objective-jump" data-jump-step="' + (o[1] - 1) +
              '" title="Jump to scene ' + o[1] + '"><span class="objective-chip" aria-hidden="true">' + o[1] +
              "</span>" + esc(o[0]) + "</button></li>";
          }).join("")
        : steps.slice(1, 6).map(function (st, i) {
            return '<li><button type="button" class="objective-jump" data-jump-step="' + (i + 1) +
              '" title="Jump to scene ' + (i + 2) + '"><span class="objective-chip" aria-hidden="true">' + (i + 2) +
              "</span>" + esc(st.title) + "</button></li>";
          }).join("")) + "</ol></div>" +
      '<div class="explain-nav"><button type="button" class="ctrl-btn ghost" id="btn-explain-prev">' + ICON.prev + " Previous</button>" +
      '<button type="button" class="ctrl-btn primary" id="btn-explain-next">Next scene ' + ICON.next + "</button></div>" +
      '<div class="progress-bar explain-progress"><i id="explain-progress-bar"></i></div>' +
      '<p class="rail-studied" id="explain-seen"></p>' +
      '<p class="kbd-hints"><kbd>Space</kbd> pause/play \u00b7 <kbd>\u2190</kbd> <kbd>\u2192</kbd> scenes</p></div>' +
      '<div class="rail-pane" data-rail-pane="scenes" hidden><ol class="step-list" id="step-list">' +
      steps.map(function (st, i) {
        return '<li class="tool-row" data-row="' + i + '"><button type="button" class="tool-summary" data-step="' + i +
          '" aria-expanded="false"><span class="status-dot" aria-hidden="true">' +
          (seen.indexOf(i) >= 0 ? ICON.check : "") + '</span><b>' + (i + 1) + "</b>" +
          '<span class="tool-title">' + esc(st.title) + '</span><span class="tool-elapsed" aria-hidden="true"></span>' +
          '<span class="tool-chevron" aria-hidden="true">\u25be</span></button>' +
          '<div class="tool-detail"><p>' + esc(st.text) + '</p>' +
          '<button type="button" class="copy-btn" data-copy-step="' + i + '">Copy scene text</button></div></li>';
      }).join("") + "</ol></div>" +
      '<div class="rail-pane simple-pane" data-rail-pane="ask" hidden>' +
      (function () {
        var sm = simpleFor(lesson);
        var gloss = (sm.glossary && sm.glossary.length)
          ? '<h4 class="you-will-head">WORDS IN THIS LESSON</h4><dl class="glossary">' +
            sm.glossary.map(function (g) {
              return "<dt>" + esc(g[0]) + "</dt><dd>" + esc(g[1]) + "</dd>";
            }).join("") + "</dl>"
          : "";
        var checks = quiz.map(function (q) {
          return '<details class="self-check"><summary>' + esc(q.question) + "</summary>" +
            "<p><b>" + esc(q.options[q.answer]) + "</b> \u2014 " + esc(q.why) + "</p></details>";
        }).join("");
        return '<span class="scene-eyebrow">IN SIMPLE WORDS</span>' +
          '<p class="simple-line">' + glossify(sm.simple) + "</p>" +
          '<h4 class="you-will-head">THINK OF IT LIKE THIS</h4><p>' + glossify(sm.analogy) + "</p>" +
          gloss +
          '<h4 class="you-will-head">CHECK YOURSELF</h4>' + checks +
          '<p class="muted small">This summary is stored with the lesson and works offline after the page loads.</p>';
      })() +
      "</div></aside></div>" +

      '<div class="shortcuts-backdrop" id="shortcuts-dialog" hidden><div class="shortcuts-card" role="dialog" aria-modal="true" aria-labelledby="shortcuts-title">' +
      '<div class="shortcuts-head"><h3 id="shortcuts-title">Keyboard shortcuts</h3>' +
      '<button type="button" class="ctrl-btn icon-only" id="btn-shortcuts-close" aria-label="Close shortcuts">\u2715</button></div>' +
      "<dl class=\"shortcuts-list\">" +
      "<div><dt><kbd>Space</kbd></dt><dd>Play / pause guided narration</dd></div>" +
      "<div><dt><kbd>\u2190</kbd> <kbd>\u2192</kbd></dt><dd>Previous / next scene</dd></div>" +
      "<div><dt><kbd>/</kbd> or <kbd>Ctrl K</kbd></dt><dd>Search lessons</dd></div>" +
      "<div><dt><kbd>?</kbd></dt><dd>This shortcuts help</dd></div>" +
      "<div><dt><kbd>Esc</kbd></dt><dd>Close menu or dialog</dd></div>" +
      "<div><dt><kbd>+</kbd> <kbd>\u2212</kbd> <kbd>0</kbd></dt><dd>Zoom / reset diagram (when diagram focused)</dd></div>" +
      "</dl></div></div></div>";

    /* outline stays in track/module order; scroll it (not the page) so the
       current lesson is visible in place */
    requestAnimationFrame(function () {
      var outline = app.querySelector(".outline"), cur = app.querySelector(".outline-lesson.current");
      /* mobile: outline starts collapsed behind one summary row so the
         lesson itself is the page; desktop keeps the full outline */
      if (outline && window.innerWidth <= 760 && !outline.querySelector(".outline-collapse")) {
        var wrap = document.createElement("details");
        wrap.className = "outline-collapse";
        var sum = document.createElement("summary");
        sum.innerHTML = "Course outline<span class=\"outline-collapse-meta\">" +
          esc(lesson.trackName) + " \u00b7 " + esc(lesson.moduleTitle) + "</span>";
        wrap.appendChild(sum);
        while (outline.firstChild) wrap.appendChild(outline.firstChild);
        outline.appendChild(wrap);
      }
      /* current track + module always expanded showing modules/lessons */
      var curTrack = app.querySelector(".outline-track.current-track");
      if (curTrack) curTrack.open = true;
      if (cur) { var cm = cur.closest(".outline-module"); if (cm) cm.open = true; }
      var mod = cur && cur.closest(".outline-module");
      if (outline && mod) outline.scrollTop = Math.max(0, outline.scrollTop + mod.getBoundingClientRect().top - outline.getBoundingClientRect().top - 12);
      else if (outline && cur) outline.scrollTop = Math.max(0, outline.scrollTop + cur.getBoundingClientRect().top - outline.getBoundingClientRect().top - outline.clientHeight / 2);
    });

    /* --- player behaviour --- */
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var PHASES = ["Listening", "Thinking", "Speaking"], phaseIdx = 0, phaseTimer = null;
    function setPhase() { /* caption bar carries text only; no status chip */ }
    function startPhaseCycle() {
      stopPhaseCycle();
      if (reduced) { setPhase("Speaking", false); return; }
      phaseTimer = setInterval(function () {
        phaseIdx = (phaseIdx + 1) % PHASES.length;
        setPhase(PHASES[phaseIdx], false);
      }, 1400);
    }
    function stopPhaseCycle() { if (phaseTimer) { clearInterval(phaseTimer); phaseTimer = null; } }
    player.phaseTimerCleanup = stopPhaseCycle;
    player.elapsedTimer = setInterval(function () {
      if (!player || !player.playing || document.hidden) return;
      var row = app.querySelector("#step-list .tool-row.on .tool-elapsed");
      if (row && player.sceneStartedAt) {
        row.textContent = ((Date.now() - player.sceneStartedAt) / 1000).toFixed(1) + "s";
      }
    }, 500);
    /* Label cross-fades when the packet value changes (before -> after at
       mid-travel, after -> before on loop reset). Reduced motion: instant. */
    function setPacketLabel(packet, transformed, instant) {
      var label = packet.querySelector("[data-packet-label]");
      if (!label) return;
      var text = packet.getAttribute(transformed ? "data-label-after" : "data-label-before");
      if (!text) return; /* never blank the pill */
      /* per-packet timer: a shared timer let one packet cancel the other's
         label restore, leaving a blank pill travelling the connector */
      clearTimeout(packet.__labelTimer);
      if (instant || reduced || label.textContent === text) {
        label.textContent = text;
        label.style.opacity = "1";
        packet.classList.toggle("transformed", !!transformed);
        return;
      }
      /* instant swap: a faded label read as a giant blank pill in screenshots */
      label.textContent = text;
      label.style.opacity = "1";
      packet.classList.toggle("transformed", !!transformed);
    }
    /* Packet system: TWO dot+pills on the connector, half a period apart.
       Each spawns (fade+scale in) at the source roughly every 2.2s,
       traverses in ~4s near-constant with smoothstep ends, morphs its label
       mid-path (orange packet -> violet context), shrinks out at the target
       while the processing bubble pulses, then respawns. Stays horizontal.
       Anime.js drives the phase when loaded; otherwise an identical rAF
       loop runs. The previous loop is always torn down first (no stacking),
       and the loop freezes while the lesson is paused. */
    function animatePacket() {
      player.packetGen = (player.packetGen || 0) + 1;
      var gen = player.packetGen;
      cancelAnimationFrame(player.raf);
      clearTimeout(player.drawTimer);
      if (window.__layersStopDiagram) window.__layersStopDiagram();
      var path = app.querySelector("[data-edge][data-active]");
      var packets = Array.prototype.slice.call(app.querySelectorAll("[data-packet]"));
      if (!path || !packets.length) return;
      var processing = app.querySelector("[data-processing]");
      var len = 0;
      try { len = path.getTotalLength(); } catch (e) { len = 0; }
      var speed = player.speed || 1;
      var traverseMs = 4000 / speed;          /* ~4s traverse at 1x */
      var cycleMs = 4400 / speed;             /* + processing/shrink window */
      var startDelayMs = 600 / speed;         /* packets start at ~+600ms */
      function smoothstep(p) { return p * p * (3 - 2 * p); }
      function placePacket(packet, phase) {
        /* phase 0..1 of the cycle; traverse occupies the first 4000/4400 */
        var tp = Math.min(1, phase * cycleMs / traverseMs);
        var pos = 0.08 + smoothstep(tp) * 0.84;
        var alpha = 1, scale = 1;
        if (tp < 0.16) { var fi = tp / 0.16; alpha = fi; scale = 0.55 + 0.45 * fi; }
        if (tp > 0.92) { var fo2 = (tp - 0.92) / 0.08; alpha = Math.min(alpha, 1 - fo2); scale = Math.min(scale, 1 - 0.3 * fo2); }
        if (phase * cycleMs > traverseMs) { /* inside target: shrink out */
          var fo = (phase * cycleMs - traverseMs) / (cycleMs - traverseMs);
          alpha = 1 - fo; scale = 1 - 0.45 * fo; pos = 0.92;
        }
        if (!len) return;
        /* staggered lanes: the two pills never share a line, so labels
           cannot stack even where smoothstep ends bunch them */
        var lane = packet.getAttribute("data-packet") === "0" ? -24 : 24;
        var pt = path.getPointAtLength(pos * len);
        packet.__pos = pos; packet.__alpha = alpha; packet.__tp = tp;
        packet.__x = pt.x; packet.__y = pt.y + lane;
        packet.setAttribute("transform", "translate(" + pt.x + " " + (pt.y + lane) + ")");
        packet.style.opacity = String(Math.max(0, Math.min(1, alpha)));
        var scaler = packet.querySelector("[data-packet-scale]");
        if (scaler) scaler.setAttribute("transform", "scale(" + scale.toFixed(3) + ")");
        var group = app.querySelector('[data-trail-group="' +
          packet.getAttribute("data-packet") + '"]');
        if (group) {
          group.style.opacity = String(Math.max(0, Math.min(1, alpha)));
          group.querySelectorAll("[data-token]").forEach(function (tok, i) {
            var back = path.getPointAtLength(Math.max(0, pos - 0.035 * (i + 1)) * len);
            tok.setAttribute("cx", back.x); tok.setAttribute("cy", back.y + lane);
          });
        }
        /* label morphs as the packet crosses mid-path */
        if (tp >= (parseFloat(packet.getAttribute("data-morph")) || 0.5) && !packet.__morphed) {
          packet.__morphed = true; setPacketLabel(packet, true);
        } else if (tp < 0.2 && packet.__morphed) {
          /* loop reset happens while the pill fades in at the source:
             set the label instantly so it is never blank on spawn */
          packet.__morphed = false; setPacketLabel(packet, false, true);
        }
        return phase * cycleMs > traverseMs - 350 / speed;
      }
      function placePhase(phase) {
        var inside = false;
        packets.forEach(function (packet, i) {
          if (placePacket(packet, (phase + i * 0.5) % 1)) inside = true;
        });
        /* min separation in PIXELS, not path fraction: half-period pills
           never get within 30% of path length, yet on short segments /
           at the V dip their 116px labels still stack. Fade the younger
           pill whenever the rendered boxes would overlap. */
        if (packets.length === 2 && packets[0].__x != null && packets[1].__x != null) {
          var dx = Math.abs(packets[0].__x - packets[1].__x);
          var dy = Math.abs(packets[0].__y - packets[1].__y);
          if (dx < 124 && dy < 40 && packets[0].__alpha > 0 && packets[1].__alpha > 0) {
            var young = packets[0].__tp < packets[1].__tp ? packets[0] : packets[1];
            var keep = Math.max(0, Math.min((dx - 80) / 44, (dy - 28) / 12));
            young.style.opacity = String(Math.min(1, young.__alpha * keep));
            var yg = app.querySelector('[data-trail-group="' +
              young.getAttribute("data-packet") + '"]');
            if (yg) yg.style.opacity = young.style.opacity;
          }
        }
        if (processing) processing.classList.toggle("active", inside);
        player.packetElapsed = phase * cycleMs;
      }
      /* rest state: one labelled pill always mid-path, never just a dot */
      if (!reduced && len) placePhase(0.22);
      if (reduced || !len) { /* static: one packet mid-path, transformed */
        packets.forEach(function (packet, i) {
          packet.style.opacity = i === 0 ? "1" : "0";
          if (i === 0) {
            var pt = path.getPointAtLength(0.5 * len);
            packet.setAttribute("transform", "translate(" + pt.x + " " + pt.y + ")");
            setPacketLabel(packet, true);
          }
        });
        if (processing) processing.classList.remove("active");
        return;
      }
      if (player.packetFrozen || player.packetOffscreen) { /* hold positions */
        placePhase(((player.packetElapsed || 0) % cycleMs) / cycleMs);
        return;
      }
      var resumeAt = player.packetElapsed || 0;
      player.packetElapsed = 0;
      if (window.__layersDiagram && window.__layersDiagram({
        path: path, speed: speed, reduced: reduced, cycleMs: cycleMs,
        startDelayMs: startDelayMs, resumeAt: resumeAt,
        onPhase: function (phase) {
          if (!player || player.packetGen !== gen) return;
          if (phase == null) { placePhase(0.22); return; }
          placePhase(phase);
        }
      })) return;
      /* Fallback (CDN offline / file://): connector draw-in, then rAF loop.
         Elapsed accumulates capped frame deltas, so hidden tabs pause it. */
      try {
        path.style.strokeDasharray = String(len);
        path.style.strokeDashoffset = String(len);
        path.getBoundingClientRect();
        path.style.transition = "stroke-dashoffset 800ms cubic-bezier(.65,0,.35,1)";
        path.style.strokeDashoffset = "0";
        player.drawTimer = setTimeout(function () {
          path.style.transition = ""; path.style.strokeDasharray = "none";
          path.style.strokeDashoffset = "0";
        }, 850);
      } catch (e) { /* connector simply rests solid */ }
      var elapsed = resumeAt - startDelayMs, last = null;
      function frame(now) {
        if (!player || player.packetGen !== gen || player.packetFrozen ||
            player.packetOffscreen) return;
        if (!document.body.contains(packets[0])) return;
        if (last == null) last = now;
        elapsed += Math.min(80, now - last); last = now;
        if (elapsed < 0) placePhase(0.22);
        else placePhase((elapsed % cycleMs) / cycleMs);
        player.raf = requestAnimationFrame(frame);
      }
      player.raf = requestAnimationFrame(frame);
    }
    function animateMetrics() {
      cancelAnimationFrame(player.metricRaf);
      var els = app.querySelectorAll("#metric-cards [data-metric]");
      var prev = player.prevMetrics || [];
      var next = [];
      var jobs = [];
      els.forEach(function (el, i) {
        var target = parseFloat(el.getAttribute("data-metric")) || 0;
        next[i] = target;
        jobs.push({ el: el, target: target,
          from: prev[i] == null ? 0 : prev[i],
          suffix: el.getAttribute("data-suffix") || "" });
      });
      player.prevMetrics = next;
      function fmt(job, v) {
        var decimal = /¢|\$|TB/.test(job.suffix) ||
          (Math.abs(job.target) < 10 && job.target % 1 !== 0);
        return (decimal ? (Math.round(v * 10) / 10).toString()
          : Math.round(v).toLocaleString("en-US")) + job.suffix;
      }
      if (reduced) {
        jobs.forEach(function (job) { job.el.textContent = fmt(job, job.target); });
        return;
      }
      var start = performance.now(), dur = 800;
      function tick(now) {
        if (!player) return;
        var t = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - t, 3); /* easeOutCubic */
        jobs.forEach(function (job) {
          if (document.body.contains(job.el)) {
            job.el.textContent = fmt(job, job.from + (job.target - job.from) * eased);
          }
        });
        if (t < 1) player.metricRaf = requestAnimationFrame(tick);
      }
      player.metricRaf = requestAnimationFrame(tick);
    }
    /* Caption pill shows ONE sentence at a time, crossfading ~200ms as the
       narration cue advances; a Paused pill replaces it while paused. */
    function showCaptionSentence(idx) {
      var el = document.getElementById("step-text");
      if (!el || !player.captionSentences) return;
      var text = player.captionSentences[Math.min(idx, player.captionSentences.length - 1)] || "";
      if (el.textContent === text) return;
      clearTimeout(player.captionSwapTimer);
      if (reduced || !el.textContent) { el.textContent = text; return; }
      el.classList.add("caption-swap");
      player.captionSwapTimer = setTimeout(function () {
        el.textContent = text;
        requestAnimationFrame(function () { el.classList.remove("caption-swap"); });
      }, 100);
    }
    function startCaptionCues() {
      stopCaptionCues();
      if (reduced) return;
      player.captionTimer = setInterval(function () {
        if (!player || !player.playing || !player.captionSentences) return;
        var total = narrationMs(player.step);
        var frac = Math.min(1, (Date.now() - player.sceneStartedAt) / total);
        var idx = Math.min(player.captionSentences.length - 1,
          Math.floor(frac * player.captionSentences.length));
        if (idx !== player.captionIdx) {
          player.captionIdx = idx; showCaptionSentence(idx);
        }
      }, 200);
    }
    function stopCaptionCues() {
      if (player.captionTimer) { clearInterval(player.captionTimer); player.captionTimer = null; }
    }
    function setPausedCaption(on, label) {
      player.pausedCaption = !!on;
      var bar = document.getElementById("caption-line");
      var pill = document.getElementById("paused-pill");
      if (bar) bar.classList.toggle("is-paused", !!on);
      if (pill) { pill.hidden = !on; pill.textContent = label || "Paused"; }
    }
    function renderStep() {
      var s = steps[player.step];
      markSceneSeen(lesson.id, player.step);
      document.getElementById("stage-diagram").innerHTML = diagramSVG(lesson, s.diagram == null ? player.step : s.diagram, s);
      document.getElementById("step-label").textContent =
        "Scene " + (player.step + 1) + " of " + steps.length + " \u2014 " + s.title;
      player.captionSentences = (function () {
        var raw = s.text.split(/(?<=\.)\s+/).filter(Boolean), out = [], buf = "";
        raw.forEach(function (sent) {
          buf = buf ? buf + " " + sent : sent;
          if (buf.length >= 55) { out.push(buf); buf = ""; }
        });
        if (buf) { if (out.length && buf.length < 40) out[out.length - 1] += " " + buf; else out.push(buf); }
        return out.length ? out : raw;
      })();
      player.captionIdx = 0;
      showCaptionSentence(0);
      document.getElementById("scene-count").textContent = "Scene " + (player.step + 1) + " of " + steps.length + " \u00b7 " + (steps[player.step].name || steps[player.step].title);
      var segBox = document.getElementById("segments");
      if (segBox) segBox.style.setProperty("--seg-fill",
        steps.length > 1 ? player.step / (steps.length - 1) : 0);
      document.getElementById("explain-title").textContent = s.title;
      document.getElementById("scene-eyebrow").textContent = s.kind || "FLOW";
      document.getElementById("explain-eyebrow").textContent = s.kind || "FLOW";
      document.getElementById("scene-of").textContent = "Scene " + (player.step + 1) + " of " + steps.length;
      var eso = document.getElementById("explain-scene-of"); if (eso) eso.textContent = "Scene " + (player.step + 1) + " / " + steps.length;
      document.getElementById("scene-title").textContent = s.title;
      var ann = document.getElementById("scene-announcer");
      if (ann) ann.textContent = "Scene " + (player.step + 1) + " of " + steps.length + ": " + s.title;
      document.getElementById("metric-cards").innerHTML = metricCards(lesson, player.step, s);
      animateMetrics();
      var sentences = s.text.split(/(?<=\.)\s+/);
      var mid = Math.max(1, Math.ceil(sentences.length / 2));
      /* prose: glossary tooltips + bold node names (first use) + code chips
         for identifiers (snake_case, tools/list, Mcp-Session-Id style).
         Only text segments are touched, never tag attributes. */
      var boldUsed = {};
      var richExplain = function (txt) {
        var names = ((flagship(lesson) && flagship(lesson).diagram &&
          flagship(lesson).diagram.nodes) || archetypeOf(lesson).nodes)
          .map(function (n) { return n[0]; })
          .sort(function (a, b) { return b.length - a.length; });
        return glossify(txt).split(/(<[^>]+>)/).map(function (seg) {
          if (seg.charAt(0) === "<") return seg;
          seg = seg.replace(/\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b|\b[a-z]+\/[a-z]+\b|\b[A-Z][a-z]+(?:-[A-Z][a-z]+)+\b/g,
            function (m) { return "<code>" + m + "</code>"; });
          names.forEach(function (name) {
            if (boldUsed[name]) return;
            var i = seg.indexOf(name);
            if (i >= 0) {
              boldUsed[name] = true;
              seg = seg.slice(0, i) + "<b>" + name + "</b>" + seg.slice(i + name.length);
            }
          });
          return seg;
        }).join("");
      };
      document.getElementById("explain-text").innerHTML =
        "<p>" + richExplain(sentences.slice(0, mid).join(" ")) + "</p>" +
        (sentences.length > mid ? "<p>" + richExplain(sentences.slice(mid).join(" ")) + "</p>" : "");
      var isTip = player.step % 2 === 1;
      var keyIdea = document.getElementById("key-idea");
      keyIdea.classList.toggle("tip", isTip);
      document.getElementById("key-idea-label").innerHTML =
        isTip ? "TIP" : "KEY IDEA";
      var fl = flagship(lesson);
      document.getElementById("key-idea-text").textContent = fl
        ? (isTip ? fl.tip : fl.keyIdea)
        : lessonTakeaways(lesson)[Math.min(player.step, 3)];
      var arch = archetypeOf(lesson);
      var flowIdx = Math.max(0, Math.min(s.diagram == null ? player.step : s.diagram, arch.nodes.length - 2));
      var specNodes = flagship(lesson) && flagship(lesson).diagram && flagship(lesson).diagram.nodes;
      var changed = s.spec && specNodes ? [
        specNodes[s.spec.active[0]][0] + " handed off to " + specNodes[s.spec.active[1]][0],
        "Packet: " + s.spec.packet[0] + " \u2192 " + s.spec.packet[1],
        "Scene " + (player.step + 1) + " of " + steps.length + " marked seen"
      ] : [
        arch.nodes[flowIdx][0] + " handed off to " + arch.nodes[flowIdx + 1][0],
        "Packet became: " + ((PACKET_TRANSFORM[lesson.archetype] || ["", ""])[1] || "output"),
        "Scene " + (player.step + 1) + " of " + steps.length + " marked seen"
      ];
      document.getElementById("changed-list").innerHTML = changed.map(function (c) {
        return "<li><span>+</span>" + esc(c) + "</li>";
      }).join("");
      var currentSeg = app.querySelector(".segment.on .segment-circle");
      if (currentSeg) currentSeg.style.setProperty("--arc",
        Math.round((player.step + 1) / steps.length * 100) + "%");
      var seenCount = seenScenes(lesson.id).length;
      document.getElementById("explain-progress-bar").style.width =
        Math.round(seenCount / steps.length * 100) + "%";
      var studiedSecs = Math.round(seenCount * lesson.minutes * 60 / steps.length);
      var fmtClock = function (t) { return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
      document.getElementById("explain-seen").textContent =
        fmtClock(studiedSecs) + " of " + fmtClock(lesson.minutes * 60) +
        " studied \u00b7 " + seenCount + " of " + steps.length + " scenes seen";
      document.getElementById("btn-explain-prev").disabled = player.step === 0;
      document.getElementById("btn-explain-next").disabled = player.step === steps.length - 1;
      var seenNow = seenScenes(lesson.id);
      document.getElementById("lesson-progress-chip").textContent =
        "Seen " + seenNow.length + "/" + steps.length;
      app.querySelectorAll(".segment").forEach(function (d, i) {
        d.className = "segment" + (i === player.step ? " on" : (seenNow.indexOf(i) >= 0 ? " seen" : ""));
        d.setAttribute("aria-selected", i === player.step);
      });
      var arcSeg = app.querySelector(".segment.on .segment-circle");
      if (arcSeg) arcSeg.style.setProperty("--arc",
        Math.round((player.step + 1) / steps.length * 100) + "%");
      app.querySelectorAll("#step-list .tool-row").forEach(function (row, i) {
        var current = i === player.step;
        row.classList.toggle("on", current);
        row.classList.toggle("open", current);
        row.classList.toggle("done", !current && seenNow.indexOf(i) >= 0);
        var summary = row.querySelector(".tool-summary");
        summary.setAttribute("aria-expanded", current);
        if (current) summary.setAttribute("aria-current", "step"); else summary.removeAttribute("aria-current");
        var elapsed = row.querySelector(".tool-elapsed");
        if (elapsed && !current) elapsed.textContent = "";
        var dot = row.querySelector(".status-dot");
        if (dot) dot.innerHTML = seenNow.indexOf(i) >= 0 ? ICON.check : "";
      });
      /* Explain panel swaps instantly; scene title crossfades 300ms and
         the caption pill fades/slides up 250ms (CSS, reduced-motion off) */
      if (!reduced) {
        [["scene-title", "scene-fade"], ["caption-line", "caption-enter"]]
        .forEach(function (pair) {
          var el = document.getElementById(pair[0]);
          if (!el) return;
          el.classList.remove(pair[1]); void el.offsetWidth; el.classList.add(pair[1]);
        });
      }
      /* legend updates per scene with the packet/context types + colours */
      var pairLabels = (s.spec && s.spec.packet) || PACKET_TRANSFORM[lesson.archetype] || ["request", "response"];
      var lp = document.getElementById("legend-packet");
      var lc = document.getElementById("legend-context");
      if (lp) lp.textContent = "Packet · " + pairLabels[0];
      if (lc) lc.textContent = "Context · " + pairLabels[1];
      /* final scene: takeaways + up-next card */
      var finalCard = document.getElementById("final-card");
      if (finalCard) finalCard.hidden = player.step !== steps.length - 1;
      var railFinal = document.getElementById("rail-final");
      if (railFinal) railFinal.hidden = player.step !== steps.length - 1;
      var objBlock = document.getElementById("objectives-block");
      if (objBlock) objBlock.hidden = player.step >= 2; /* objectives: early scenes only */
      player.sceneStartedAt = Date.now();
      var railEl = app.querySelector(".rail");
      if (railEl) railEl.scrollTop = 0;
      setPhase(player.playing ? "Speaking" : "Ready", false);
      document.getElementById("btn-prev-step").disabled = player.step === 0;
      document.getElementById("btn-next-step").disabled = player.step === steps.length - 1;
      animatePacket();
    }
    /* Guided pacing: when narration is not driving (no speech synthesis,
       or voice stopped), auto-advance after roughly the scene's narration
       duration — estimated from its word count at ~165 wpm, divided by the
       speed setting, with a short settle pause. Speech, when on, advances
       on utterance end instead; the two never run at once. */
    function narrationMs(stepIdx) {
      var st = steps[stepIdx] || steps[player.step];
      var words = (st.title + " " + st.text).trim().split(/\s+/).length;
      var ms = (words * 364 + 700) / (player.speed || 1);
      return Math.max(4500 / (player.speed || 1), Math.min(30000 / (player.speed || 1), ms));
    }
    function syncSceneHash(push) {
      var target = "#/lesson/" + lesson.id + "/" + (player.step + 1);
      if (location.hash === target) return;
      try {
        if (push) history.pushState(null, "", target);
        else history.replaceState(null, "", target);
      } catch (e) { /* file:// in some browsers: deep link is best-effort */ }
    }
    function setPlaying(on) {
      var wasPlaying = player.playing;
      player.playing = on;
      player.packetFrozen = !on && wasPlaying;
      if (on) { setPausedCaption(false); startCaptionCues(); animatePacket(); }
      else {
        stopCaptionCues();
        if (wasPlaying) {
          setPausedCaption(true,
            player.step === steps.length - 1 ? "Lesson complete" : "Paused");
          animatePacket(); /* freeze packets in place */
        }
      }
      if (on) { player.sceneStartedAt = Date.now(); setPhase("Listening", false); startPhaseCycle(); }
      else { stopPhaseCycle(); setPhase(player.step === steps.length - 1 ? "Lesson complete" : "Paused", true); }
      var btn = document.getElementById("btn-play");
      btn.innerHTML = on ? ICON.pause : ICON.play; btn.setAttribute("aria-label", on ? "Pause the guided lesson" : "Play the guided lesson"); btn.title = on ? "Pause" : "Play lesson";
      clearTimeout(player.timer); player.timer = null;
      if (on && canSpeak && player.guided && !player.muted) {
        if (speechSynthesis.paused && player.narrateAll) { speechSynthesis.resume(); voiceUI(); }
        else { player.narrateAll = true; speechSynthesis.cancel(); speakStep(player.step); }
      } else if (!on && canSpeak && speechSynthesis.speaking && !speechSynthesis.paused) {
        speechSynthesis.pause(); setTimeout(voiceUI, 60);
      } else if (on) scheduleAdvance();
    }
    function scheduleAdvance() {
      clearTimeout(player.timer);
      if (!player.playing || player.narrateAll) { player.timer = null; return; }
      player.timer = setTimeout(function () {
        if (!player || !player.playing || player.narrateAll) return;
        if (player.step < steps.length - 1) {
          player.step++; renderStep(); syncSceneHash(false); scheduleAdvance();
        }
        else setPlaying(false);
      }, narrationMs(player.step));
    }
    function goStep(i, fromSpeech) {
      clearTimeout(player.timer); player.timer = null;
      player.step = Math.max(0, Math.min(steps.length - 1, i));
      renderStep();
      syncSceneHash(!fromSpeech); /* manual nav pushes; narration replaces */
      if (player.playing) startCaptionCues();
      if (!player.playing || fromSpeech) return;
      if (player.narrateAll && canSpeak) {
        /* manual next/prev during narration: restart voice at the new scene
           instead of letting the old utterance advance past it */
        speechSynthesis.cancel(); speakStep(player.step);
      } else scheduleAdvance();
    }
    document.getElementById("btn-play").addEventListener("click", function () {
      if (!player.playing && player.step === steps.length - 1) {
        player.step = 0; player.packetFrozen = false; renderStep(); syncSceneHash(true);
      }
      setPlaying(!player.playing);
    });
    document.getElementById("btn-prev-step").addEventListener("click", function () { goStep(player.step - 1); });
    document.getElementById("btn-next-step").addEventListener("click", function () { goStep(player.step + 1); });
    document.getElementById("btn-explain-prev").addEventListener("click", function () { goStep(player.step - 1); });
    document.getElementById("btn-explain-next").addEventListener("click", function () { goStep(player.step + 1); });
    var outlineQ = document.getElementById("outline-q");
    if (outlineQ) {
      var savedOpen = null;
      outlineQ.addEventListener("input", function () {
        var q = outlineQ.value.trim().toLowerCase();
        var status = document.getElementById("outline-search-status");
        if (q && !savedOpen) {
          savedOpen = Array.prototype.map.call(
            app.querySelectorAll(".outline-track, .outline-module"),
            function (d) { return d.open; });
        }
        var hits = 0;
        app.querySelectorAll(".outline-lesson").forEach(function (a) {
          var hit = !q || (a.getAttribute("data-outline-title") || "").indexOf(q) >= 0;
          a.style.display = hit ? "" : "none";
          if (q && hit) {
            hits++;
            var d = a.closest(".outline-module"); if (d) d.open = true;
            var tr = a.closest(".outline-track"); if (tr) tr.open = true;
          }
        });
        app.querySelectorAll(".outline-module").forEach(function (d) {
          var any = Array.prototype.some.call(d.querySelectorAll(".outline-lesson"),
            function (a) { return a.style.display !== "none"; });
          d.style.display = (!q || any) ? "" : "none";
        });
        app.querySelectorAll(".outline-track").forEach(function (d) {
          var any = Array.prototype.some.call(d.querySelectorAll(".outline-lesson"),
            function (a) { return a.style.display !== "none"; });
          d.style.display = (!q || any) ? "" : "none";
        });
        if (status) {
          status.hidden = !q;
          status.textContent = q ? (hits ? hits + " lesson" + (hits === 1 ? "" : "s") + " match \u2014 clear search to restore the outline"
                                          : "No lessons match that search") : "";
        }
        if (!q && savedOpen) {
          app.querySelectorAll(".outline-track, .outline-module").forEach(function (d, i) {
            d.open = !!savedOpen[i];
          });
          savedOpen = null;
        }
      });
      outlineQ.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { outlineQ.value = ""; outlineQ.dispatchEvent(new Event("input")); }
        if (e.key === "ArrowDown") {
          var first = app.querySelector('.outline-lesson:not([style*="none"])');
          if (first) { e.preventDefault(); first.focus(); }
        }
      });
    }
    var outlineEl = app.querySelector(".outline");
    if (outlineEl) outlineEl.addEventListener("keydown", function (e) {
      if (["ArrowDown", "ArrowUp", "Home", "End"].indexOf(e.key) < 0) return;
      var items = Array.prototype.filter.call(
        outlineEl.querySelectorAll(".outline-track > summary, .outline-module > summary, .outline-lesson"),
        function (el) { return el.offsetParent !== null; });
      var idx = items.indexOf(document.activeElement);
      if (idx < 0) return;
      e.preventDefault();
      var nextIdx = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 :
        Math.max(0, Math.min(items.length - 1, idx + (e.key === "ArrowDown" ? 1 : -1)));
      items[nextIdx].focus();
    });
    document.getElementById("speed").addEventListener("change", function (e) {
      player.speed = parseFloat(e.target.value) || 1; animatePacket();
      /* narration picks the new rate up from the next scene; timed pacing
         re-estimates immediately. Never schedule alongside speech. */
      if (player.playing && !player.narrateAll) scheduleAdvance();
    });
    app.querySelectorAll("[data-step]").forEach(function (el) {
      el.addEventListener("click", function () {
        goStep(parseInt(el.getAttribute("data-step"), 10));
        voiceUI();
      });
    });
    document.getElementById("btn-restart").addEventListener("click", function () {
      clearTimeout(player.timer); player.timer = null;
      if (canSpeak) speechSynthesis.cancel();
      player.narrateAll = false; player.playing = false;
      goStep(0); setPlaying(true);
    });
    document.getElementById("btn-captions").addEventListener("click", function () {
      state.captions = !state.captions; save();
      document.getElementById("caption-line").hidden = !state.captions;
      this.classList.toggle("on", !!state.captions);
      this.setAttribute("aria-checked", !!state.captions);
    });
    document.getElementById("btn-guided").addEventListener("click", function () {
      player.guided = !player.guided;
      state.guided = player.guided; save();
      this.classList.toggle("on", player.guided);
      this.setAttribute("aria-checked", player.guided);
      if (!player.guided && player.playing) setPlaying(false);
      toast(player.guided ? "Guided mode on — narration auto-advances"
                          : "Guided mode off — move at your own pace");
    });
    document.getElementById("btn-mute").addEventListener("click", function () {
      player.muted = !player.muted;
      this.setAttribute("aria-pressed", player.muted);
      this.classList.toggle("on", player.muted);
      this.setAttribute("aria-label", player.muted ? "Unmute narration" : "Mute narration");
      if (player.muted && canSpeak) { speechSynthesis.cancel(); player.narrateAll = false; if (player.playing) scheduleAdvance(); }
      toast(player.muted ? "Narration muted" : "Narration on");
    });
    document.getElementById("btn-voice").addEventListener("click", function () {
      if (!canSpeak) { toast("Narration is not available in this browser"); return; }
      var voices = speechSynthesis.getVoices().filter(function (v) { return /^en/i.test(v.lang); });
      if (!voices.length) voices = speechSynthesis.getVoices();
      if (!voices.length) { toast("No voices available yet"); return; }
      var i = player.voice ? voices.indexOf(player.voice) : -1;
      player.voice = voices[(i + 1) % voices.length];
      document.getElementById("voice-label").textContent =
        player.voice.name.replace(/^(Microsoft|Google)\s+/i, "").split(" - ")[0].slice(0, 18);
      toast("Voice: " + player.voice.name);
    });
    app.querySelectorAll("[data-jump-step]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        goStep(parseInt(btn.getAttribute("data-jump-step"), 10));
      });
    });
    /* Packet loop pauses while the stage is offscreen, resumes in view */
    if ("IntersectionObserver" in window) {
      var stageViewport = document.getElementById("stage-viewport");
      if (stageViewport) {
        player.stageObserver = new IntersectionObserver(function (entries) {
          if (!player) return;
          var off = !entries[0].isIntersecting;
          if (off === !!player.packetOffscreen) return;
          player.packetOffscreen = off;
          animatePacket(); /* off: holds position; on: resumes phase */
        }, { threshold: 0.05 });
        player.stageObserver.observe(stageViewport);
      }
    }
    /* Stage camera: mouse/pen drag pan, Ctrl/Cmd+wheel zoom (plain wheel
       still scrolls the page; touch is left to page scroll), double-click
       or Reset chip resets, +/-/0 keys when the viewport is focused.
       Labels counter-scale so they stay horizontal at constant size. */
    (function initCamera() {
      var viewport = document.getElementById("stage-viewport");
      var diagram = document.getElementById("stage-diagram");
      var resetBtn = document.getElementById("camera-reset");
      if (!viewport || !diagram) return;
      function apply(animate) {
        var c = player.camera;
        diagram.style.willChange = "transform";
        diagram.style.transition = animate && !reduced ? "transform .25s ease-out" : "none";
        clearTimeout(player.cameraWillChangeTimer);
        player.cameraWillChangeTimer = setTimeout(function () {
          diagram.style.willChange = "";
        }, animate ? 300 : 120);
        diagram.style.transform = "translate(" + c.x + "px," + c.y + "px) scale(" + c.k + ")";
        viewport.style.setProperty("--cam-inverse", String(1 / c.k));
        if (resetBtn) resetBtn.hidden = !(c.k !== 1 || c.x || c.y);
      }
      function reset() { player.camera = { x: 0, y: 0, k: 1 }; apply(true); }
      var drag = null;
      viewport.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "touch" || e.button !== 0) return;
        if (e.target.closest("button, a, input, select")) return;
        drag = { x: e.clientX, y: e.clientY, cx: player.camera.x, cy: player.camera.y, moved: false };
        viewport.setPointerCapture(e.pointerId);
      });
      viewport.addEventListener("pointermove", function (e) {
        if (!drag) return;
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
        if (!drag.moved) return;
        player.camera.x = Math.max(-260, Math.min(260, drag.cx + dx));
        player.camera.y = Math.max(-160, Math.min(160, drag.cy + dy));
        viewport.classList.add("panning");
        apply(false);
      });
      function endDrag() { drag = null; viewport.classList.remove("panning"); }
      viewport.addEventListener("pointerup", endDrag);
      viewport.addEventListener("pointercancel", endDrag);
      viewport.addEventListener("wheel", function (e) {
        if (!e.ctrlKey && !e.metaKey) return; /* never trap page scroll */
        e.preventDefault();
        var c = player.camera;
        c.k = Math.max(1, Math.min(2.2, c.k * (e.deltaY < 0 ? 1.12 : 0.89)));
        if (c.k === 1) { c.x = 0; c.y = 0; }
        apply(true);
      }, { passive: false });
      viewport.addEventListener("dblclick", function (e) {
        if (!e.target.closest("button, a")) reset();
      });
      viewport.addEventListener("keydown", function (e) {
        var c = player.camera;
        if (e.key === "+" || e.key === "=") c.k = Math.min(2.2, c.k * 1.15);
        else if (e.key === "-") c.k = Math.max(1, c.k * 0.87);
        else if (e.key === "0") { reset(); return; }
        else return;
        e.preventDefault(); apply(true);
      });
      if (resetBtn) resetBtn.addEventListener("click", reset);
      player.cameraApply = apply;
    })();
    (function () {
      var dlg = document.getElementById("shortcuts-dialog");
      var openBtn = document.getElementById("btn-shortcuts"); /* removed from transport; ? key still opens */
      var closeBtn = document.getElementById("btn-shortcuts-close");
      if (!dlg) return;
      function open() { dlg.hidden = false; if (closeBtn) closeBtn.focus(); }
      function close() { dlg.hidden = true; if (openBtn) openBtn.focus(); }
      if (openBtn) openBtn.addEventListener("click", open);
      if (closeBtn) closeBtn.addEventListener("click", close);
      dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
      dlg.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
      player.openShortcuts = open;
    })();
    document.getElementById("btn-fullscreen").addEventListener("click", function () {
      var stage = document.getElementById("stage-card");
      if (stage.requestFullscreen) stage.requestFullscreen().catch(function () {});
    });
    function copyText(text, btn) {
      function done() { if (btn) { var t = btn.textContent; btn.textContent = "Copied"; setTimeout(function () { btn.textContent = t; }, 1400); } }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else done();
    }
    var copyExplain = document.getElementById("btn-copy-explain");
    if (copyExplain) copyExplain.addEventListener("click", function () {
      copyText(steps[player.step].title + " — " + steps[player.step].text, copyExplain);
    });
    app.querySelectorAll("[data-copy-step]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var st = steps[parseInt(btn.getAttribute("data-copy-step"), 10)];
        copyText(st.title + " — " + st.text, btn);
      });
    });
    app.querySelectorAll("[data-rail-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        app.querySelectorAll("[data-rail-tab]").forEach(function (x) {
          x.classList.toggle("on", x === tab);
          x.setAttribute("aria-selected", x === tab);
        });
        app.querySelectorAll("[data-rail-pane]").forEach(function (pane) {
          pane.hidden = pane.getAttribute("data-rail-pane") !== tab.getAttribute("data-rail-tab");
        });
        var railEl2 = app.querySelector(".rail");
        if (railEl2) railEl2.scrollTop = 0;
      });
    });

    /* narration */
    function voiceUI() { /* Play/Pause is the only narration control */ }
    function speakStep(i) {
      if (!canSpeak || !player) return;
      goStep(i, true);
      var utter = new SpeechSynthesisUtterance(
        "Step " + (i + 1) + ". " + steps[i].title.replace("\u2192", "to") + ". " + steps[i].text);
      utter.rate = player.speed;
      if (player.voice) utter.voice = player.voice;
      utter.onend = function () {
        if (!player || !player.narrateAll) { voiceUI(); return; }
        if (i < steps.length - 1) speakStep(i + 1);
        else { player.narrateAll = false; if (player.playing) setPlaying(false); voiceUI(); }
      };
      utter.onerror = function () {
        if (!player) return;
        /* voice failed mid-lesson: fall back to timed guided pacing */
        var wasNarrating = player.narrateAll;
        player.narrateAll = false; voiceUI();
        if (wasNarrating && player.playing) scheduleAdvance();
      };
      speechSynthesis.speak(utter); voiceUI();
    }
    document.getElementById("btn-video-script").addEventListener("click", function () {
      var a = archetypeOf(lesson);
      var script = {
        lessonId: lesson.id, title: lesson.title, track: lesson.trackName,
        module: lesson.moduleTitle, level: lesson.level, minutes: lesson.minutes,
        nodes: a.nodes.map(function (n) { return { label: n[0], sub: n[1] }; }),
        scenes: steps.map(function (st, i) {
          return { index: i + 1, title: st.title, narration: st.text,
                   activeNode: Math.min(st.diagram == null ? i : st.diagram, a.nodes.length - 1) };
        }),
        nextLesson: next ? next.title : null
      };
      var blob = new Blob([JSON.stringify(script, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url; link.download = lesson.id + ".lesson.json";
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      toast("Video script downloaded — render it with Remotion");
    });

    /* Quiz opens in the center column (only center scrolls); back returns */
    (function () {
      var center = app.querySelector(".player-center");
      var panel = document.getElementById("quiz-panel");
      var btn = document.getElementById("btn-quiz");
      var back = document.getElementById("btn-quiz-back");
      function setQuiz(open) {
        if (!center || !panel) return;
        center.classList.toggle("quiz-open", open);
        if (btn) { btn.setAttribute("aria-expanded", open); btn.textContent = open ? "Lesson" : "Quiz"; }
        if (open) {
          panel.scrollIntoView({ behavior: "smooth", block: "start" });
          panel.focus({ preventScroll: true });
        } else {
          var stage = document.getElementById("stage-card");
          if (stage) stage.scrollIntoView({ behavior: "smooth", block: "start" });
          if (btn) btn.focus({ preventScroll: true });
        }
      }
      if (btn) btn.addEventListener("click", function () {
        setQuiz(!center.classList.contains("quiz-open"));
      });
      if (back) back.addEventListener("click", function () { setQuiz(false); });
    })();

    /* complete + quiz */
    document.getElementById("btn-complete").addEventListener("click", function () {
      toggleIn(state.completed, lesson.id);
      var doneNow = isDone(lesson.id), btn = document.getElementById("btn-complete");
      if (doneNow) logActivity(lesson, 2, "complete");
      btn.textContent = doneNow ? "Completed \u2713 \u2014 undo" : "Mark complete";
      btn.classList.toggle("btn-primary", !doneNow);
      btn.setAttribute("aria-pressed", doneNow);
      app.querySelectorAll(".outline-lesson.current .check-badge").forEach(function (b) {
        b.classList.toggle("done", doneNow);
      });
      if (doneNow) toast("Lesson marked complete");
    });
    var answered = {}, correctCount = 0;
    app.querySelectorAll(".quiz-opt").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qi = parseInt(btn.getAttribute("data-q"), 10), oi = parseInt(btn.getAttribute("data-opt"), 10);
        if (answered[qi]) return;
        answered[qi] = true;
        var q = quiz[qi], right = oi === q.answer;
        if (right) correctCount++;
        btn.classList.add("selected"); btn.setAttribute("aria-pressed", "true");
        app.querySelectorAll('.quiz-opt[data-q="' + qi + '"]').forEach(function (b, i) {
          b.disabled = true;
          if (i === q.answer) b.classList.add("correct");
          else if (i === oi) b.classList.add("wrong");
        });
        var qEl = app.querySelector('.quiz-q[data-q="' + qi + '"]');
        qEl.classList.add("answered");
        var qDot = qEl.querySelector(".status-dot"); if (qDot) qDot.classList.add(right ? "done" : "wrong");
        var tag = qEl.querySelector(".status-tag");
        tag.hidden = false;
        tag.textContent = right ? "Correct" : "Not quite";
        tag.classList.add(right ? "ok" : "bad");
        var fb = qEl.querySelector(".quiz-feedback");
        fb.hidden = false;
        fb.textContent = (right ? "Correct. " : "Not quite. ") + q.why;
        var doneCount = Object.keys(answered).length;
        document.getElementById("quiz-score").textContent =
          correctCount + " / " + quiz.length + (doneCount === quiz.length
            ? (correctCount === quiz.length ? " — perfect. Mark the lesson complete when ready." : " — revisit the steps above, then try the next lesson.")
            : "");
        if (doneCount === quiz.length) { state.quiz[lesson.id] = correctCount; save(); logActivity(lesson, 0, "check"); }
      });
    });
    renderStep();
    /* keep the current lesson visible inside the outline pane (not the page) */
    requestAnimationFrame(function () {
      var outline = app.querySelector(".outline");
      var cur = app.querySelector(".outline-lesson.current");
      if (outline && cur) outline.scrollTop = Math.max(0, outline.scrollTop + cur.getBoundingClientRect().top - outline.getBoundingClientRect().top - outline.clientHeight / 2);
    });
  }

  function viewProgress() {
    var done = state.completed.filter(function (id) { return BY_ID[id]; });
    var pct = LESSONS.length ? Math.round(done.length / LESSONS.length * 100) : 0;
    var circumference = 2 * Math.PI * 62;
    var bookmarked = state.bookmarks.map(function (id) { return BY_ID[id]; }).filter(Boolean);
    var last = state.lastLesson && BY_ID[state.lastLesson];
    app.innerHTML = '<div class="wrap"><div class="page-head">' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/">Home</a> <span aria-hidden="true">\u203a</span> <span aria-current="page">Progress</span></nav>' +
      "<h1>Progress</h1><p>Progress stays in this browser. No account is needed. " +
      (done.length === 0 ? "Finish one core lesson today and the ring starts moving." :
       done.length < 10 ? "Good start \u2014 small steps, real understanding." :
       done.length < LESSONS.length ? "Strong progress. Keep the streak of curiosity going." :
       "Every lesson complete. You built the whole mental model.") + "</p></div>" +
      '<section class="block"><div class="card ring-wrap">' +
      '<svg width="150" height="150" viewBox="0 0 150 150" role="img" aria-label="Overall progress ' + pct + ' percent">' +
      '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#818cf8"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>' +
      '<circle class="ring track" cx="75" cy="75" r="62" fill="none" stroke-width="13"/>' +
      '<circle class="ring fill" cx="75" cy="75" r="62" fill="none" stroke-width="13" stroke-dasharray="' + circumference +
      '" stroke-dashoffset="' + (circumference * (1 - pct / 100)) + '"/>' +
      '<text x="75" y="82" text-anchor="middle" font-size="30" font-weight="800" fill="var(--text)">' + pct + "%</text></svg>" +
      '<div class="stat-grid" style="flex:1;min-width:260px">' +
      '<div class="stat-card"><b>' + done.length + "</b><span>Lessons completed</span></div>" +
      '<div class="stat-card"><b>' + (LESSONS.length - done.length) + "</b><span>Lessons remaining</span></div>" +
      '<div class="stat-card"><b>' + bookmarked.length + "</b><span>Bookmarked</span></div></div></div></section>" +
      (last ? '<section class="block"><div class="card continue-card"><div><span class="eyebrow">Continue learning</span>' +
        "<h3>" + esc(last.title) + "</h3><p>" + esc(last.trackName) + " · " + esc(last.moduleTitle) + "</p></div>" +
        '<a class="btn btn-primary" href="#/lesson/' + esc(last.id) + '">Resume</a></div></section>' : "") +
      '<section class="block"><div class="section-head"><h2>Progress by track</h2></div><div class="grid grid-2">' +
      TRACKS.map(function (t) { return trackCard(t); }).join("") + "</div></section>" +
      '<section class="block"><div class="section-head"><h2>Bookmarked lessons</h2></div>' +
      (bookmarked.length ? bookmarked.map(lessonRow).join("")
        : '<div class="empty"><h3>No bookmarks yet</h3><p>Use the bookmark button in a lesson to save it here.</p>' +
          '<a class="btn btn-sm" href="#/lessons">Browse lessons</a></div>') + "</section>" +
      '<section class="block" style="padding-bottom:16px"><div class="card"><h3 style="margin-top:0">Reset progress</h3>' +
      '<p class="muted">Clear completed lessons, bookmarks and quiz scores stored in this browser.</p>' +
      '<button class="btn" id="btn-reset" type="button" style="color:var(--red)">Reset all progress</button></div></section></div>';
    document.getElementById("btn-reset").addEventListener("click", function () {
      if (!window.confirm("Reset all Layers progress in this browser? This cannot be undone.")) return;
      state.completed = []; state.bookmarks = []; state.quiz = {}; state.seen = {}; state.lastLesson = null; state.activity = [];
      save(); route();
    });
  }
  function viewNotFound() {
    var firstCore = CORE_ORDER[0] && BY_ID[CORE_ORDER[0]];
    app.innerHTML = '<div class="wrap"><div class="page-head">' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/">Home</a> <span aria-hidden="true">\u203a</span> <span aria-current="page">Not found</span></nav>' +
      "<h1>Page not found</h1>" +
      "<p>This link does not match a Layers page. Check the address or choose a section below.</p>" +
      '<p class="notfound-actions"><a class="btn btn-primary" href="#/">Back home</a> ' +
      '<a class="btn" href="#/lessons">Browse all ' + LESSONS.length + ' lessons</a> ' +
      '<a class="btn" href="#/tracks">Learning tracks</a> ' +
      '<a class="btn" href="#/progress">My progress</a>' +
      (firstCore ? ' <a class="btn" href="#/lesson/' + esc(firstCore.id) + '">Start the core path</a>' : "") +
      "</p></div></div>";
  }

  /* ---------- AI Content Studio (module 5) + Admin CMS (module 7) ----------
     Local template engine, no external API: topic -> outline, scenes,
     narration, quiz. Records live in localStorage; published records
     merge into TRACKS at load (see mergeCustomLessons) and play in the
     normal lesson engine. Free forever, no sign-up. */
  var ARCHETYPE_KEYS = Object.keys(ARCHETYPES);
  var TRACK_ARCHETYPE = {
    "advanced-ai-engineering-agents-security": "training",
    "ai-agents-and-llms": "agent", "aiops-and-mlops": "observability",
    "system-design": "sysdesign"
  };
  function archetypeForTrack(trackId) {
    if (TRACK_ARCHETYPE[trackId]) return TRACK_ARCHETYPE[trackId];
    var t = TRACK_BY_ID[trackId];
    var name = ((t && t.name) || "").toLowerCase();
    if (/data/.test(name)) return "pipeline";
    if (/security|cyber/.test(name)) return "security";
    if (/devops|deploy/.test(name)) return "deploy";
    if (/network|api|architect/.test(name)) return "system";
    if (/program|algorithm|structure/.test(name)) return "system";
    return "agent";
  }
  /* Topic beats track: "How vector search ranking works" drafted under
     AI Agents & LLMs must still draw the retrieval (rag) diagram, not
     the agent loop. Ordered most-specific first; word-boundary regexes
     so "search" inside another word cannot hijack the match. */
  var TOPIC_ARCHETYPES = [
    ["rag", /\b(vector|embedding|embeddings|retrieval|retriever|rerank|reranker|semantic search|search ranking|rag|chunking|chunks|passages?)\b/],
    ["mcp", /\b(mcp|model context protocol|tool server)\b/],
    ["llm", /\b(tokenizer|tokens?|transformer|attention|language model|llm|sampler|context window|next-token)\b/],
    ["prompt", /\b(prompt engineering|system prompt|few-shot|zero-shot|structured output|prompting)\b/],
    ["security", /\b(prompt injection|guardrails?|pii|security|cyber|threat|encryption|authentication|authorization|vulnerabilit\w*)\b/],
    ["observability", /\b(observability|tracing|traces|metrics|logging|logs|incident|monitoring|slo|alerting)\b/],
    ["training", /\b(fine[ -]?tun\w*|training|dataset|evaluation|evals?|mlops|model registry|hyperparameter\w*)\b/],
    ["pipeline", /\b(etl|data pipeline|data engineering|warehouse|lakehouse|ingestion|stream processing|batch processing)\b/],
    ["deploy", /\b(ci\/cd|continuous integration|continuous deployment|deployment|deploying|kubernetes|gitops|canary|rollback|release pipeline)\b/],
    ["agent", /\b(agents?|agentic|tool use|tool calling|multi-agent|planning loop|agent loop)\b/],
    ["sysdesign", /\b(system design|scaling|load balancer|sharding|rate limit\w*|distributed|caching|cache|message queue|url shortener|high availability)\b/],
    ["azure", /\bazure\b/],
    ["system", /\b(api|apis|microservices?|architecture|networking|http|tcp|dns|backend|database|sql|algorithms?|data structures?)\b/]
  ];
  function archetypeForTopic(topic, trackId) {
    var t = " " + String(topic || "").toLowerCase().replace(/[-_]+/g, " ") + " ";
    for (var i = 0; i < TOPIC_ARCHETYPES.length; i++) {
      if (TOPIC_ARCHETYPES[i][1].test(t))
        return { key: TOPIC_ARCHETYPES[i][0], matched: "topic" };
    }
    return { key: archetypeForTrack(trackId), matched: "track" };
  }
  /* "How vector search ranking works" -> subject "vector search ranking",
     so objectives read "Why vector search ranking matters", never
     "Why how vector search ranking works matters". */
  function topicSubject(topic) {
    var clean = String(topic || "").trim().replace(/\s+/g, " ").replace(/[?.!]+$/, "");
    var m;
    function gerund(phrase) {
      var parts = phrase.split(" "), verb = parts[0].toLowerCase();
      var map = { build: "building", create: "creating", design: "designing",
        use: "using", deploy: "deploying", train: "training", write: "writing",
        make: "making", set: "setting", run: "running", add: "adding",
        scale: "scaling", secure: "securing", test: "testing" };
      if (map[verb]) parts[0] = map[verb];
      else if (/e$/.test(verb) && verb.length > 3) parts[0] = verb.slice(0, -1) + "ing";
      else parts[0] = verb + "ing";
      return parts.join(" ");
    }
    if ((m = clean.match(/^how\s+(.+?)\s+works?$/i))) clean = m[1];
    else if ((m = clean.match(/^how\s+to\s+(.+)$/i))) clean = gerund(m[1]);
    else if ((m = clean.match(/^what\s+(?:is|are|does|do)\s+(.+)$/i))) clean = m[1];
    else if ((m = clean.match(/^why\s+(.+?)(?:\s+matters?)?$/i))) clean = m[1];
    else if ((m = clean.match(/^(?:introduction|intro|guide)\s+to\s+(.+)$/i))) clean = m[1];
    else if ((m = clean.match(/^understanding\s+(.+)$/i))) clean = m[1];
    else if ((m = clean.match(/^the\s+basics\s+of\s+(.+)$/i))) clean = m[1];
    else if ((m = clean.match(/^(.+?)\s+explained$/i))) clean = m[1];
    clean = clean.replace(/^the\s+/i, "").trim();
    /* lower-case the first letter for mid-sentence use, keep acronyms */
    if (clean && !/^[A-Z]{2,}\b/.test(clean))
      clean = clean.charAt(0).toLowerCase() + clean.slice(1);
    return clean || "this topic";
  }
  function bubbleForTopic(subject, archKey) {
    var short = subject.length > 44 ? subject.slice(0, 43).trim() + "\u2026" : subject;
    var text = {
      rag: "Find the best passages on " + short,
      llm: "Explain " + short + " in three lines",
      prompt: "Answer questions about " + short,
      mcp: "Look up " + short + " for me",
      agent: "Help me with " + short,
      security: "Is this input about " + short + " safe?",
      observability: "What changed in " + short + "?",
      training: "Train on data about " + short,
      pipeline: "Move the records for " + short,
      deploy: "Ship the change for " + short,
      sysdesign: "Design " + short + " at scale",
      azure: "Run " + short + " on Azure",
      system: "Handle requests for " + short
    }[archKey] || ("Help me with " + short);
    return "\u201c" + text + "\u201d";
  }
  function slugify(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "").slice(0, 48) || "lesson";
  }
  function newCustomId(title) {
    return "custom-" + slugify(title) + "-" +
      Math.random().toString(36).slice(2, 6);
  }
  function titleCase(s) {
    return String(s || "").trim().replace(/\s+/g, " ")
      .replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }
  /* Template engine: deterministic, topic-aware lesson draft. */
  function generateLessonDraft(topic, trackId, level, minutes) {
    var clean = String(topic || "").trim().replace(/\s+/g, " ");
    var title = titleCase(clean);
    var subject = topicSubject(clean);
    var lastWord = subject.split(" ").pop().toLowerCase();
    var matters = (/s$/.test(lastWord) && !/(ss|us|is)$/.test(lastWord) &&
      ["kubernetes", "analytics", "physics", "mathematics", "devops"].indexOf(lastWord) < 0)
      ? "matter" : "matters";
    var arch = archetypeForTopic(clean, trackId);
    var archKey = arch.key;
    var a = ARCHETYPES[archKey], names = a.nodes.map(function (n) { return n[0]; });
    var track = TRACK_BY_ID[trackId] || TRACKS[0];
    var sceneDefs = [
      ["SETUP", "Why " + subject + " " + matters,
        "State the problem behind " + subject + ". Name the user, the cost of failure, and the result that counts as success."],
      ["CONCEPT", "The core idea",
        "" + names[0] + " sends work to " + names[1] + ". " + names[2] + " makes the main decision. " + names[5] + " returns the result."],
      ["FLOW", names[0] + " \u2192 " + names[1],
        a.steps[0].replace("{lesson}", title) + " For " + subject + ", list the input fields, size limits, and permitted senders."],
      ["EXAMPLE", "A concrete example",
        "Use one example of " + subject + " with numbers. Show one request, the decision at " + names[2] + ", and the result at " + names[5] + "."],
      ["FLOW", names[2] + " \u2192 " + names[3],
        a.steps[2].replace("{lesson}", title) + " Validate input shape, permissions, and budget at this handoff in code."],
      ["FAILURE MODES", "What breaks first",
        "With " + subject + ", expect malformed input, a slow dependency and one confident wrong answer. Set the response for each case. Retry, return a reduced answer, or show an error."],
      ["GUARDRAILS", "Checks that hold",
        "Put the checks for " + subject + " outside the model: input validation at " + names[1] + ", output checks before " + names[5] + ", and a budget that stops runaway cost. Code checks run even when prompt text is manipulated."],
      ["RECAP", "Recap and next step",
        names[0] + " in, " + names[5].toLowerCase() + " out, with " + names[2] + " making the main decision. Take the quiz and replay any scene you missed."]
    ];
    return {
      id: newCustomId(title), title: title, topic: clean, subject: subject,
      blurb: "Follow " + subject + " from input to result. The lesson covers the main decision, failure cases, and production checks.",
      trackId: track.id, moduleTitle: "Your lessons",
      level: level || "Beginner", minutes: Math.max(3, Math.min(30, +minutes || 9)),
      archetype: archKey, archetypeMatched: arch.matched,
      bubble: bubbleForTopic(subject, archKey),
      status: "draft", source: "studio",
      keyIdea: "" + names[2] + " makes the main decision in " + subject + ". Check its inputs and outputs first.",
      tip: "Validate at the " + names[1] + " \u2192 " + names[2] +
        " boundary first. Reject bad input there before later steps spend time on it.",
      simple: "Input enters at " + names[0] +
        ", the decision happens at " + names[2] + ", and " + names[5] +
        " delivers the result. That is the full flow for " + subject + ".",
      analogy: "Follow the handoffs in " + subject + ". " + names[0] + " starts the flow. " + names[2] + " makes the main decision. " + names[5] + " returns the result.",
      glossary: [[subject, "The subject of this lesson."],
        ["guardrail", "A check outside the model that blocks unsafe or invalid actions."]],
      objectives: [["Why " + subject + " " + matters, 1],
        ["How the flow runs from " + names[0] + " to " + names[5], 3],
        ["What breaks and which checks hold", 6],
        ["Explain " + subject + " in two sentences", 8]],
      scenes: sceneDefs.map(function (sc) {
        return { kind: sc[0], title: sc[1], text: sc[2], narration: sc[2] };
      }),
      quiz: [
        { question: "In this lesson's flow, where does the key decision happen?",
          options: [names[2] + " \u2014 " + a.nodes[2][1], names[0] + " \u2014 " + a.nodes[0][1],
            names[5] + " \u2014 " + a.nodes[5][1], "No component makes a decision"],
          answer: 0,
          why: names[2] + " makes the main decision. " + names[0] + " starts the flow. " + names[5] + " returns the result." },
        { question: "What should you decide before shipping a system for " + subject + "?",
          options: ["What the user sees after a failure. Retry, reduced answer, or error",
            "The exact colour of every diagram block",
            "How to hide failures so nobody notices",
            "Failure handling can be added after launch"],
          answer: 0,
          why: "Set failure behaviour before launch so users get a clear response during an incident." },
        { question: "Where do the strongest checks for " + subject + " live?",
          options: ["In code at the component boundaries, outside the model",
            "Only in prompt text",
            "With the user, who must check each result",
            "No checks are needed"],
          answer: 0,
          why: "Code checks run even when prompt text is manipulated. Prompt text alone cannot enforce a limit." }
      ],
      updatedAt: new Date().toISOString()
    };
  }
  function validateLessonDraft(r, forPublish) {
    var errors = [];
    if (!r.title || r.title.trim().length < 3) errors.push("Title needs at least 3 characters.");
    if (!r.blurb || r.blurb.trim().length < 20) errors.push("Blurb needs at least 20 characters (one clear sentence).");
    if (!TRACK_BY_ID[r.trackId]) errors.push("Pick a valid track.");
    if (!r.moduleTitle || !r.moduleTitle.trim()) errors.push("Module title cannot be empty.");
    if (["Beginner", "Intermediate", "Advanced"].indexOf(r.level) < 0)
      errors.push("Level must be Beginner, Intermediate or Advanced.");
    if (!(+r.minutes >= 1 && +r.minutes <= 60)) errors.push("Minutes must be between 1 and 60.");
    if (ARCHETYPE_KEYS.indexOf(r.archetype) < 0) errors.push("Pick a valid diagram archetype.");
    var scenes = r.scenes || [];
    if (scenes.length < 3) errors.push("Add at least 3 scenes (8 is the Layers pattern).");
    scenes.forEach(function (sc, i) {
      if (!sc.title || !sc.title.trim()) errors.push("Scene " + (i + 1) + ": title is empty.");
      if (!sc.text || sc.text.trim().length < 20)
        errors.push("Scene " + (i + 1) + ": text needs at least 20 characters.");
    });
    var quiz = r.quiz || [];
    if (forPublish && quiz.length < 1) errors.push("Add at least 1 quiz question before publishing.");
    quiz.forEach(function (q, i) {
      if (!q.question || !q.question.trim()) errors.push("Quiz " + (i + 1) + ": question is empty.");
      var opts = (q.options || []).map(function (o) { return String(o || "").trim(); });
      if (opts.length !== 4 || opts.some(function (o) { return !o; }))
        errors.push("Quiz " + (i + 1) + ": all 4 options must be filled.");
      else if (new Set(opts.map(function (o) { return o.toLowerCase(); })).size !== 4)
        errors.push("Quiz " + (i + 1) + ": options must all be different.");
      if (!(q.answer >= 0 && q.answer <= 3)) errors.push("Quiz " + (i + 1) + ": mark the correct option.");
    });
    /* ID is stable across edits/renames; only built-in collisions matter. */
    if (BY_ID[r.id] && !BY_ID[r.id].custom)
      errors.push("This ID collides with a built-in lesson; change the title and save again.");
    return errors;
  }
  function upsertCustomLesson(record) {
    var list = loadCustomLessons();
    var i = list.findIndex(function (x) { return x.id === record.id; });
    record.updatedAt = new Date().toISOString();
    if (i >= 0) list[i] = record; else list.unshift(record);
    saveCustomLessons(list);
    return record;
  }
  function trackOptions(selected) {
    return TRACKS.map(function (t) {
      return '<option value="' + esc(t.id) + '"' + (t.id === selected ? " selected" : "") +
        ">" + esc(t.name) + "</option>";
    }).join("");
  }
  function levelOptions(selected) {
    return ["Beginner", "Intermediate", "Advanced"].map(function (lv) {
      return '<option' + (lv === selected ? " selected" : "") + ">" + lv + "</option>";
    }).join("");
  }
  function archetypeOptions(selected) {
    return ARCHETYPE_KEYS.map(function (k) {
      return '<option value="' + k + '"' + (k === selected ? " selected" : "") + ">" +
        k + " (" + ARCHETYPES[k].nodes.map(function (n) { return n[0]; }).join(" \u2192 ") + ")</option>";
    }).join("");
  }
  function downloadJSON(filename, obj) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }
  /* Player-style preview: stage diagram + scene list + quiz, read-only. */
  function lessonPreviewHTML(r) {
    var fake = { id: r.id, title: r.title, blurb: r.blurb, level: r.level,
      minutes: r.minutes, archetype: r.archetype, custom: true, customContent: r };
    var steps = lessonSteps(fake);
    return '<div class="preview-stage">' + diagramSVG(fake, 0, steps[0]) + "</div>" +
      '<p class="preview-caption">' + esc(steps[0].text) + "</p>" +
      '<ol class="preview-scenes">' + steps.map(function (st, i) {
        return "<li><span class=\"scene-eyebrow\">" + esc(st.kind) + "</span><b>" +
          (i + 1) + ". " + esc(st.title) + "</b><p>" + esc(st.text) + "</p>" +
          '<p class="preview-narration"><span>Narration:</span> ' +
          esc(st.narration || st.text) + "</p></li>";
      }).join("") + "</ol>" +
      '<h3>Quiz preview</h3>' + (r.quiz || []).map(function (q, qi) {
        return '<div class="preview-quiz"><b>Q' + (qi + 1) + ". " + esc(q.question) + "</b><ol>" +
          q.options.map(function (o, oi) {
            return '<li class="' + (oi === q.answer ? "correct" : "") + '">' + esc(o) +
              (oi === q.answer ? " \u2713" : "") + "</li>";
          }).join("") + "</ol><p class=\"muted small\">" + esc(q.why || "") + "</p></div>";
      }).join("");
  }
  function validationHTML(errors) {
    if (!errors.length) return '<p class="cms-ok" role="status">Valid. Ready to publish.</p>';
    return '<div class="cms-errors" role="alert"><b>Fix these first:</b><ul>' +
      errors.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") + "</ul></div>";
  }

  /* ----- Studio ----- */
  var studioDraft = null;
  var STUDIO_AUTOSAVE_KEY = "layers-studio-autosave-v1";
  function loadStudioAutosave() {
    try {
      var raw = JSON.parse(localStorage.getItem(STUDIO_AUTOSAVE_KEY) || "null");
      if (!raw || typeof raw !== "object") return null;
      if (raw.draft && !(raw.draft.scenes && raw.draft.scenes.length)) raw.draft = null;
      return raw;
    } catch (e) { return null; }
  }
  function saveStudioAutosave(form) {
    try {
      localStorage.setItem(STUDIO_AUTOSAVE_KEY, JSON.stringify({
        form: form || null, draft: studioDraft, savedAt: new Date().toISOString()
      }));
    } catch (e) { /* storage full/blocked: draft still lives in memory */ }
  }
  function studioFormValues() {
    var topic = document.getElementById("studio-topic");
    if (!topic) return null;
    return { topic: topic.value,
      trackId: document.getElementById("studio-track").value,
      level: document.getElementById("studio-level").value,
      minutes: document.getElementById("studio-minutes").value };
  }
  function viewStudio() {
    var autosave = loadStudioAutosave();
    var restored = false;
    if (!studioDraft && autosave && autosave.draft) {
      studioDraft = autosave.draft; restored = true;
    }
    if (!studioDraft) {
      var saved = loadCustomLessons().filter(function (r) { return r.source === "studio"; })[0];
      if (saved) studioDraft = saved;
    }
    var form = (autosave && autosave.form) || {};
    if (!form.topic && studioDraft) form.topic = studioDraft.topic || studioDraft.title;
    app.innerHTML = '<div class="wrap cms-wrap"><div class="page-head">' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/">Home</a> <span aria-hidden="true">\u203a</span> <span aria-current="page">Studio</span></nav>' +
      "<h1>AI Content Studio</h1><p>Give a topic; the local template engine drafts the outline, " +
      "8 scenes, narration and a 3-question quiz, and picks the diagram from the topic itself. " +
      "Edit anything, save the draft, export JSON, then publish from Admin. " +
      "Your draft autosaves in this browser and survives a reload. No account, nothing leaves this browser.</p></div>" +
      '<section class="card cms-card"><h2>1 \u00b7 Generate a lesson draft</h2>' +
      '<form id="studio-form" class="cms-form">' +
      '<label>Topic<input id="studio-topic" required maxlength="90" placeholder="e.g. How vector search ranking works" value="' +
      esc(form.topic || "") + '"></label>' +
      '<label>Track<select id="studio-track">' +
      trackOptions(form.trackId || (studioDraft ? studioDraft.trackId : TRACKS[1].id)) + "</select></label>" +
      '<label>Level<select id="studio-level">' +
      levelOptions(form.level || (studioDraft ? studioDraft.level : "Beginner")) + "</select></label>" +
      '<label>Minutes<input id="studio-minutes" type="number" min="3" max="30" value="' +
      esc(form.minutes || (studioDraft ? studioDraft.minutes : 9)) + '"></label>' +
      '<div class="cms-actions"><button class="btn btn-primary" type="submit">Generate draft</button>' +
      '<a class="btn" href="#/admin">Open Admin CMS</a>' +
      '<button class="btn btn-sm" id="studio-clear" type="button">Clear autosave</button></div></form>' +
      '<p class="muted small" id="studio-status" role="status">' +
      (restored ? "Restored your autosaved draft from this browser." :
        (studioDraft ? "Draft autosaves as you type and survives a reload." : "")) +
      "</p></section>" +
      '<section class="card cms-card" id="studio-result" ' + (studioDraft ? "" : "hidden") + ">" +
      (studioDraft ? studioResultHTML(studioDraft) : "") + "</section></div>";
    ["studio-topic", "studio-track", "studio-level", "studio-minutes"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", function () {
        saveStudioAutosave(studioFormValues());
      });
      document.getElementById(id).addEventListener("change", function () {
        saveStudioAutosave(studioFormValues());
      });
    });
    document.getElementById("studio-clear").addEventListener("click", function () {
      try { localStorage.removeItem(STUDIO_AUTOSAVE_KEY); } catch (e) {}
      studioDraft = null;
      viewStudio();
      document.getElementById("studio-status").textContent =
        "Autosave cleared. Saved/published lessons in Admin are untouched.";
    });
    document.getElementById("studio-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var values = studioFormValues();
      var topic = values.topic.trim();
      if (topic.length < 3) {
        document.getElementById("studio-status").textContent = "Give a topic with at least 3 characters.";
        return;
      }
      studioDraft = generateLessonDraft(topic, values.trackId, values.level, values.minutes);
      saveStudioAutosave(values);
      var box = document.getElementById("studio-result");
      box.hidden = false; box.innerHTML = studioResultHTML(studioDraft);
      bindStudioResult();
      document.getElementById("studio-status").textContent =
        "Draft generated and autosaved: 8 scenes, narration, 3 quiz questions, " +
        studioDraft.archetype + " diagram (matched from the " +
        (studioDraft.archetypeMatched === "topic" ? "topic" : "track") + ").";
      box.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    if (studioDraft) bindStudioResult();
  }
  function studioResultHTML(r) {
    var nodes = (ARCHETYPES[r.archetype] || ARCHETYPES.agent).nodes
      .map(function (n) { return n[0]; }).join(" \u2192 ");
    return "<h2>2 \u00b7 Outline, scenes, narration, quiz</h2>" +
      '<p class="cms-diagram-meta">Diagram: <b>' + esc(r.archetype) + "</b> \u00b7 " +
      esc(nodes) + (r.archetypeMatched
        ? ' <span class="muted">(matched from the ' + esc(r.archetypeMatched) + ")</span>" : "") +
      "</p>" +
      '<div class="cms-form"><label>Title<input id="studio-title" value="' + esc(r.title) + '"></label>' +
      '<label>Blurb<textarea id="studio-blurb" rows="2">' + esc(r.blurb) + "</textarea></label>" +
      '<label>Key idea<textarea id="studio-key" rows="2">' + esc(r.keyIdea) + "</textarea></label></div>" +
      "<h3>Objectives</h3><ol>" + (r.objectives || []).map(function (o) {
        return "<li>" + esc(o[0]) + ' <span class="muted small">(scene ' + o[1] + ")</span></li>";
      }).join("") + "</ol>" +
      "<h3>Player preview</h3>" + lessonPreviewHTML(r) +
      '<div id="studio-validation"></div>' +
      '<div class="cms-actions">' +
      '<button class="btn btn-primary" id="studio-save" type="button">Save draft</button>' +
      '<button class="btn" id="studio-export" type="button">Export JSON</button>' +
      '<a class="btn" href="#/admin">Edit &amp; publish in Admin</a></div>' +
      '<details class="cms-json"><summary>Lesson JSON</summary><pre>' +
      esc(JSON.stringify(r, null, 2)) + "</pre></details>";
  }
  function readStudioEdits() {
    if (!studioDraft) return null;
    var title = document.getElementById("studio-title");
    if (title) {
      studioDraft.title = title.value.trim();
      studioDraft.blurb = document.getElementById("studio-blurb").value.trim();
      studioDraft.keyIdea = document.getElementById("studio-key").value.trim();
    }
    return studioDraft;
  }
  function bindStudioResult() {
    var saveBtn = document.getElementById("studio-save");
    if (!saveBtn) return;
    ["studio-title", "studio-blurb", "studio-key"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("input", function () {
        readStudioEdits();
        saveStudioAutosave(studioFormValues());
        var status = document.getElementById("studio-status");
        if (status) status.textContent = "Autosaved in this browser. You can reload the page.";
      });
    });
    saveBtn.addEventListener("click", function () {
      var r = readStudioEdits();
      var errors = validateLessonDraft(r, false);
      document.getElementById("studio-validation").innerHTML = validationHTML(errors);
      if (errors.length) return;
      r.status = r.status === "published" ? "published" : "draft";
      upsertCustomLesson(r);
      saveStudioAutosave(studioFormValues());
      toast("Draft saved in this browser");
      document.getElementById("studio-validation").innerHTML =
        '<p class="cms-ok" role="status">Draft saved. Open Admin CMS to edit scenes/quiz and publish.</p>';
    });
    document.getElementById("studio-export").addEventListener("click", function () {
      var r = readStudioEdits();
      saveStudioAutosave(studioFormValues());
      downloadJSON(slugify(r.title) + ".lesson.json", r);
    });
  }

  /* ----- Admin CMS ----- */
  var adminEditingId = null;
  function blankLesson() {
    var r = generateLessonDraft("Your new lesson topic", TRACKS[1].id, "Beginner", 9);
    r.title = ""; r.blurb = ""; r.source = "admin";
    return r;
  }
  function viewAdmin(editId) {
    var list = loadCustomLessons();
    var editing = list.filter(function (r) { return r.id === (editId || adminEditingId); })[0] ||
      list[0] || blankLesson();
    try {
      var adminAuto = JSON.parse(localStorage.getItem("layers-admin-autosave-v1") || "null");
      if (adminAuto && adminAuto.scenes &&
          (adminAuto.id === editing.id || (!list.length && !editId)))
        editing = Object.assign({}, editing, adminAuto);
    } catch (e) { /* ignore corrupt autosave */ }
    adminEditingId = editing.id;
    app.innerHTML = '<div class="wrap cms-wrap"><div class="page-head">' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/">Home</a> <span aria-hidden="true">\u203a</span> <span aria-current="page">Admin</span></nav>' +
      "<h1>Admin CMS</h1><p>Create, edit, preview, validate and publish lessons without code. " +
      "Published lessons are stored in this browser and appear in the catalog, search, " +
      "track pages and course outline, and play in the lesson engine.</p></div>" +
      '<section class="card cms-card"><div class="cms-list-head"><h2>Your lessons (' + list.length + ")</h2>" +
      '<button class="btn btn-primary btn-sm" id="admin-new" type="button">+ New lesson</button>' +
      '<a class="btn btn-sm" href="#/studio">Generate in Studio</a></div>' +
      (list.length ? '<div class="cms-list">' + list.map(function (r) {
        var track = TRACK_BY_ID[r.trackId];
        return '<div class="cms-row' + (r.id === editing.id ? " on" : "") + '">' +
          '<div class="cms-row-main"><b>' + esc(r.title || "(untitled)") + "</b>" +
          '<span class="cms-status ' + esc(r.status) + '">' + esc(r.status) + "</span>" +
          '<small>' + esc(track ? track.name : r.trackId) + " \u00b7 " + esc(r.moduleTitle) +
          " \u00b7 " + (r.scenes || []).length + " scenes \u00b7 updated " +
          esc(String(r.updatedAt || "").slice(0, 10)) + "</small></div>" +
          '<div class="cms-row-actions">' +
          '<button class="btn btn-sm" data-admin-edit="' + esc(r.id) + '" type="button">Edit</button>' +
          '<button class="btn btn-sm" data-admin-preview="' + esc(r.id) + '" type="button">Preview</button>' +
          (r.status === "published"
            ? '<a class="btn btn-sm" href="#/lesson/' + esc(r.id) + '">Open</a>' +
              '<button class="btn btn-sm" data-admin-unpublish="' + esc(r.id) + '" type="button">Unpublish</button>'
            : '<button class="btn btn-sm btn-primary" data-admin-publish="' + esc(r.id) + '" type="button">Publish</button>') +
          '<button class="btn btn-sm cms-danger" data-admin-delete="' + esc(r.id) + '" type="button">Delete</button>' +
          "</div></div>";
      }).join("") + "</div>"
      : '<div class="empty cms-empty"><h3>No custom lessons yet</h3><p>Generate one in Studio or start blank here.</p></div>') +
      '<div id="admin-list-msg"></div></section>' +
      '<section class="card cms-card" id="admin-editor">' + adminEditorHTML(editing) + "</section>" +
      '<section class="card cms-card" id="admin-preview" hidden></section></div>';
    bindAdmin(editing);
  }
  function adminEditorHTML(r) {
    var kinds = ["SETUP", "CONCEPT", "FLOW", "EXAMPLE", "FAILURE MODES", "GUARDRAILS", "PRODUCTION", "RECAP"];
    return "<h2>" + (r.title ? "Edit: " + esc(r.title) : "New lesson") + "</h2>" +
      '<nav class="cms-section-nav" aria-label="Editor sections">' +
      [["admin-sec-basics", "Basics"], ["admin-sec-ideas", "Key ideas"],
       ["admin-sec-scenes", "Scenes"], ["admin-sec-quiz", "Quiz"],
       ["admin-sec-publish", "Publish & import"]].map(function (sec) {
        return '<button class="cms-section-link" type="button" data-admin-jump="' +
          sec[0] + '">' + sec[1] + "</button>";
      }).join("") + "</nav>" +
      '<form id="admin-form" class="cms-form" novalidate>' +
      '<section class="cms-editor-section" id="admin-sec-basics"><h3>Basics</h3>' +
      '<label>Title<input id="admin-title" value="' + esc(r.title) + '" maxlength="90"></label>' +
      '<label>Blurb<textarea id="admin-blurb" rows="2">' + esc(r.blurb) + "</textarea></label>" +
      '<div class="cms-grid">' +
      '<label>Track<select id="admin-track">' + trackOptions(r.trackId) + "</select></label>" +
      '<label>Module title<input id="admin-module" value="' + esc(r.moduleTitle) + '"></label>' +
      '<label>Level<select id="admin-level">' + levelOptions(r.level) + "</select></label>" +
      '<label>Minutes<input id="admin-minutes" type="number" min="1" max="60" value="' + r.minutes + '"></label>' +
      '<label>Diagram archetype<select id="admin-archetype">' + archetypeOptions(r.archetype) + "</select></label>" +
      '<label>Status<input value="' + esc(r.status) + '" disabled></label></div></section>' +
      '<section class="cms-editor-section" id="admin-sec-ideas"><h3>Key ideas</h3>' +
      '<label>Key idea<textarea id="admin-key" rows="2">' + esc(r.keyIdea || "") + "</textarea></label>" +
      '<label>Tip<textarea id="admin-tip" rows="2">' + esc(r.tip || "") + "</textarea></label>" +
      '<label>Simple words<textarea id="admin-simple" rows="2">' + esc(r.simple || "") + "</textarea></label></section>" +
      '<section class="cms-editor-section" id="admin-sec-scenes"><h3>Scenes</h3><div id="admin-scenes">' + (r.scenes || []).map(function (sc, i) {
        return '<fieldset class="cms-scene"><legend>Scene ' + (i + 1) + "</legend>" +
          '<label>Kind<select data-scene-kind>' + kinds.map(function (k) {
            return '<option' + (k === sc.kind ? " selected" : "") + ">" + k + "</option>";
          }).join("") + "</select></label>" +
          '<label>Title<input data-scene-title value="' + esc(sc.title) + '"></label>' +
          '<label>Text / narration<textarea data-scene-text rows="3">' + esc(sc.text) + "</textarea></label>" +
          '<button class="btn btn-sm cms-danger" data-scene-remove="' + i + '" type="button">Remove scene</button></fieldset>';
      }).join("") + "</div>" +
      '<button class="btn btn-sm" id="admin-add-scene" type="button">+ Add scene</button></section>' +
      '<section class="cms-editor-section" id="admin-sec-quiz"><h3>Quiz</h3><div id="admin-quiz">' + (r.quiz || []).map(function (q, i) {
        return '<fieldset class="cms-scene"><legend>Question ' + (i + 1) + "</legend>" +
          '<label>Question<input data-quiz-q value="' + esc(q.question) + '"></label>' +
          q.options.map(function (o, oi) {
            return '<label>Option ' + "ABCD"[oi] + '<input data-quiz-opt value="' + esc(o) + '"></label>';
          }).join("") +
          '<label>Correct option<select data-quiz-answer>' + [0, 1, 2, 3].map(function (oi) {
            return '<option value="' + oi + '"' + (oi === q.answer ? " selected" : "") + ">" + "ABCD"[oi] + "</option>";
          }).join("") + "</select></label>" +
          '<label>Why<textarea data-quiz-why rows="2">' + esc(q.why || "") + "</textarea></label>" +
          '<button class="btn btn-sm cms-danger" data-quiz-remove="' + i + '" type="button">Remove question</button></fieldset>';
      }).join("") + "</div>" +
      '<button class="btn btn-sm" id="admin-add-quiz" type="button">+ Add question</button></section>' +
      '<section class="cms-editor-section" id="admin-sec-publish"><h3>Publish &amp; import</h3>' +
      '<div id="admin-validation"></div>' +
      '<div class="cms-actions">' +
      '<button class="btn" id="admin-save" type="button">Save draft</button>' +
      '<button class="btn" id="admin-validate" type="button">Validate</button>' +
      '<button class="btn" id="admin-preview-btn" type="button">Preview</button>' +
      '<button class="btn btn-primary" id="admin-publish" type="button">Publish</button>' +
      '<button class="btn" id="admin-export" type="button">Export JSON</button></div>' +
      '<label>Import JSON (paste a Studio export)<textarea id="admin-import" rows="3" ' +
      'placeholder="{&quot;title&quot;: &quot;...&quot;, &quot;scenes&quot;: [...]}"></textarea></label>' +
      '<div class="cms-actions"><button class="btn btn-sm" id="admin-import-btn" type="button">Import into editor</button></div></section>' +
      "</form>";
  }
  function readAdminForm(base) {
    var r = Object.assign({}, base);
    r.title = document.getElementById("admin-title").value.trim();
    r.blurb = document.getElementById("admin-blurb").value.trim();
    r.trackId = document.getElementById("admin-track").value;
    r.moduleTitle = document.getElementById("admin-module").value.trim();
    r.level = document.getElementById("admin-level").value;
    r.minutes = +document.getElementById("admin-minutes").value || 0;
    r.archetype = document.getElementById("admin-archetype").value;
    r.keyIdea = document.getElementById("admin-key").value.trim();
    r.tip = document.getElementById("admin-tip").value.trim();
    r.simple = document.getElementById("admin-simple").value.trim();
    r.scenes = Array.prototype.map.call(
      document.querySelectorAll("#admin-scenes .cms-scene"), function (fs) {
        var text = fs.querySelector("[data-scene-text]").value.trim();
        return { kind: fs.querySelector("[data-scene-kind]").value,
          title: fs.querySelector("[data-scene-title]").value.trim(),
          text: text, narration: text };
      });
    r.quiz = Array.prototype.map.call(
      document.querySelectorAll("#admin-quiz .cms-scene"), function (fs) {
        return { question: fs.querySelector("[data-quiz-q]").value.trim(),
          options: Array.prototype.map.call(fs.querySelectorAll("[data-quiz-opt]"),
            function (i) { return i.value.trim(); }),
          answer: +fs.querySelector("[data-quiz-answer]").value,
          why: fs.querySelector("[data-quiz-why]").value.trim() };
      });
    if (!r.objectives || !r.objectives.length)
      r.objectives = r.scenes.slice(0, 4).map(function (sc, i) { return [sc.title, i + 1]; });
    return r;
  }
  function showAdminPreview(r) {
    var box = document.getElementById("admin-preview");
    box.hidden = false;
    box.innerHTML = "<h2>Preview: " + esc(r.title || "(untitled)") + "</h2>" +
      '<p class="muted">' + esc(r.blurb) + "</p>" + lessonPreviewHTML(r);
    box.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function publishRecord(r) {
    var errors = validateLessonDraft(r, true);
    if (errors.length) return errors;
    r.status = "published";
    upsertCustomLesson(r);
    /* Merge into the live curriculum without a reload when possible. */
    if (!BY_ID[r.id]) {
      var track = TRACK_BY_ID[r.trackId];
      var mod = track.modules.filter(function (m) { return m.title === r.moduleTitle; })[0];
      if (!mod) {
        mod = { eyebrow: "Your lessons", title: r.moduleTitle,
          description: "Lessons you created in Layers Studio / Admin CMS, stored in this browser.",
          lessons: [] };
        track.modules.push(mod);
      }
      var lesson = { id: r.id, title: r.title, blurb: r.blurb, level: r.level,
        minutes: r.minutes, archetype: r.archetype, custom: true, customContent: r,
        trackId: track.id, trackName: track.name, trackColor: track.color,
        moduleTitle: mod.title, order: LESSONS.length };
      mod.lessons.push(lesson); LESSONS.push(lesson);
      track.lessons.push(lesson); BY_ID[lesson.id] = lesson;
      var pill = document.getElementById("lesson-count-pill");
      if (pill) pill.textContent = LESSONS.length + " lessons";
    } else {
      BY_ID[r.id].customContent = r;
      BY_ID[r.id].title = r.title; BY_ID[r.id].blurb = r.blurb;
    }
    return [];
  }
  function bindAdmin(editing) {
    document.getElementById("admin-new").addEventListener("click", function () {
      var r = blankLesson();
      adminEditingId = r.id;
      document.getElementById("admin-editor").innerHTML = adminEditorHTML(r);
      bindAdminEditor(r);
      document.getElementById("admin-editor").scrollIntoView({ behavior: "smooth" });
    });
    app.querySelectorAll("[data-admin-edit]").forEach(function (b) {
      b.addEventListener("click", function () { viewAdmin(b.getAttribute("data-admin-edit")); });
    });
    app.querySelectorAll("[data-admin-preview]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = loadCustomLessons().filter(function (x) {
          return x.id === b.getAttribute("data-admin-preview");
        })[0];
        if (r) showAdminPreview(r);
      });
    });
    app.querySelectorAll("[data-admin-publish]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = loadCustomLessons().filter(function (x) {
          return x.id === b.getAttribute("data-admin-publish");
        })[0];
        if (!r) return;
        var errors = publishRecord(r);
        if (errors.length) {
          document.getElementById("admin-list-msg").innerHTML = validationHTML(errors);
          viewAdmin(r.id);
          document.getElementById("admin-validation").innerHTML = validationHTML(errors);
          return;
        }
        toast("Published \u2014 now in catalog, search and outline");
        viewAdmin(r.id);
      });
    });
    app.querySelectorAll("[data-admin-unpublish]").forEach(function (b) {
      b.addEventListener("click", function () {
        var list = loadCustomLessons();
        var r = list.filter(function (x) {
          return x.id === b.getAttribute("data-admin-unpublish");
        })[0];
        if (r) { r.status = "draft"; saveCustomLessons(list); }
        toast("Unpublished \u2014 reload to remove it from the catalog");
        viewAdmin(r && r.id);
      });
    });
    app.querySelectorAll("[data-admin-delete]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-admin-delete");
        var r = loadCustomLessons().filter(function (x) { return x.id === id; })[0];
        if (!window.confirm("Delete \"" + (r ? r.title : id) + "\"? This cannot be undone.")) return;
        saveCustomLessons(loadCustomLessons().filter(function (x) { return x.id !== id; }));
        if (adminEditingId === id) adminEditingId = null;
        toast("Deleted \u2014 reload to refresh the catalog");
        viewAdmin();
      });
    });
    bindAdminEditor(editing);
  }
  var ADMIN_AUTOSAVE_KEY = "layers-admin-autosave-v1";
  function bindAdminEditor(base) {
    var form = document.getElementById("admin-form");
    if (!form) return;
    /* Section nav uses buttons + scrollIntoView, never href="#..." —
       a bare hash would be read as a route and 404 the editor. */
    app.querySelectorAll("[data-admin-jump]").forEach(function (b) {
      b.addEventListener("click", function () {
        var target = document.getElementById(b.getAttribute("data-admin-jump"));
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    form.addEventListener("input", function () {
      try {
        localStorage.setItem(ADMIN_AUTOSAVE_KEY,
          JSON.stringify(readAdminForm(base)));
      } catch (e) { /* autosave is best-effort */ }
    });
    function rerender(r) {
      document.getElementById("admin-editor").innerHTML = adminEditorHTML(r);
      bindAdminEditor(r);
    }
    document.getElementById("admin-add-scene").addEventListener("click", function () {
      var r = readAdminForm(base);
      r.scenes.push({ kind: "FLOW", title: "", text: "", narration: "" });
      rerender(r);
    });
    document.getElementById("admin-add-quiz").addEventListener("click", function () {
      var r = readAdminForm(base);
      r.quiz.push({ question: "", options: ["", "", "", ""], answer: 0, why: "" });
      rerender(r);
    });
    app.querySelectorAll("[data-scene-remove]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = readAdminForm(base);
        r.scenes.splice(+b.getAttribute("data-scene-remove"), 1);
        rerender(r);
      });
    });
    app.querySelectorAll("[data-quiz-remove]").forEach(function (b) {
      b.addEventListener("click", function () {
        var r = readAdminForm(base);
        r.quiz.splice(+b.getAttribute("data-quiz-remove"), 1);
        rerender(r);
      });
    });
    document.getElementById("admin-save").addEventListener("click", function () {
      var r = readAdminForm(base);
      if (!r.title) {
        document.getElementById("admin-validation").innerHTML =
          validationHTML(["Give the lesson a title before saving a draft."]);
        return;
      }
      if (r.status !== "published") r.status = "draft";
      upsertCustomLesson(r);
      try { localStorage.removeItem(ADMIN_AUTOSAVE_KEY); } catch (e) {}
      toast("Draft saved");
      viewAdmin(r.id);
    });
    document.getElementById("admin-validate").addEventListener("click", function () {
      var r = readAdminForm(base);
      document.getElementById("admin-validation").innerHTML =
        validationHTML(validateLessonDraft(r, true));
    });
    document.getElementById("admin-preview-btn").addEventListener("click", function () {
      showAdminPreview(readAdminForm(base));
    });
    document.getElementById("admin-publish").addEventListener("click", function () {
      var r = readAdminForm(base);
      var errors = publishRecord(r);
      document.getElementById("admin-validation").innerHTML = validationHTML(errors);
      if (errors.length) return;
      try { localStorage.removeItem(ADMIN_AUTOSAVE_KEY); } catch (e) {}
      toast("Published \u2014 open it from the list or find it in Lessons search");
      viewAdmin(r.id);
    });
    document.getElementById("admin-export").addEventListener("click", function () {
      var r = readAdminForm(base);
      downloadJSON(slugify(r.title || "lesson") + ".lesson.json", r);
    });
    document.getElementById("admin-import-btn").addEventListener("click", function () {
      try {
        var parsed = JSON.parse(document.getElementById("admin-import").value);
        if (!parsed || !Array.isArray(parsed.scenes)) throw new Error("no scenes");
        parsed.id = parsed.id && !BY_ID[parsed.id] ? parsed.id : newCustomId(parsed.title || "imported");
        parsed.status = "draft"; parsed.source = parsed.source || "import";
        adminEditingId = parsed.id;
        rerender(Object.assign(blankLesson(), parsed));
        toast("Imported into the editor \u2014 validate, then publish");
      } catch (e) {
        document.getElementById("admin-validation").innerHTML =
          validationHTML(["Import failed: paste valid lesson JSON with a scenes array (Studio export format)."]);
      }
    });
  }

  /* ---------- routing & chrome ---------- */
  function setNav(name) {
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      var on = a.getAttribute("data-nav") === name;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }
  function closeMobileNav() {
    var nav = document.getElementById("mobile-nav");
    var btn = document.getElementById("menu-btn");
    if (nav) nav.hidden = true;
    if (btn) { btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-label", "Open navigation menu"); }
  }
  var lastRouteSeg = null;
  function route(keepScroll) {
    stopPlayer();
    closeMobileNav();
    var raw = location.hash.replace(/^#/, "") || "/";
    var parts = raw.split("?");
    var path = parts[0], params = new URLSearchParams(parts[1] || "");
    var seg = path.split("/").filter(Boolean);
    document.body.classList.toggle("route-lesson", seg[0] === "lesson");
    var isLanding = seg[0] === "welcome" || (seg.length === 0 && !hasProgress());
    document.body.classList.toggle("route-landing", isLanding);
    document.body.classList.toggle("route-dashboard", seg[0] === "dashboard" || (seg.length === 0 && !isLanding));
    if (seg.length === 0) { setNav("home"); if (isLanding) viewLanding(); else viewHome(); }
    else if (seg[0] === "welcome") { setNav("home"); viewLanding(); }
    else if (seg[0] === "dashboard") { setNav("home"); viewHome(); }
    else if (seg[0] === "tracks") { setNav("tracks"); viewTracks(); }
    else if (seg[0] === "track" && seg[1]) { setNav("tracks"); viewTrack(decodeURIComponent(seg[1])); }
    else if (seg[0] === "lessons") { setNav("lessons"); viewLessons(params); }
    else if (seg[0] === "lesson" && seg[1]) { setNav("lessons"); viewLesson(decodeURIComponent(seg[1]), seg[2]); }
    else if (seg[0] === "progress") { setNav("progress"); viewProgress(); }
    else if (seg[0] === "studio") { setNav("studio"); viewStudio(); }
    else if (seg[0] === "admin") { setNav("admin"); viewAdmin(seg[1] ? decodeURIComponent(seg[1]) : null); }
    else { setNav(""); viewNotFound(); }
    /* Route change scrolls to top instantly (html smooth-scroll would
       animate it); scene-only changes within the same lesson (deep-link
       back/forward) keep the reader's place. */
    var sceneOnly = !!(lastRouteSeg && seg[0] === "lesson" &&
      lastRouteSeg[0] === "lesson" && seg[1] === lastRouteSeg[1]);
    lastRouteSeg = seg;
    if (!keepScroll && !sceneOnly) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }
  /* bookmark buttons anywhere (event delegation survives re-renders) */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-bookmark]");
    if (!btn) return;
    e.preventDefault();
    var id = btn.getAttribute("data-bookmark");
    toggleIn(state.bookmarks, id);
    var on = isBookmarked(id);
    document.querySelectorAll('[data-bookmark="' + id + '"]').forEach(function (b) {
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
      if (b.classList.contains("bookmark-btn")) {
        b.setAttribute("aria-label", (on ? "Remove bookmark from " : "Bookmark ") + (BY_ID[id] ? BY_ID[id].title : ""));
      } else {
        b.textContent = on ? "Bookmarked" : "Bookmark lesson";
      }
    });
    if (on) toast("Bookmarked for later");
    if (!on && location.hash.indexOf("#/progress") === 0) {
      var row = btn.closest(".lesson-row");
      if (row) row.remove();
    }
  });
  var themeBtn = document.getElementById("theme-btn");
  function syncThemeSwitch() {
    if (themeBtn) themeBtn.setAttribute("aria-checked", state.theme === "dark");
  }
  themeBtn.addEventListener("click", function () {
    state.theme = state.theme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme);
    try { localStorage.setItem(THEME_KEY, state.theme); } catch (e) {}
    save(); syncThemeSwitch();
  });
  (function () {
    var menuBtn = document.getElementById("menu-btn");
    var mobileNav = document.getElementById("mobile-nav");
    if (!menuBtn || !mobileNav) return;
    menuBtn.addEventListener("click", function () {
      var open = mobileNav.hidden;
      mobileNav.hidden = !open;
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      if (open) { var first = mobileNav.querySelector("a"); if (first) first.focus(); }
    });
    mobileNav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMobileNav();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !mobileNav.hidden) { closeMobileNav(); menuBtn.focus(); }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeMobileNav();
    });
  })();
  document.getElementById("search-btn").addEventListener("click", function () {
    window.__layersFocusSearch = true;
    if (location.hash.indexOf("#/lessons") === 0) {
      var input = document.getElementById("f-q"); if (input) input.focus();
    } else location.hash = "#/lessons";
  });
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    var typing = tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      var homeQ = document.getElementById("home-q");
      if (homeQ) { homeQ.focus(); homeQ.select(); }
      else document.getElementById("search-btn").click();
      return;
    }
    if (e.key === "/" && !typing) {
      e.preventDefault(); document.getElementById("search-btn").click(); return;
    }
    if (e.key === "?" && !typing && player && player.openShortcuts) {
      e.preventDefault(); player.openShortcuts(); return;
    }
    if (!player || typing) return;
    if (e.key === " " && tag !== "button" && tag !== "a") {
      e.preventDefault();
      var btn = document.getElementById("btn-play"); if (btn) btn.click();
    } else if (e.key === "ArrowRight") {
      var nextBtn = document.getElementById("btn-next-step"); if (nextBtn && !nextBtn.disabled) nextBtn.click();
    } else if (e.key === "ArrowLeft") {
      var prevBtn = document.getElementById("btn-prev-step"); if (prevBtn && !prevBtn.disabled) prevBtn.click();
    }
  });
  document.documentElement.setAttribute("data-theme", state.theme === "dark" ? "dark" : "light");
  syncThemeSwitch();
  var pill = document.getElementById("lesson-count-pill");
  if (pill) pill.textContent = LESSONS.length + " lessons";
  var header = document.querySelector(".site-header");
  var scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () {
      scrollTicking = false;
      if (header) header.classList.toggle("scrolled", window.scrollY > 8);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  if (header) header.classList.toggle("scrolled", window.scrollY > 8);

  /* ---------- Motion (UI) + Anime.js (diagram engine), CDN with fallback ----------
     Motion: motion@12.40.0 · Anime.js: animejs@4.3.6 (both MIT, jsDelivr ESM).
     Initial hidden states are set from JS only after Motion loads; if either
     CDN fails (offline, file://) the site stays fully visible and functional
     with the CSS reveal / getPointAtLength fallbacks. */
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MotionLib = null, AnimeLib = null, libsSettled = false;
  var diagramTimeline = null, drawTimeline = null, heroObserver = null;
  var EASE_OUT = [0.22, 0.61, 0.36, 1];

  function stopTimeline(tl) {
    if (!tl) return;
    try { tl.pause(); } catch (e) {}
    try { if (tl.cancel) tl.cancel(); } catch (e) {}
  }
  window.__layersStopDiagram = function () {
    stopTimeline(diagramTimeline); diagramTimeline = null;
    stopTimeline(drawTimeline); drawTimeline = null;
  };
  window.__layersStopHero = function () {
    if (heroObserver) { heroObserver.disconnect(); heroObserver = null; }
  };
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (diagramTimeline) try { diagramTimeline.pause(); } catch (e) {}
    } else {
      if (diagramTimeline && player && !player.packetFrozen && !player.packetOffscreen) {
        try { diagramTimeline.play(); } catch (e) {}
      }
    }
  });

  /* Anime.js: connector draw-on (one-shot, 800ms easeInOutCubic, rests
     solid) + the two-packet phase loop. Returns false to use the rAF
     fallback with identical timing. */
  window.__layersDiagram = function (opts) {
    if (!AnimeLib || opts.reduced || !AnimeLib.svg || !AnimeLib.createTimeline) return false;
    try {
      window.__layersStopDiagram();
      var clearDash = function () {
        opts.path.style.strokeDasharray = "none";
        opts.path.style.strokeDashoffset = "0";
        opts.path.removeAttribute("stroke-dasharray");
      };
      var draw = AnimeLib.createTimeline({ defaults: { ease: "inOutCubic" } });
      draw.add(AnimeLib.svg.createDrawable(opts.path),
        { draw: ["0 0", "0 1"], duration: 800, onComplete: clearDash }, 0);
      drawTimeline = draw;
      var progress = { t: 0 };
      var cycleMs = opts.cycleMs || 4400;
      var resumePhase = (opts.resumeAt || 0) / cycleMs;
      var delayPhase = opts.resumeAt ? 0 : (opts.startDelayMs || 0) / cycleMs;
      var loop = AnimeLib.createTimeline({ loop: true });
      loop.add(progress, { t: [0, 1], duration: cycleMs, ease: "linear",
        onUpdate: function () {
          var raw = resumePhase + progress.t - delayPhase;
          opts.onPhase(raw < 0 ? null : raw % 1);
        } }, 0);
      diagramTimeline = loop;
      return true;
    } catch (e) {
      window.__layersStopDiagram();
      return false;
    }
  };

  /* Hero packet (SMIL) pauses when the hero is offscreen or tab hidden */
  function pauseHeroOffscreen() {
    if (heroObserver) { heroObserver.disconnect(); heroObserver = null; }
    var host = app.querySelector(".dash-diagram");
    var svg = host ? host.querySelector("svg") : null;
    if (!svg || !svg.pauseAnimations) return;
    if (REDUCED) return; /* route wrapper freezes it statically */
    var setPaused = function (paused) {
      try { paused ? svg.pauseAnimations() : svg.unpauseAnimations(); } catch (e) {}
    };
    if ("IntersectionObserver" in window) {
      heroObserver = new IntersectionObserver(function (entries) {
        setPaused(!entries[0].isIntersecting || document.hidden);
      }, { threshold: 0.05 });
      heroObserver.observe(host);
    }
    document.addEventListener("visibilitychange", function onVis() {
      if (!document.body.contains(svg)) {
        document.removeEventListener("visibilitychange", onVis); return;
      }
      setPaused(document.hidden);
    });
  }

  function splitHeadline(el) {
    if (!el || el.dataset.split) return [];
    el.dataset.split = "1";
    var words = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      var parent = node.nodeType === 1 ? node : el;
      var text = node.textContent;
      if (!text.trim()) return;
      var frag = document.createDocumentFragment();
      text.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        var span = document.createElement("span");
        span.className = "reveal-word"; span.textContent = part;
        frag.appendChild(span); words.push(span);
      });
      if (node.nodeType === 1) { node.textContent = ""; node.appendChild(frag); }
      else el.replaceChild(frag, node);
    });
    return words;
  }

  function motionEnhance(root) {
    if (!MotionLib || REDUCED) return;
    var animate = MotionLib.animate, stagger = MotionLib.stagger, inView = MotionLib.inView;
    if (!animate) return;
    /* hero headline text reveal */
    var h1 = root.querySelector ? root.querySelector(".dash-main h1") : null;
    if (h1 && !h1.dataset.motionDone) {
      h1.dataset.motionDone = "1";
      var words = splitHeadline(h1);
      if (words.length) {
        words.forEach(function (w) { w.style.opacity = "0"; w.style.transform = "translateY(14px)"; });
        var clearWords = function () { words.forEach(function (w) {
          w.style.opacity = ""; w.style.transform = ""; }); };
        animate(words, { opacity: [0, 1], y: [14, 0] },
          { duration: 0.25, delay: stagger ? stagger(0.05) : 0, ease: EASE_OUT,
            onComplete: clearWords });
        setTimeout(clearWords, 1400); /* never leave headline words hidden/clipped */
      }
    }
    /* number ticker */
    root.querySelectorAll("[data-ticker]").forEach(function (el) {
      if (el.dataset.motionDone) return;
      el.dataset.motionDone = "1";
      var target = parseFloat(el.getAttribute("data-ticker")) || 0;
      var run = function () {
        var obj = { v: 0 };
        animate(obj, { v: target }, { duration: 0.8, ease: EASE_OUT,
          onUpdate: function () { el.textContent = Math.round(obj.v); } });
      };
      if (inView) {
        var stopTicker = inView(el, function () { run(); if (stopTicker) stopTicker(); },
          { amount: 0.4 });
      } else run();
    });
    /* card stagger-in on inView (50ms) */
    var cards = Array.prototype.slice.call(
      root.querySelectorAll(".track-card, .module-card, .lesson-card, .how-card, .bento-stat"))
      .filter(function (el) { return !el.dataset.motionDone; });
    cards.forEach(function (el, i) {
      el.dataset.motionDone = "1";
      el.style.opacity = "0"; el.style.transform = "translateY(8px) scale(.96)";
      var play = function () {
        animate(el, { opacity: [0, 1], y: [8, 0], scale: [0.96, 1] },
          { duration: 0.6, delay: (i % 8) * 0.1, ease: EASE_OUT,
            onComplete: function () { el.style.opacity = ""; el.style.transform = ""; } });
      };
      if (inView) {
        var stop = inView(el, function () { play(); if (stop) stop(); }, { amount: 0.08 });
        /* safety: never leave an on-screen card hidden (offscreen waits) */
        setTimeout(function () {
          if (el.style.opacity !== "0") return;
          var r = el.getBoundingClientRect();
          if (r.bottom > 0 && r.top < window.innerHeight) play();
        }, 1600);
      } else play();
    });
    /* Stage-node entrances are CSS-owned (deterministic per scene change,
       works offline); Motion handles page-level cards/bars/rings. */
    var dashCards = Array.prototype.slice.call(
      root.querySelectorAll(".greeting-card, .dash-stat, .activity-card, .continue-card, .milestone-banner"))
      .filter(function (el) { return !el.dataset.motionDone; });
    dashCards.forEach(function (el, i) {
      el.dataset.motionDone = "1";
      animate(el, { opacity: [0, 1], y: [8, 0], scale: [0.96, 1] },
        { duration: 0.6, delay: Math.min(i, 8) * 0.1, ease: EASE_OUT,
          onComplete: function () { el.style.opacity = ""; el.style.transform = ""; } });
    });
    /* progress bars + ring animate to value */
    root.querySelectorAll(".progress-bar > i").forEach(function (bar) {
      if (bar.dataset.motionDone) return;
      bar.dataset.motionDone = "1";
      animate(bar, { scaleX: [0, 1] }, { duration: 0.8, ease: EASE_OUT });
    });
    root.querySelectorAll(".ring.fill").forEach(function (ring) {
      if (ring.dataset.motionDone) return;
      ring.dataset.motionDone = "1";
      var circ = parseFloat(ring.getAttribute("stroke-dasharray")) || 0;
      var target = parseFloat(ring.getAttribute("stroke-dashoffset")) || 0;
      if (!circ) return;
      var obj = { v: circ };
      ring.setAttribute("stroke-dashoffset", circ);
      animate(obj, { v: target }, { duration: 0.8, ease: EASE_OUT,
        onUpdate: function () { ring.setAttribute("stroke-dashoffset", obj.v); } });
    });
  }
  window.__layersEnhance = function (root) { motionEnhance(root || document); };
  window.__layersCrossfade = function (el) {
    if (!MotionLib || REDUCED || !MotionLib.animate) {
      el.classList.remove("crossfade"); void el.offsetWidth; el.classList.add("crossfade");
      return;
    }
    MotionLib.animate(el, { opacity: [0, 1], y: [8, 0] }, { duration: 0.3, ease: EASE_OUT });
    motionEnhance(el);
  };
  /* hover lift is CSS; tap scale via Motion (tiny, low bounce) */
  document.addEventListener("pointerdown", function (e) {
    if (!MotionLib || REDUCED || !MotionLib.animate) return;
    var el = e.target.closest(".btn, .ctrl-btn, .filter-chip, .track-tab");
    if (el) MotionLib.animate(el, { scale: 0.97 }, { duration: 0.12, ease: EASE_OUT });
  });
  document.addEventListener("pointerup", function (e) {
    if (!MotionLib || REDUCED || !MotionLib.animate) return;
    var el = e.target.closest(".btn, .ctrl-btn, .filter-chip, .track-tab");
    if (el) MotionLib.animate(el, { scale: 1 }, { duration: 0.18, ease: EASE_OUT });
  });

  /* CSS reveal fallback when Motion is unavailable */
  var revealObserver = null;
  function fallbackReveal() {
    if (REDUCED || MotionLib || !("IntersectionObserver" in window)) return;
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry, i) {
          if (!entry.isIntersecting) return;
          entry.target.style.transitionDelay = Math.min(i, 6) * 50 + "ms";
          entry.target.classList.add("revealed");
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.08 });
    }
    app.querySelectorAll(".track-card, .module-card, .lesson-card, .how-card, .bento-stat")
      .forEach(function (el) {
        if (!el.classList.contains("reveal")) {
          el.classList.add("reveal"); revealObserver.observe(el);
          /* safety: never leave a card hidden if the observer misses it */
          setTimeout(function () { el.classList.add("revealed"); }, 1800);
        }
      });
  }


  function loadAnimLibs() {
    if (REDUCED || !/^https?:$/.test(location.protocol)) {
      /* reduced-motion / file://: no CDN animation libs; CSS + rAF
         fallbacks keep everything visible and functional */
      libsSettled = true; fallbackReveal(); return;
    }
    Promise.allSettled([
      import("https://cdn.jsdelivr.net/npm/motion@12.40.0/+esm"),
      import("https://cdn.jsdelivr.net/npm/animejs@4.3.6/+esm")
    ]).then(function (results) {
      if (results[0].status === "fulfilled") MotionLib = results[0].value;
      if (results[1].status === "fulfilled") AnimeLib = results[1].value;
      libsSettled = true;
      if (MotionLib) motionEnhance(document); else fallbackReveal();
      pauseHeroOffscreen();
    }).catch(function () { libsSettled = true; fallbackReveal(); });
  }

  var baseRoute = route;
  route = function (keepScroll) {
    window.__layersStopDiagram();
    window.__layersStopHero();
    try { baseRoute(keepScroll); }
    catch (err) {
      if (window.console) console.error(err);
      app.innerHTML = '<div class="wrap"><div class="page-head"><h1>Something went wrong</h1>' +
        "<p>Layers could not load this view. Your progress is safe in this browser.</p>" +
        '<p style="margin-top:18px"><a class="btn btn-primary" href="#/">Back home</a></p></div></div>';
    }
    if (!keepScroll && app.focus) app.focus({ preventScroll: true });
    if (MotionLib) motionEnhance(app);
    else if (libsSettled) fallbackReveal();
    pauseHeroOffscreen();
    if (REDUCED) { /* freeze the hero SMIL packet at a static midpoint */
      app.querySelectorAll(".hd-packet-pill animateMotion").forEach(function (m) {
        var pill = m.parentNode; m.remove();
        if (pill) pill.setAttribute("transform", "translate(300 96)");
      });
    }
  };
  if (!LESSONS.length) {
    app.innerHTML = '<div class="wrap"><div class="page-head"><h1>Lessons could not load</h1>' +
      "<p>The course data did not arrive. Check your connection and refresh \u2014 Layers is free and needs no account.</p></div></div>";
  }
  window.addEventListener("hashchange", function () { route(); });
  route();
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
        .then(function (reg) { return reg.update(); })
        .catch(function () { /* offline is a bonus, never a blocker */ });
    });
  }
  loadAnimLibs();
})();
