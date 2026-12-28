/* Layers — dependency-free SPA.
   Hash routing, localStorage progress, animated SVG lesson diagrams,
   speech-synthesis narration and generated quizzes. */
(function () {
  "use strict";

  /* ---------- data ---------- */
  var TRACKS = (window.LAYERS_DATA && window.LAYERS_DATA.tracks) || [];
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
  var THEME_KEY = "layers-theme-v2"; /* v2: stale dark prefs from old builds are ignored; light is the default */
  var state = { completed: [], bookmarks: [], theme: "light", lastLesson: null, quiz: {}, seen: {}, captions: true };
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
    if (list.indexOf(i) < 0) { list.push(i); save(); }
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
    var f = flagship(lesson);
    if (f) return f;
    var a = archetypeOf(lesson), names = a.nodes.map(function (n) { return n[0]; });
    return {
      simple: lesson.blurb,
      analogy: "Think of it as a relay: " + names[0] + " hands work to " + names[2] +
        ", which does the hard part, and " + names[5] + " delivers the result. Each handoff is a place to check quality.",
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
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12.5 5 5L20 6.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5Z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h3.5v16H7zM13.5 4H17v16h-3.5z" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    voice: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3.5 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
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
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M17 13.5v7M13.5 17h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  };
  var MODULE_ICONS = [
    '<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4Z" fill="currentColor"/>',
    '<path d="M12 3l9 5-9 5-9-5Z" fill="currentColor"/><path d="M4.5 13.5 12 17.5l7.5-4M4.5 17.5 12 21.5l7.5-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
    '<path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5Z" fill="currentColor"/>',
    '<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6Z" fill="currentColor"/>',
    '<path d="M3 12h4l2.5-6 4 12 2.5-6H21" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    '<rect x="4" y="4" width="7" height="7" rx="2" fill="currentColor"/><rect x="13" y="4" width="7" height="7" rx="2" fill="currentColor" opacity=".65"/><rect x="4" y="13" width="7" height="7" rx="2" fill="currentColor" opacity=".65"/><rect x="13" y="13" width="7" height="7" rx="2" fill="currentColor"/>'
  ];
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
      return '<a class="mod-row' + (li >= 4 ? " mod-extra" : "") + '" href="#/lesson/' + esc(l.id) + '">' +
        '<span class="check-badge sm' + (isDone(l.id) ? " done" : "") + '" aria-hidden="true">' + ICON.check + "</span>" +
        '<span class="mod-row-title">' + esc(l.title) + " " + newBadge(l) + "</span>" +
        '<span class="mod-row-meta">' + l.minutes + " min \u00b7 " + sceneCount(l) + " scenes</span></a>";
    }).join("");
    return '<article class="card module-card"><div class="meta-row"><span class="mod-tile mod-tile-' + (i % 6) +
      '" aria-hidden="true"><svg viewBox="0 0 24 24">' + MODULE_ICONS[i % MODULE_ICONS.length] + "</svg></span>" +
      '<span class="module-eyebrow">' +
      esc(mod.eyebrow || ("Module " + String(i + 1).padStart(2, "0"))) + "</span>" +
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
      steps: ["Your prompt for \u201c{lesson}\u201d enters as plain text. Everything the model knows about your request starts here, so wording and structure matter.",
        "The tokenizer splits text into tokens — sub-word pieces the model was trained on. Token count drives cost, latency and how much fits in the context window.",
        "Each token becomes an embedding: a vector that places it near related concepts. Position information is added so word order is not lost.",
        "Transformer layers let every token attend to the others, building a contextual representation. This is where most of the model's \u201cunderstanding\u201d happens.",
        "The sampler picks the next token from a probability distribution, then the loop repeats — one token at a time — until the answer is complete."] },
    prompt: { nodes: [["Goal", "what success is"], ["Instructions", "system prompt"], ["Context", "examples + data"], ["Model", "reasoning"], ["Validator", "schema check"], ["Result", "structured output"]],
      steps: ["Start from the goal of \u201c{lesson}\u201d: define what a correct result looks like before writing a single instruction.",
        "Instructions set the role, rules and tone. Clear constraints here prevent whole classes of failure later.",
        "Context supplies examples and source material. Every token you add competes for attention, so include what earns its place.",
        "The model reasons over instructions plus context. Ambiguity here becomes variance in the output.",
        "A validator checks the result against your schema or rules, so downstream code receives something it can trust."] },
    agent: { nodes: [["User", "a goal"], ["Agent", "the loop"], ["Planner", "next action"], ["Tool", "acts on world"], ["Memory", "observations"], ["Answer", "final result"]],
      steps: ["The user hands over a goal for \u201c{lesson}\u201d — not step-by-step instructions. The agent must work out the path itself.",
        "The agent loop takes stock: what is known, what is missing, and what would move the task forward.",
        "The planner chooses the next action and its arguments. Good planning keeps tool calls few, safe and purposeful.",
        "The tool executes against the real world — an API, a database, a file — and returns an observation, success or failure alike.",
        "Observations land in memory, the loop repeats with fresh evidence, and the agent finishes only when the goal is met or a budget stops it."] },
    mcp: { nodes: [["Host App", "chat / IDE"], ["MCP Client", "protocol side"], ["MCP Server", "capabilities"], ["Tool", "one operation"], ["External System", "API / data"], ["Result", "typed response"]],
      steps: ["The host application — a chat client or IDE — is where \u201c{lesson}\u201d begins. The model proposes; the host decides what may run.",
        "The MCP client speaks the protocol: it discovers what the server offers and formats requests the server can validate.",
        "The MCP server advertises tools, resources and prompts with schemas, so the model knows exactly what each call needs.",
        "One tool executes a single, well-scoped operation. Narrow tools with clear names are easier to call correctly and to secure.",
        "The external system does the real work and returns a typed result the model can reason over — errors included, never hidden."] },
    rag: { nodes: [["Question", "user asks"], ["Retriever", "search"], ["Vector Index", "passages"], ["Context", "top passages"], ["Model", "grounded reply"], ["Answer", "with citations"]],
      steps: ["A question arrives for \u201c{lesson}\u201d. Instead of trusting the model's memory, the system first goes looking for evidence.",
        "The retriever turns the question into a search — vector similarity, keywords, or both — over your own content.",
        "The vector index returns the closest passages. Chunking and metadata quality decide whether the right passage is even findable.",
        "Top passages are assembled into context, ranked and trimmed so the model sees signal, not noise.",
        "The model answers from that evidence and cites its sources, so a reader can verify every claim."] },
    training: { nodes: [["Data", "curated set"], ["Pipeline", "prep + features"], ["Training", "model learns"], ["Evaluation", "quality gates"], ["Registry", "versioned model"], ["Deploy", "serving"]],
      steps: ["Everything in \u201c{lesson}\u201d stands or falls on data: representative, labelled and versioned before any training starts.",
        "The pipeline cleans, splits and featurizes data the same way every run, so experiments stay comparable.",
        "Training adjusts the model against the objective. Watch loss curves, but judge by the metrics your users feel.",
        "Evaluation gates decide whether this version is actually better — including on slices and edge cases, not just averages.",
        "Approved models enter the registry with lineage, then deploy gradually so a bad version is caught by a canary, not by everyone."] },
    azure: { nodes: [["Client", "app / user"], ["Front Door", "edge entry"], ["API Layer", "auth + routing"], ["Azure Service", "does the work"], ["Data Store", "state"], ["Response", "back to client"]],
      steps: ["A client request starts \u201c{lesson}\u201d. Identity, region and payload shape are decided before anything else happens.",
        "Front Door terminates the connection at the edge, applies WAF rules and routes to a healthy backend region.",
        "The API layer authenticates the caller — ideally with managed identity — and enforces quotas and request validation.",
        "The Azure service does the core work. Its SKU, region and capacity choices set your latency and cost ceiling.",
        "State is read or written in the data store, and the response travels back with telemetry attached for the next debugging session."] },
    observability: { nodes: [["Systems", "apps + infra"], ["Telemetry", "metrics/logs/traces"], ["Detection", "anomaly models"], ["Triage", "rank + route"], ["Responder", "human + copilot"], ["Resolution", "fix + learn"]],
      steps: ["Production systems emit the raw material for \u201c{lesson}\u201d: metrics, logs and traces from every layer of the stack.",
        "Telemetry is collected, correlated and retained. Gaps here become blind spots during the incidents that matter most.",
        "Detection models compare live signals against learned baselines, catching slow degradations static thresholds miss.",
        "Triage ranks alerts by user impact and routes them with context attached, fighting alert fatigue before it starts.",
        "A responder — assisted by runbooks or an incident copilot — fixes the cause, and the postmortem feeds lessons back into detection."] },
    security: { nodes: [["Attacker", "or careless input"], ["Input Guard", "filter + classify"], ["Model / Agent", "constrained"], ["Tool Sandbox", "least privilege"], ["Audit Log", "every decision"], ["Safe Output", "checked reply"]],
      steps: ["Threats to \u201c{lesson}\u201d arrive as ordinary-looking input: a prompt, a document, a tool result. Assume some of it is hostile.",
        "Input guards classify and filter before the model sees anything — injection patterns, PII and policy violations are caught here.",
        "The model or agent operates inside explicit constraints: what it may access, spend and change is decided outside the prompt.",
        "Tools run sandboxed with least-privilege credentials, so even a successful manipulation has a small blast radius.",
        "Every decision is written to an audit log, and the final output is checked before it reaches the user."] },
    deploy: { nodes: [["Commit", "code change"], ["CI Pipeline", "build + test"], ["Artifact", "image / package"], ["Deploy", "GitOps sync"], ["Runtime", "Kubernetes"], ["Observe", "health + rollback"]],
      steps: ["A commit kicks off \u201c{lesson}\u201d. Small, frequent changes are easier to test, review and roll back than big ones.",
        "CI builds and tests automatically. Fast, trustworthy pipelines are what make frequent delivery possible.",
        "The result is an immutable artifact — the exact image that was tested is the one that ships.",
        "Deployment syncs the desired state declaratively, so what runs in production is always reviewable in git.",
        "The runtime reports health continuously; if the new version misbehaves, rollback is a revert, not an emergency."] },
    system: { nodes: [["Clients", "many users"], ["Gateway", "auth + limits"], ["Service", "business logic"], ["Queue / Cache", "absorb spikes"], ["Model / Data", "heavy lifting"], ["Response", "streamed back"]],
      steps: ["Clients arrive at scale for \u201c{lesson}\u201d — bursty, global and impatient. Design for the peak, budget for the average.",
        "The gateway authenticates, rate-limits and routes, protecting everything downstream from abuse and accidents.",
        "The service holds business logic and stays stateless where possible, so it can scale horizontally without drama.",
        "Queues and caches absorb spikes and repeat work, turning expensive model calls into cheap lookups when they can.",
        "The model or data layer does the heavy lifting, and the response streams back so users see progress immediately."] },
    sysdesign: { nodes: [["Clients", "users at scale"], ["Edge / Gateway", "auth + limits"], ["Services", "business logic"], ["Data Layer", "storage + indexes"], ["Cache / Queue", "absorb spikes"], ["Response", "fast + correct"]],
      steps: ["Clients arrive at scale for \u201c{lesson}\u201d \u2014 bursty, global and impatient. Start from the numbers: requests per second, payload sizes and the latency users will tolerate.",
        "The edge and gateway authenticate, rate-limit and route, so abuse and accidents are stopped before they reach anything expensive.",
        "Services hold the business logic and stay as stateless as possible, so capacity grows by adding identical boxes, not by redesigning.",
        "The data layer is where designs are won or lost: access patterns choose the store, indexes choose the read cost, replication chooses the failure story.",
        "Caches and queues absorb spikes and repeat work, and the response path is budgeted hop by hop so the tail latency stays honest."] },
    pipeline: { nodes: [["Sources", "apps + events"], ["Ingestion", "batch / stream"], ["Transform", "clean + shape"], ["Storage", "lake / warehouse"], ["Quality", "checks + contracts"], ["Consumers", "BI / ML / apps"]],
      steps: ["Data for \u201c{lesson}\u201d originates in source systems that were never designed with your pipeline in mind.",
        "Ingestion moves it — batch for volume, streaming for freshness — while handling late, duplicate and malformed records.",
        "Transforms clean, join and shape raw data into models consumers can actually use, with schemas enforced early.",
        "Storage choices — lake, warehouse, lakehouse — trade cost, query speed and governance against each other.",
        "Quality checks and data contracts guard the boundary, so consumers trust what they read and breakage is caught at the source."] }
  };
  function archetypeOf(lesson) { return ARCHETYPES[lesson.archetype] || ARCHETYPES.agent; }
  function lessonSteps(lesson) {
    var f = flagship(lesson);
    if (f && f.scenes) {
      var diagramFor = [0, 0, 1, 2, 3, 4, 4, 4];
      return f.scenes.map(function (sc, i) {
        return { kind: sc[0], title: sc[1], text: sc[2],
          diagram: diagramFor[Math.min(i, diagramFor.length - 1)],
          from: diagramFor[Math.min(i, diagramFor.length - 1)],
          to: diagramFor[Math.min(i, diagramFor.length - 1)] + 1 };
      });
    }
    var a = archetypeOf(lesson), names = a.nodes.map(function (n) { return n[0]; });
    var steps = [{
      title: "Why this matters", diagram: 0, kind: "SETUP",
      text: lesson.blurb
    }];
    a.steps.forEach(function (text, i) {
      steps.push({ title: names[i] + " \u2192 " + names[i + 1], diagram: i, kind: "FLOW",
        text: text.replace("{lesson}", lesson.title), from: i, to: i + 1 });
    });
    var extras = [
      { title: "Failure modes to design for", diagram: 2, kind: "FAILURE MODES",
        text: "Watch the " + names[2] + " boundary first: malformed input, a slow dependency or a confident wrong answer all surface there. Decide now what the user sees in each case \u2014 a retry, a degraded answer, or an honest error." },
      { title: "Checks and guardrails", diagram: 3, kind: "GUARDRAILS",
        text: "Validate shape, permissions and budget where " + names[2] + " hands off to " + names[3] + ". A check in code, outside the model, holds even when the prompt is manipulated; a polite instruction inside the prompt does not." },
      { title: "In production", diagram: 4, kind: "PRODUCTION",
        text: "Trace every pass from " + names[0] + " to " + names[5] + " with cost and latency attached, alert on answer quality as well as errors, and keep a rollback that takes minutes, not a meeting." }
    ];
    var extraCount = lesson.archetype === "sysdesign" ? 2 + (hashCode(lesson.id) % 2) /* system design: 9-10 scenes */
      : 1 + (hashCode(lesson.id) % 3); /* 1 intro + 5 flow + 1-3 extras + recap = 8-10 scenes */
    for (var i = 0; i < extraCount; i++) steps.push(extras[i]);
    steps.push({ title: "Recap and check", diagram: 4, kind: "RECAP",
      text: names[0] + " in, " + names[5].toLowerCase() + " out \u2014 with " + names[2] + " and " + names[3] +
        " doing the heavy lifting in between. Run the quiz below; if a question trips you, replay that scene." });
    return steps;
  }
  function sceneCount(lesson) { return lessonSteps(lesson).length; }
  function lessonTakeaways(lesson) {
    var f = flagship(lesson);
    if (f) return [f.keyIdea, f.tip, f.simple];
    var a = archetypeOf(lesson), names = a.nodes.map(function (n) { return n[0]; });
    return [
      names[2] + " is the decision point: what it accepts, rejects or transforms sets the quality ceiling for everything after it.",
      "Validate at the " + names[1] + " \u2192 " + names[2] + " handoff. Bad shape caught there costs milliseconds; caught at " + names[5] + ", it costs trust.",
      "Log what " + names[3] + " received and returned on every pass \u2014 without that pair, production debugging is guesswork.",
      "Pre-decide the fallback for when " + names[4] + " is slow, wrong or down: retry, degrade, or fail honestly."
    ];
  }
  function lessonQuiz(lesson) {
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
      q("Which component does the heavy lifting in the middle of this flow?",
        nodeNames[2] + " \u2014 " + a.nodes[2][1],
        [nodeNames[0] + " \u2014 " + a.nodes[0][1], nodeNames[5] + " \u2014 " + a.nodes[5][1],
         others[0] ? others[0].title : "None of these"],
        nodeNames[2] + " (" + a.nodes[2][1] + ") is where the key decision happens; " +
        nodeNames[0] + " only starts the flow and " + nodeNames[5] + " only ends it.", seed + 1),
      q("In the diagram, where does the flow begin?",
        nodeNames[0], wrongNodes,
        "The flow starts at " + nodeNames[0] + " and moves through " + nodeNames.join(", ") + ".", seed + 2),
      q("Which practice keeps this kind of system reliable in production?",
        practices[0], practices.slice(1),
        "Boundaries are where failures enter — validate there, and keep permissions and logging outside the model's discretion.", seed + 3)
    ];
  }

  /* ---------- diagram rendering ---------- */
  /* Illustrated isometric-style nodes (original SVG artwork): pastel fills,
     dark ink outlines, one clear flow per scene. */
  var NODE_POS = [[95, 215], [255, 125], [415, 215], [575, 125], [735, 215], [885, 125]];
  var NODE_PASTELS = [["#d9f2e3", "#a7e3c0"], ["#fdeeda", "#fbd9ae"], ["#e7e2fb", "#c9bdf7"],
    ["#dbeafe", "#b3d0fb"], ["#fce4f1", "#f8c3de"], ["#d9f2e3", "#a7e3c0"]];
  var PACKET_LABELS = { llm: "text", prompt: "prompt", agent: "goal", mcp: "tool call",
    rag: "question", training: "batch", azure: "request", observability: "signal",
    security: "input", deploy: "commit", system: "request", sysdesign: "request", pipeline: "records" };
  function nodeKind(name) {
    var n = name.toLowerCase();
    if (/user|responder|human/.test(n)) return "person";
    if (/client|browser|phone|host app/.test(n)) return "phone";
    if (/agent|planner|copilot/.test(n)) return "bot";
    if (/tokenizer/.test(n)) return "tokenizer";
    if (/transformer|model/.test(n)) return "model";
    if (/prompt|question|goal|instructions/.test(n)) return "chat";
    if (/queue/.test(n)) return "queue";
    if (/cache/.test(n)) return "cache";
    if (/server|service|runtime|edge|gateway|front door/.test(n)) return "server";
    if (/data|memory|index|store|registry|storage|context/.test(n)) return "cylinder";
    if (/guard|validator|sandbox|audit/.test(n)) return "shield";
    if (/pipeline|training|ci |deploy|ingestion|transform|sampler/.test(n)) return "gear";
    if (/detection|evaluation|quality|telemetry|observe|triage/.test(n)) return "chart";
    if (/embedding|artifact/.test(n)) return "layers";
    return "cube";
  }
  var KIND_FILLS = { tokenizer: ["#f3e2c7", "#e6c795"], model: ["#cdeeda", "#9fdcbc"],
    bot: ["#dbeafe", "#b3d0fb"], phone: ["#fce4f1", "#f8c3de"], server: ["#e7e2fb", "#c9bdf7"],
    queue: ["#fdeeda", "#fbd9ae"], cache: ["#d9f2e3", "#a7e3c0"] };
  function nodeArt(kind, x, y, s, fill, shade) {
    var ink = 'stroke="#26304d" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var g = '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">';
    if (kind === "cube") {
      g += '<path d="M0 -34 L34 -17 L0 0 L-34 -17Z" fill="' + fill + '" ' + ink + "/>" +
        '<path d="M-34 -17 L0 0 L0 36 L-34 19Z" fill="' + shade + '" ' + ink + "/>" +
        '<path d="M34 -17 L0 0 L0 36 L34 19Z" fill="' + fill + '" ' + ink + "/>" +
        '<circle cx="0" cy="-17" r="5" fill="#fff" ' + ink + "/>";
    } else if (kind === "cylinder") {
      g += '<path d="M-30 -24 V24 a30 11 0 0 0 60 0 V-24" fill="' + shade + '" ' + ink + "/>" +
        '<ellipse cx="0" cy="-24" rx="30" ry="11" fill="' + fill + '" ' + ink + "/>" +
        '<path d="M-30 0 a30 11 0 0 0 60 0" fill="none" ' + ink + ' opacity=".45"/>';
    } else if (kind === "person") {
      g += '<circle cx="-6" cy="-22" r="14" fill="#fdeeda" ' + ink + "/>" +
        '<path d="M-30 34 a24 24 0 0 1 48 0Z" fill="' + fill + '" ' + ink + "/>" +
        '<rect x="12" y="-40" width="34" height="24" rx="8" fill="#fff" ' + ink + "/>" +
        '<path d="M20 -24 l-4 10 12-6" fill="#fff" ' + ink + "/>" +
        '<path d="M19 -32h20M19 -25h13" stroke="#26304d" stroke-width="2.6" stroke-linecap="round"/>';
    } else if (kind === "chat") {
      g += '<rect x="-36" y="-30" width="72" height="50" rx="14" fill="' + fill + '" ' + ink + "/>" +
        '<path d="M-14 20 l-6 16 22-16" fill="' + fill + '" ' + ink + "/>" +
        '<path d="M-22 -14h44M-22 -2h32M-22 10h38" stroke="#26304d" stroke-width="3" stroke-linecap="round" opacity=".65"/>';
    } else if (kind === "shield") {
      g += '<path d="M0 -38 L32 -26 V6 a34 34 0 0 1 -32 32 a34 34 0 0 1 -32 -32 V-26Z" fill="' + fill + '" ' + ink + "/>" +
        '<path d="m-13 0 9 9 18-19" fill="none" stroke="#26304d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (kind === "gear") {
      var teeth = "";
      for (var i = 0; i < 8; i++) teeth += '<rect x="-6" y="-40" width="12" height="16" rx="3" fill="' + shade + '" ' + ink + ' transform="rotate(' + (i * 45) + ')"/>';
      g += teeth + '<circle r="27" fill="' + fill + '" ' + ink + '/><circle r="11" fill="#fff" ' + ink + "/>";
    } else if (kind === "chart") {
      g += '<rect x="-38" y="-32" width="76" height="62" rx="12" fill="#fff" ' + ink + "/>" +
        '<path d="M-26 18 L-8 -6 L6 6 L24 -18" fill="none" stroke="#2563eb" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="-8" cy="-6" r="4.5" fill="#ea580c"/><circle cx="24" cy="-18" r="4.5" fill="#ea580c"/>' +
        '<path d="M-26 24h52" stroke="#26304d" stroke-width="2.6" stroke-linecap="round" opacity=".4"/>';
    } else if (kind === "layers") {
      g += '<path d="M0 -30 L38 -14 L0 2 L-38 -14Z" fill="' + fill + '" ' + ink + "/>" +
        '<path d="M-38 2 L0 18 L38 2" fill="none" ' + ink + "/>" +
        '<path d="M-38 16 L0 32 L38 16" fill="none" ' + ink + ' opacity=".55"/>';
    } else if (kind === "model") {
      g += '<path d="M0 -36 L36 -18 L0 0 L-36 -18Z" fill="' + fill + '" ' + ink + "/>" +
        '<path d="M-36 -18 L0 0 L0 38 L-36 20Z" fill="' + shade + '" ' + ink + "/>" +
        '<path d="M36 -18 L0 0 L0 38 L36 20Z" fill="' + fill + '" ' + ink + "/>" +
        '<path d="M-18 -9 L0 0 L18 -9M0 0 V20" fill="none" ' + ink + ' opacity=".5"/>' +
        '<circle cx="0" cy="-18" r="5.5" fill="#fff" ' + ink + "/>";
    } else if (kind === "tokenizer") {
      g += '<rect x="-38" y="-30" width="76" height="58" rx="13" fill="' + fill + '" ' + ink + "/>" +
        '<path d="M-38 -12h76" ' + ink + ' opacity=".45"/>' +
        '<rect x="-28" y="0" width="16" height="13" rx="4" fill="#fff" ' + ink + "/>" +
        '<rect x="-6" y="0" width="20" height="13" rx="4" fill="#fff" ' + ink + "/>" +
        '<rect x="20" y="0" width="12" height="13" rx="4" fill="#fff" ' + ink + "/>" +
        '<path d="M-28 -21h34" stroke="#26304d" stroke-width="3" stroke-linecap="round" opacity=".6"/>';
    } else if (kind === "bot") {
      g += '<path d="M0 -42v10" ' + ink + '/><circle cx="0" cy="-45" r="5" fill="#ea580c" ' + ink + "/>" +
        '<rect x="-34" y="-32" width="68" height="54" rx="16" fill="' + fill + '" ' + ink + "/>" +
        '<circle cx="-13" cy="-8" r="6" fill="#26304d"/><circle cx="13" cy="-8" r="6" fill="#26304d"/>' +
        '<path d="M-13 9a15 10 0 0 0 26 0" fill="none" ' + ink + "/>" +
        '<rect x="-42" y="-16" width="8" height="20" rx="4" fill="' + shade + '" ' + ink + "/>" +
        '<rect x="34" y="-16" width="8" height="20" rx="4" fill="' + shade + '" ' + ink + "/>";
    } else if (kind === "phone") {
      g += '<rect x="-24" y="-42" width="48" height="82" rx="12" fill="' + fill + '" ' + ink + "/>" +
        '<rect x="-17" y="-32" width="34" height="52" rx="6" fill="#fff" ' + ink + ' opacity=".95"/>' +
        '<path d="M-11 -20h22M-11 -9h15" stroke="#26304d" stroke-width="3" stroke-linecap="round" opacity=".55"/>' +
        '<circle cx="0" cy="30" r="4" fill="#26304d"/>';
    } else if (kind === "server") {
      g += '<rect x="-36" y="-34" width="72" height="26" rx="9" fill="' + fill + '" ' + ink + "/>" +
        '<rect x="-36" y="-4" width="72" height="26" rx="9" fill="' + shade + '" ' + ink + "/>" +
        '<rect x="-36" y="26" width="72" height="14" rx="7" fill="' + fill + '" ' + ink + "/>" +
        '<circle cx="-24" cy="-21" r="4" fill="#15803d"/><circle cx="-24" cy="9" r="4" fill="#ea580c"/>' +
        '<path d="M-12 -21h34M-12 9h34" stroke="#26304d" stroke-width="3" stroke-linecap="round" opacity=".5"/>';
    } else if (kind === "queue") {
      g += '<rect x="-40" y="-26" width="24" height="52" rx="9" fill="' + shade + '" ' + ink + "/>" +
        '<rect x="-12" y="-26" width="24" height="52" rx="9" fill="' + fill + '" ' + ink + "/>" +
        '<rect x="16" y="-26" width="24" height="52" rx="9" fill="#fff" ' + ink + "/>" +
        '<path d="M-32 -10h8M-4 -10h8M24 -10h8M-32 4h8M-4 4h8" stroke="#26304d" stroke-width="3" stroke-linecap="round" opacity=".55"/>';
    } else if (kind === "cache") {
      g += '<path d="M6 -40 L-26 8 H-4 L-10 40 L28 -10 H4Z" fill="' + fill + '" ' + ink + "/>" +
        '<circle cx="26" cy="-28" r="13" fill="#fff" ' + ink + "/>" +
        '<path d="m20 -28 4.5 4.5L33 -32" fill="none" stroke="#15803d" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>';
    } else {
      g += '<path d="M6 -38 L-22 6 H-2 L-8 38 L26 -8 H4Z" fill="' + fill + '" ' + ink + "/>";
    }
    return g + "</g>";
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
  function focusNode(node, idx, role) {
    var kind = nodeKind(node[0]);
    var f = KIND_FILLS[kind] || NODE_PASTELS[idx % NODE_PASTELS.length];
    return '<figure class="focus-node ' + role + '" data-node="' + idx + '">' +
      '<svg class="focus-art" viewBox="-62 -64 124 128" aria-hidden="true">' +
      '<ellipse class="node-shadow" cx="0" cy="52" rx="44" ry="8"/>' +
      nodeArt(kind, 0, -4, 1.34, f[0], f[1]) + "</svg>" +
      '<figcaption><b class="focus-name">' + esc(node[0]) + '</b>' +
      '<span class="focus-sub">' + esc(node[1]) + "</span></figcaption></figure>";
  }
  function detailCardHTML(lesson, active) {
    var set = DETAIL_CARDS[lesson.archetype] || DETAIL_CARDS.system;
    var card = active === 0 ? set[0] : (set[Math.min(active, set.length - 1)] || set[0]);
    return '<div class="focus-detail" aria-hidden="true"><span class="focus-detail-title">' +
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
  function diagramSVG(lesson, activeStep) {
    var a = archetypeOf(lesson);
    var active = Math.max(0, Math.min(activeStep, a.nodes.length - 2));
    var source = a.nodes[active], target = a.nodes[active + 1];
    var minimap = '<ol class="focus-minimap" aria-hidden="true">' + a.nodes.map(function (n, i) {
      var cls = i < active ? "done" : (i === active || i === active + 1 ? "current" : "");
      return '<li class="' + cls + '"><span class="mini-dot"></span>' +
        '<span class="mini-label">' + esc(n[0]) + "</span></li>";
    }).join("") + "</ol>";
    var pair = PACKET_TRANSFORM[lesson.archetype] ||
      [PACKET_LABELS[lesson.archetype] || "request", PACKET_LABELS[lesson.archetype] || "request"];
    var pillW = Math.min(200, Math.max(pair[0].length, pair[1].length) * 8.6 + 44);
    var trail = "";
    for (var t = 0; t < 3; t++) {
      trail += '<circle class="packet-trail" data-token r="' + (7 - t * 1.8) + '" cx="-60" cy="-60" opacity="' + (0.5 - t * 0.14) + '">' +
        '<animateMotion dur="1.7s" repeatCount="indefinite" begin="' + (0.12 + t * 0.14) + 's">' +
        '<mpath href="#scene-edge-' + active + '"/></animateMotion></circle>';
    }
    /* packet: outer g travels the path (never rotated); inner g offsets the
       pill below the connector, clear of the detail card above the target */
    var connector = '<div class="focus-connector"><svg viewBox="0 0 320 190" aria-hidden="true">' +
      '<defs><marker id="focus-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
      '<path d="M0 0L10 5L0 10z" fill="var(--primary)"/></marker></defs>' +
      '<path class="edge active focus-edge" id="scene-edge-' + active + '" data-edge="' + active +
      '" data-active="1" marker-end="url(#focus-arrow)" d="M10 96 Q160 16 306 96"/>' +
      trail +
      '<g class="packet-pill" data-packet data-label-before="' + esc(pair[0]) +
      '" data-label-after="' + esc(pair[1]) + '" transform="translate(-80 -80)"><g transform="translate(0 36)">' +
      '<rect x="' + (-pillW / 2) + '" y="-19" width="' + pillW + '" height="38" rx="19"/>' +
      '<circle cx="' + (-pillW / 2 + 18) + '" cy="0" r="5" fill="#fff"/>' +
      '<text data-packet-label x="9" y="6" text-anchor="middle">' + esc(pair[0]) + "</text></g></g></svg></div>";
    return '<div class="stage-focus" role="img" aria-label="Scene diagram: ' +
      esc(source[0]) + " hands off to " + esc(target[0]) + '">' + minimap +
      '<div class="focus-grid">' +
      '<div class="focus-side source"><div class="speech-bubble-html">' +
      esc(BUBBLE_TEXT[lesson.archetype] || "\u201cHere is the request\u201d") + "</div>" +
      focusNode(source, active, "source") + "</div>" +
      connector +
      '<div class="focus-side target">' + detailCardHTML(lesson, active) +
      focusNode(target, active + 1, "target") + "</div>" +
      "</div></div>";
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
  function metricCards(lesson, stepIdx) {
    var set = METRICS[lesson.archetype] || METRICS.system;
    return set.map(function (m, i) {
      var grow = [1, 0.35, -0.08, 0.05][i % 4];
      var val = m[1] * (1 + grow * stepIdx * 0.6);
      if (m[1] === 0) val = stepIdx * (i === 1 ? 1 : 24);
      var decimalMetric = /COST|LOSS|ERRORS|QUALITY|STORAGE|GPU/.test(m[0]) && Math.abs(val) < 100;
      var shown = decimalMetric ? (Math.round(val * 10) / 10).toString()
        : Math.round(val).toLocaleString("en-US");
      return '<div class="metric-card"><span>' + m[0] + '</span><b data-metric="' + val +
        '" data-suffix="' + esc(m[2]) + '">' + shown + esc(m[2]) + "</b></div>";
    }).join("");
  }
  function heroDiagram() {
    var nodes = [["User", "a goal", "person"], ["Agent", "plans + acts", "bot"], ["Answer", "grounded", "chat"]];
    var pos = [[108, 168], [300, 132], [492, 168]], edges = "", boxes = "";
    var pathD = "M108 168 Q204 96 300 132 Q396 96 492 168";
    edges = '<path class="hd-edge" d="M108 168 Q204 96 300 132"/>' +
      '<path class="hd-edge" d="M300 132 Q396 96 492 168"/>';
    nodes.forEach(function (n, i) {
      var f = KIND_FILLS[n[2]] || NODE_PASTELS[i % NODE_PASTELS.length];
      boxes += '<g class="hd-node"><ellipse class="node-shadow" cx="' + pos[i][0] + '" cy="' + (pos[i][1] + 96) + '" rx="72" ry="12"/>' +
        nodeArt(n[2], pos[i][0], pos[i][1], 2.05, f[0], f[1]) +
        '<text class="hd-name" x="' + pos[i][0] + '" y="' + (pos[i][1] + 138) + '" text-anchor="middle">' + n[0] + "</text>" +
        '<text class="sub" x="' + pos[i][0] + '" y="' + (pos[i][1] + 164) + '" text-anchor="middle">' + n[1] + "</text></g>";
    });
    var packet = '<path id="hd-path" d="' + pathD + '" fill="none" stroke="none"/>' +
      '<g class="hd-packet-pill"><rect x="-48" y="-18" width="96" height="36" rx="18"/>' +
      '<circle cx="-31" cy="0" r="5" fill="#fff"/><text x="7" y="6" text-anchor="middle">request</text>' +
      '<animateMotion dur="5.5s" repeatCount="indefinite" rotate="0"><mpath href="#hd-path"/></animateMotion></g>';
    return '<svg viewBox="0 0 600 372" role="img" aria-label="Diagram of a request moving from user through an agent to a grounded answer">' +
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
    { name: "Prompt engineering", controls: "Shapes the instruction the model receives: role, constraints and what done looks like.",
      breaks: "Without it, every run interprets the task differently and quality becomes luck.",
      lessons: ["anatomy-of-a-strong-prompt"] },
    { name: "Context engineering", controls: "Decides what the model can see: retrieved evidence, history, tool results \u2014 and what gets cut first.",
      breaks: "Without it, the agent re-reads the same file four times and still misses the one fact that mattered.",
      lessons: ["context-budgets-what-to-include", "context-windows-and-their-limits"] },
    { name: "Harness engineering", controls: "Builds the machinery around the call: tool schemas, permissions, retries, limits and traces.",
      breaks: "Without it, the demo works and production fails silently on the first odd response.",
      lessons: ["designing-a-tool-schema", "guardrails-for-agent-actions"] },
    { name: "Loop engineering", controls: "Makes work improve through feedback: run, check against a pass bar, correct, run again.",
      breaks: "Without it, you are the reviewer \u2014 fixing the same class of mistake by hand, every day.",
      lessons: ["the-agent-loop-think-act-observe", "agent-evaluation-harnesses"] },
    { name: "Graph engineering", controls: "Coordinates many agents: what runs in parallel, what waits, and where a human still decides.",
      breaks: "Without it, twenty agents run at once and the work is still sequential \u2014 at twenty times the cost.",
      lessons: ["multi-agent-handoffs", "human-in-the-loop-approvals"] }
  ];
  function fiveLayersSection() {
    return '<section class="block five-layers"><div class="section-head"><div>' +
      "<h2>The Five Layers path</h2><p>Agent engineering stacks: each layer fixes what the one below it cannot. " +
      "Work through them in order, or jump to the layer where your system hurts.</p></div></div>" +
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
  function coreSection() {
    if (!CORE_ORDER.length) return "";
    var doneCore = CORE_ORDER.filter(function (id) { return isDone(id); }).length;
    var SHORT_TRACK = { "Advanced AI: Engineering, Agents & Security": "Advanced AI",
      "AI Agents & LLMs": "Agents & LLMs", "AIOps & MLOps": "AIOps & MLOps", "System Design": "System Design" };
    return '<section class="block core-section"><div class="section-head"><div>' +
      "<h2>Start here: " + CORE_ORDER.length + " core lessons</h2>" +
      "<p>The most important ideas in the whole course, in learning order. " +
      "Finish these and the rest will make sense. " + doneCore + " of " + CORE_ORDER.length + " done \u2014 " +
      (doneCore === 0 ? "start with number 1, it takes minutes." :
       doneCore === CORE_ORDER.length ? "all core lessons complete. Outstanding." :
       "keep going, you are building the real mental model.") + "</p></div></div>" +
      '<ol class="core-grid">' + CORE_ORDER.map(function (id, i) {
        var l = BY_ID[id];
        return '<li class="core-item' + (isDone(id) ? " done" : "") + '">' +
          '<span class="core-num">' + (isDone(id) ? "\u2713" : i + 1) + "</span>" +
          '<a class="core-title" href="#/lesson/' + esc(id) + '">' + esc(l.title) + "</a>" +
          '<span class="core-meta">' + esc(SHORT_TRACK[l.trackName] || l.trackName) + " \u00b7 " + l.minutes + " min</span></li>";
      }).join("") + "</ol></section>";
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
      '<div class="wrap"><section class="dashboard card"><div class="hero-two" id="hero-two" aria-hidden="true"></div><div class="dash-ring">' +
      '<svg width="128" height="128" viewBox="0 0 128 128" role="img" aria-label="Overall progress ' + pct + ' percent">' +
      '<defs><linearGradient id="dashGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f7df9"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>' +
      '<circle class="ring track" cx="64" cy="64" r="52" fill="none" stroke-width="11"/>' +
      '<circle class="ring fill" cx="64" cy="64" r="52" fill="none" stroke-width="11" stroke-dasharray="' + circ +
      '" stroke-dashoffset="' + (circ * (1 - pct / 100)) + '"/>' +
      '<text x="64" y="72" text-anchor="middle" font-size="26" font-weight="800" fill="var(--text)">' + pct + "%</text></svg>" +
      '<span class="muted small">of ' + LESSONS.length + " lessons complete</span></div>" +
      '<div class="dash-main"><div class="hero-brand-row"><img class="hero-logo" src="icon.svg?v=20261229d" alt="" width="44" height="44"><span class="free-badge">Free forever \u00b7 No sign-up \u00b7 No paywall</span></div>' +
      "<h1>See how AI systems really work, <span class=\"grad-text\">layer by layer.</span></h1>" +
      '<p class="lede">Animated diagrams, narrated scenes and quick checks across four tracks: ' +
      "advanced AI engineering, agents and security; the friendly on-ramp to agents and LLMs; AIOps & MLOps for running it all; and system design at scale.</p>" +
      '<div class="stat-chips">' +
      '<span class="stat-chip"><b data-ticker="' + done.length + '">' + done.length + "</b> completed</span>" +
      '<span class="stat-chip"><b data-ticker="' + inProgressLessons().length + '">' + inProgressLessons().length + "</b> in progress</span>" +
      '<span class="stat-chip"><b data-ticker="' + state.bookmarks.filter(function (id) { return BY_ID[id]; }).length + '">' +
      state.bookmarks.filter(function (id) { return BY_ID[id]; }).length + "</b> bookmarked</span>" +
      '<span class="stat-chip"><b data-ticker="' + studyMins + '">' + studyMins + "</b> study minutes</span></div>" +
      '<div class="hero-ctas"><a class="btn btn-primary" href="#/lesson/' + esc(next.id) + '">' +
      (done.length || state.lastLesson ? "Continue: " : "Start: ") + esc(next.title) + "</a>" +
      '<a class="btn" href="#/lessons">Browse lessons</a></div></div>' +
      '<div class="dash-diagram"><div class="hero-lume" id="hero-lume" aria-hidden="true"></div>' + heroDiagram() +
      '<p class="hd-caption">Every lesson is a living diagram: packets move, scenes narrate, you check understanding.</p></div></section>' +

      coreSection() +
      '<section class="block"><div class="section-head"><div><h2>Learning tracks</h2>' +
      "<p>Four structured paths \u2014 go deep, start friendly, learn to operate, or design at scale. All " + LESSONS.length + " lessons are free, forever.</p></div></div>" +
      '<div class="bento">' + TRACKS.map(function (t, i) { return trackCard(t, i === 0); }).join("") +
      '<div class="card bento-stat"><b><span data-ticker="' + LESSONS.length + '">' + LESSONS.length + "</span> lessons</b><p>" + TRACKS.length +
      " tracks \u00b7 ~" + Math.round(TOTAL_MINUTES / 60) + ' hours of guided, narrated scenes.</p>' +
      '<a class="btn btn-sm" href="#/lessons">Browse the catalog</a></div></div></section>' +

      fiveLayersSection() +
      '<section class="block"><div class="home-search search-box">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.8-3.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<input id="home-q" type="search" placeholder="Search lessons" aria-label="Search lessons"></div></section>' +

      '<section class="block"><div class="section-head"><div><h2>Modules</h2>' +
      '<p id="mod-track-name">' + esc(selTrack.name) + '</p></div><div class="track-tabs" role="tablist" aria-label="Choose track">' +
      TRACKS.map(function (t) {
        return '<button type="button" role="tab" data-track-tab="' + esc(t.id) + '" aria-selected="' +
          (t.id === selTrack.id) + '" class="track-tab' + (t.id === selTrack.id ? " on" : "") + '">' + esc(t.name) + "</button>";
      }).join("") + '</div></div><div class="grid grid-2" id="module-grid">' +
      selTrack.modules.map(function (m, i) { return moduleCard(selTrack, m, i); }).join("") + "</div></section>" +

      '<section class="block"><div class="section-head"><div><h2>Popular lessons</h2>' +
      "<p>Start with the ideas practitioners reach for most.</p></div>" +
      '<a class="btn btn-sm" href="#/lessons">Full catalog</a></div>' +
      '<div class="grid grid-3">' + featured.map(lessonCard).join("") + "</div></section>" +
      '<section class="block" style="padding-bottom:20px"><div class="section-head"><div><h2>How Layers works</h2></div></div>' +
      '<div class="grid grid-3">' +
      howCard("Watch the flow", "Each of the " + LESSONS.length + " lessons animates the real path a request takes through the system, one highlighted scene at a time.",
        '<path d="M4 5h16v11H4zM2 20h20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m10 8 5 2.5-5 2.5Z" fill="currentColor"/>') +
      howCard("Hear each scene", "Guided narration reads every scene aloud while the diagram moves \u2014 pause, replay or read the captions instead.",
        '<path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>') +
      howCard("Check understanding", "A short quiz, key takeaways and progress tracking close every lesson, so knowledge sticks.",
        '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="m8 12.5 2.7 2.7L16.5 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>') +
      "</div></section></div>";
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
    function bindViewAll() {
      app.querySelectorAll("[data-view-all]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var card = btn.closest(".module-card");
          var open = card.classList.toggle("expanded");
          btn.setAttribute("aria-expanded", open);
          btn.textContent = open ? "Show less" : "View all " + card.querySelectorAll(".mod-row").length + " lessons";
        });
      });
    }
    bindViewAll();
  }
  function howCard(title, text, icon, tile) {
    return '<div class="card how-card"><div class="how-icon mod-tile mod-tile-' + (tile || 0) + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + icon +
      "</svg></div><h3>" + title + "</h3><p>" + text + "</p></div>";
  }
  function viewTracks() {
    app.innerHTML = '<div class="wrap"><div class="page-head">' +
      "<h1>Learning tracks</h1><p>" + TRACKS.length + " tracks, " + LESSONS.length +
      " lessons. Follow a track end to end, or dip into the exact layer you need.</p></div>" +
      '<section class="block"><div class="grid grid-2">' + TRACKS.map(function (t) { return trackCard(t); }).join("") + "</div></section></div>";
  }
  function viewTrack(id) {
    var track = TRACK_BY_ID[id];
    if (!track) return viewNotFound();
    var p = trackProgress(track);
    app.innerHTML = '<div class="wrap"><div class="page-head">' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/tracks">Tracks</a> / ' + esc(track.name) + "</nav>" +
      '<div class="track-top" style="margin-top:14px"><span class="track-tile tile-' + esc(track.tile || "lavender") + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true">' + (TRACK_ICONS[track.icon] || TRACK_ICONS.spark) + "</svg></span>" +
      (track.badge ? '<span class="new-badge">' + esc(track.badge) + "</span>" : "") + "</div>" +
      "<h1>" + esc(track.name) + "</h1><p>" + esc(track.description) + "</p>" +
      '<div class="meta-row" style="margin:16px 0 6px"><span class="chip">' + track.modules.length + ' modules</span>' +
      '<span class="chip">' + p.total + ' lessons</span><span class="chip">' + p.done + ' completed</span>' +
      '<span class="chip">' + p.pct + '%</span></div>' +
      '<div class="progress-bar" style="max-width:420px"><i style="width:' + p.pct + '%"></i></div></div>' +
      '<section class="block"><div class="grid grid-2">' +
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
      "<h1>All lessons</h1><p>Search " + LESSONS.length + " visual lessons across " + TRACKS.length + " tracks.</p></div>" +
      '<div class="filters"><div class="search-box combobox">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.8-3.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<input id="f-q" type="search" role="combobox" aria-expanded="false" aria-controls="f-listbox" aria-autocomplete="list" ' +
      'placeholder="Search lessons" value="' + esc(q) + '" aria-label="Search lessons">' +
      '<ul class="listbox" id="f-listbox" role="listbox" aria-label="Matching lessons" hidden></ul></div>' +
      '<select id="f-sort" aria-label="Sort lessons">' +
      [["curriculum", "Curriculum order"], ["az", "A\u2013Z"], ["shortest", "Shortest first"]].map(function (o) {
        return '<option value="' + o[0] + '"' + (o[0] === sort ? " selected" : "") + ">" + o[1] + "</option>";
      }).join("") + "</select></div>" +
      '<div class="chip-row" role="group" aria-label="Filter by track">' +
      chip("track", "", "All tracks", !trackId) +
      TRACKS.map(function (t) { return chip("track", t.id, t.name, t.id === trackId); }).join("") + "</div>" +
      '<div class="chip-row" role="group" aria-label="Filter by level">' +
      chip("level", "", "All levels", !level) +
      ["Beginner", "Intermediate", "Advanced"].map(function (lv) { return chip("level", lv, lv, lv === level); }).join("") +
      "</div>" +
      '<p class="muted small" id="f-count" role="status"></p><div id="f-results"></div></div>';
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
      document.getElementById("f-count").textContent = list.length + (list.length === 1 ? " lesson" : " lessons") + " found";
      document.getElementById("f-results").innerHTML = list.length
        ? '<div class="grid grid-3">' + list.map(lessonCard).join("") + "</div>"
        : '<div class="empty"><h3>No lessons match</h3><p>Nothing fits that search and filter combination yet.</p>' +
          '<button class="btn btn-sm" id="f-clear" type="button">Clear search and filters</button></div>';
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
    clearTimeout(player.timer); cancelAnimationFrame(player.raf);
    if (player.elapsedTimer) clearInterval(player.elapsedTimer);
    if (player.phaseTimerCleanup) player.phaseTimerCleanup();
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
      TRACKS.slice().sort(function (a, b) {
        return (b.id === current.trackId) - (a.id === current.trackId);
      }).map(function (t) {
        return '<div class="outline-track"><div class="outline-track-name"><span class="track-tile sm tile-' +
          esc(t.tile || "lavender") + '"><svg viewBox="0 0 24 24" aria-hidden="true">' +
          (TRACK_ICONS[t.icon] || TRACK_ICONS.spark) + "</svg></span><span>" + esc(t.name) + "</span>" +
          (t.badge ? '<span class="new-badge">' + esc(t.badge) + "</span>" : "") + "</div>" +
          t.modules.map(function (mod, mi) { return { mod: mod, mi: mi }; })
          .sort(function (a, b) {
            var cur = function (x) { return t.id === current.trackId && x.mod.title === current.moduleTitle; };
            return cur(b) - cur(a);
          }).map(function (entry) { var mod = entry.mod, mi = entry.mi;
            var isCurrentModule = current.trackId === t.id && current.moduleTitle === mod.title;
            var modDone = mod.lessons.filter(function (l) { return isDone(l.id); }).length;
            return '<details class="outline-module"' + (isCurrentModule ? " open" : "") + "><summary>" +
              '<span class="outline-mod-tile mod-tile-' + (mi % 6) + '">' + String(mi + 1).padStart(2, "0") + "</span>" +
              '<span class="outline-mod-title">' + esc(mod.title) +
              (mod.badge ? ' <span class="new-badge sm">' + esc(mod.badge) + "</span>" : "") + "</span>" +
              '<span class="outline-mod-count">' + modDone + "/" + mod.lessons.length + " complete</span></summary>" +
              mod.lessons.map(function (l) {
                var full = BY_ID[l.id];
                return '<a class="outline-lesson' + (l.id === current.id ? " current" : "") +
                  '" data-outline-title="' + esc(full.title.toLowerCase()) + '" href="#/lesson/' + esc(l.id) + '"' +
                  (l.id === current.id ? ' aria-current="page"' : "") + ">" +
                  '<span class="check-badge sm' + (isDone(l.id) ? " done" : "") + '" aria-hidden="true">' + ICON.check + "</span>" +
                  "<span>" + esc(full.title) + " " + coreBadge(full) + " " + newBadge(full) + '</span><span class="outline-mins">' + full.minutes + "m</span></a>";
              }).join("") + "</details>";
          }).join("") + "</div>";
      }).join("");
  }
  function sceneShortLabel(st) {
    var map = { "SETUP": "Setup", "ANALOGY": "Analogy", "FLOW": "Flow", "EXAMPLE": "Example",
      "FAILURE MODES": "Failure", "GUARDRAILS": "Guardrails", "PRODUCTION": "Production", "RECAP": "Recap" };
    return map[st.kind] || (st.kind ? st.kind.charAt(0) + st.kind.slice(1).toLowerCase() : "Scene");
  }
  function viewLesson(id) {
    var lesson = BY_ID[id];
    if (!lesson) return viewNotFound();
    state.lastLesson = lesson.id; save();
    var steps = lessonSteps(lesson), quiz = lessonQuiz(lesson);
    var prev = LESSONS[lesson.order - 1], next = LESSONS[lesson.order + 1];
    var canSpeak = "speechSynthesis" in window;
    player = { lesson: lesson, steps: steps, step: 0, playing: false, speed: 1, timer: null, raf: null, speaking: false, narrateAll: false };

    var seen = seenScenes(lesson.id);
    app.innerHTML = '<div class="wrap wrap-wide"><div class="lesson-head">' +
      '<div class="lesson-head-main"><span class="eyebrow module-eyebrow-pill">' + esc(lesson.moduleTitle) + "</span>" +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/tracks">Tracks</a> / <a href="#/track/' +
      esc(lesson.trackId) + '">' + esc(lesson.trackName) + "</a> / " + esc(lesson.moduleTitle) + "</nav>" +
      "<h1>" + esc(lesson.title) + "</h1><p>" + esc(lesson.blurb) + "</p>" +
      '<p class="prereq">' + (lesson.prevInModule && BY_ID[lesson.prevInModule]
        ? 'Before this: <a href="#/lesson/' + esc(lesson.prevInModule) + '">' + esc(BY_ID[lesson.prevInModule].title) + "</a>"
        : "Good starting point \u2014 no lesson needed before this one.") +
      " \u00b7 " + esc(lesson.level) + " \u00b7 Free forever</p></div>" +
      '<div class="lesson-head-pills">' + chips(lesson) +
      '<span class="chip" id="lesson-progress-chip">' + seen.length + "/" + steps.length + ' scenes seen</span></div></div>' +

      '<div class="player-shell">' +
      '<aside class="outline card" aria-label="Course outline">' + outlineHTML(lesson) + "</aside>" +

      '<div class="player-center"><div class="stage card" id="stage-card">' +
      '<div class="stage-head"><div class="stage-head-main">' +
      '<span class="scene-eyebrow" id="scene-eyebrow">SETUP</span>' +
      '<span class="scene-of" id="scene-of"></span>' +
      '<h2 class="scene-title" id="scene-title"></h2></div>' +
      '<div class="metric-cards" id="metric-cards" aria-hidden="true"></div></div>' +
      '<p class="sr-only" id="scene-announcer" aria-live="polite"></p>' +
      '<div class="stage-canvas"><div id="stage-diagram">' + diagramSVG(lesson, 0) + "</div>" +
      '<div class="caption-bar" id="caption-line"' + (state.captions ? "" : " hidden") +
      ' aria-live="polite"><span class="thinking-pill" id="thinking-pill">' +
      '<span class="spinner" aria-hidden="true"></span><span class="thinking-label" id="thinking-label">Ready</span></span>' +
      '<p id="step-text"></p></div></div>' +
      '<div class="stage-footer"><span class="legend"><span class="legend-dot"></span>Live flow \u2014 packet follows the active connector</span>' +
      '<span class="stage-hint"><kbd>Space</kbd> play/pause \u00b7 <kbd>\u2190</kbd><kbd>\u2192</kbd> scenes</span></div>' +
      '<span class="step-label" id="step-label" hidden></span>' +
      '<div class="segments" id="segments" role="tablist" aria-label="Lesson scenes">' +
      steps.map(function (st, i) {
        return '<button type="button" class="segment" data-step="' + i + '" role="tab" aria-label="Scene ' +
          (i + 1) + ": " + esc(st.title) + '"><span class="segment-circle"><svg viewBox="0 0 24 24" aria-hidden="true">' +
          MODULE_ICONS[i % MODULE_ICONS.length] + '</svg><span class="segment-check">' + ICON.check + "</span></span>" +
          '<span class="segment-label" title="' + esc(st.title) + '">' + (i + 1) + ". " +
          esc(sceneShortLabel(st)) + "</span></button>";
      }).join("") + "</div>" +
      '<div class="controls transport">' +
      '<button class="ctrl-btn" id="btn-restart" type="button" aria-label="Restart lesson">\u21ba Restart</button>' +
      '<button class="ctrl-btn" id="btn-prev-step" type="button" aria-label="Previous scene">' + ICON.prev + "</button>" +
      '<button class="ctrl-btn primary" id="btn-play" type="button" aria-label="Play or pause the guided lesson">' +
      ICON.play + "<span>Play lesson</span></button>" +
      '<button class="ctrl-btn" id="btn-next-step" type="button" aria-label="Next scene">' + ICON.next + "</button>" +
      '<span class="scene-count" id="scene-count"></span>' +
      '<label class="small muted speed-label">Speed <select id="speed" aria-label="Playback speed">' +
      '<option value="0.75">0.75\u00d7</option><option value="1" selected>1\u00d7</option><option value="1.5">1.5\u00d7</option><option value="2">2\u00d7</option></select></label></div>' +
      '<div class="controls-secondary">' +
      '<button class="ctrl-btn chip-btn" id="btn-captions" type="button" aria-pressed="' + !!state.captions + '">Captions</button>' +
      '<button class="ctrl-btn chip-btn" id="btn-fullscreen" type="button">Fullscreen</button>' +
      '<button class="ctrl-btn chip-btn" id="btn-listen" type="button" ' + (canSpeak ? "" : "disabled") + ">" + ICON.voice + "<span>Listen to lesson</span></button>" +
      '<button class="ctrl-btn chip-btn" id="btn-voice-pause" type="button" disabled>' + ICON.pause + "<span>Pause voice</span></button>" +
      '<button class="ctrl-btn chip-btn" id="btn-voice-stop" type="button" disabled>' + ICON.stop + "<span>Stop</span></button>" +
      (canSpeak ? '<span class="voice-note">Guided narration uses your browser\u2019s built-in voice.</span>'
                : '<span class="voice-note">Narration is not available in this browser \u2014 captions and the Scenes tab have every step.</span>') +
      "</div></div>" +

      '<div class="lesson-actions">' +
      '<button class="btn ' + (isDone(lesson.id) ? "" : "btn-primary") + '" id="btn-complete" type="button" aria-pressed="' + isDone(lesson.id) + '">' +
      (isDone(lesson.id) ? "Completed \u2713 \u2014 undo" : "Mark complete") + "</button>" +
      '<button class="btn" data-bookmark="' + esc(lesson.id) + '" type="button" aria-pressed="' + isBookmarked(lesson.id) + '">' +
      (isBookmarked(lesson.id) ? "Bookmarked" : "Bookmark lesson") + "</button>" +
      '<button class="btn" id="btn-video-script" type="button">Download video script (JSON)</button>' +
      '<span class="muted small" style="align-self:center">Shortcuts: <kbd>Space</kbd> play/pause \u00b7 <kbd>\u2190</kbd><kbd>\u2192</kbd> scenes</span></div>' +

      '<div class="card panel" style="margin-top:18px"><h3>Check your understanding</h3><div id="quiz">' +
      quiz.map(function (q, qi) {
        return '<div class="quiz-q" data-q="' + qi + '"><p><span class="status-dot" aria-hidden="true"></span>' +
          (qi + 1) + ". " + esc(q.question) + ' <span class="status-tag" hidden></span></p><div class="quiz-opts">' +
          q.options.map(function (opt, oi) {
            return '<button type="button" class="quiz-opt" data-q="' + qi + '" data-opt="' + oi + '">' + esc(opt) + "</button>";
          }).join("") + '</div><p class="quiz-feedback" hidden></p></div>';
      }).join("") + '</div><p class="quiz-score" id="quiz-score" role="status"></p></div></div>' +

      '<aside class="rail card"><div class="rail-tabs" role="tablist" aria-label="Lesson panel">' +
      '<button type="button" role="tab" data-rail-tab="explain" aria-selected="true" class="rail-tab on">Explain</button>' +
      '<button type="button" role="tab" data-rail-tab="scenes" aria-selected="false" class="rail-tab">Scenes \u00b7 ' + steps.length + "</button>" +
      '<button type="button" role="tab" data-rail-tab="ask" aria-selected="false" class="rail-tab" aria-label="Explain simply">Simply</button></div>' +
      '<div class="rail-pane" data-rail-pane="explain">' +
      '<div class="tool-head"><span class="scene-eyebrow" id="explain-eyebrow">SETUP</span>' +
      '<button type="button" class="copy-btn" id="btn-copy-explain" aria-label="Copy this explanation">Copy</button></div>' +
      '<h3 class="explain-headline" id="explain-title"></h3>' +
      '<div class="explain-body" id="explain-text"></div>' +
      '<div class="key-idea" id="key-idea"><span id="key-idea-label">KEY IDEA</span><p id="key-idea-text"></p></div>' +
      '<h4 class="you-will-head">WHAT CHANGED IN THIS SCENE</h4><ul class="changed-list" id="changed-list"></ul>' +
      '<h4 class="you-will-head">IN THIS LESSON YOU WILL</h4><ol class="you-will">' +
      steps.slice(1, 6).map(function (st) { return "<li>" + esc(st.title) + "</li>"; }).join("") + "</ol>" +
      '<div class="explain-nav"><button type="button" class="ctrl-btn" id="btn-explain-prev">' + ICON.prev + " Previous scene</button>" +
      '<button type="button" class="ctrl-btn primary" id="btn-explain-next">Next scene ' + ICON.next + "</button></div>" +
      '<div class="progress-bar explain-progress"><i id="explain-progress-bar"></i></div>' +
      '<p class="muted small" id="explain-seen"></p>' +
      '<p class="kbd-hints"><kbd>Space</kbd> pause/play \u00b7 <kbd>\u2190</kbd> <kbd>\u2192</kbd> scenes</p></div>' +
      '<div class="rail-pane" data-rail-pane="scenes" hidden><ol class="step-list" id="step-list">' +
      steps.map(function (st, i) {
        return '<li class="tool-row" data-row="' + i + '"><button type="button" class="tool-summary" data-step="' + i +
          '" aria-expanded="false"><span class="status-dot" aria-hidden="true"></span><b>' + (i + 1) + "</b>" +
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
          '<p class="muted small">Free forever. No account, no paywall \u2014 this panel works offline in your browser.</p>';
      })() +
      "</div></aside></div>" +

      '<nav class="prev-next" aria-label="Lesson navigation">' +
      (prev ? '<a href="#/lesson/' + esc(prev.id) + '"><span>Previous lesson</span><b>' + esc(prev.title) + "</b></a>" : "<span></span>") +
      (next ? '<a class="next" href="#/lesson/' + esc(next.id) + '"><span>Next lesson</span><b>' + esc(next.title) + "</b></a>" : "<span></span>") +
      "</nav></div>";

    /* --- player behaviour --- */
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var PHASES = ["Listening", "Thinking", "Speaking"], phaseIdx = 0, phaseTimer = null;
    function setPhase(label, settled) {
      var pill = document.getElementById("thinking-pill");
      var lab = document.getElementById("thinking-label");
      if (!pill || !lab) return;
      pill.classList.toggle("settled", !!settled);
      lab.textContent = settled ? "\u2713 " + label : label + "\u2026";
    }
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
      if (!player || !player.playing) return;
      var row = app.querySelector("#step-list .tool-row.on .tool-elapsed");
      if (row && player.sceneStartedAt) {
        row.textContent = ((Date.now() - player.sceneStartedAt) / 1000).toFixed(1) + "s";
      }
    }, 200);
    function swapPacketLabel(packet, delayMs) {
      var label = packet.querySelector("[data-packet-label]");
      var after = packet.getAttribute("data-label-after");
      if (!label || !after) return;
      clearTimeout(player.labelTimer);
      player.labelTimer = setTimeout(function () {
        if (!document.body.contains(packet)) return;
        label.textContent = after;
        packet.classList.add("transformed");
      }, delayMs);
    }
    function animatePacket() {
      cancelAnimationFrame(player.raf);
      clearTimeout(player.labelTimer);
      var path = app.querySelector('[data-edge][data-active]');
      var packet = app.querySelector("[data-packet]");
      if (!path || !packet) return;
      if (window.__layersDiagram && window.__layersDiagram({
        path: path, packet: packet, speed: player.speed,
        playing: player.playing, reduced: reduced,
        tokens: app.querySelectorAll("[data-token]"),
        nodes: app.querySelectorAll(".focus-node")
      })) { swapPacketLabel(packet, (850 / player.speed)); return; }
      var len = path.getTotalLength();
      var trails = app.querySelectorAll("[data-token]");
      function place(t) {
        var pt = path.getPointAtLength(Math.max(0, Math.min(1, t)) * len);
        packet.setAttribute("transform", "translate(" + pt.x + " " + pt.y + ")");
        trails.forEach(function (tok, i) {
          tok.querySelectorAll("animateMotion").forEach(function (m) { m.remove(); });
          var back = path.getPointAtLength(Math.max(0, t - 0.045 * (i + 1)) * len);
          tok.setAttribute("cx", back.x); tok.setAttribute("cy", back.y);
        });
      }
      if (reduced) { place(0.5); swapPacketLabel(packet, 0); return; }
      swapPacketLabel(packet, 850 / player.speed);
      var start = performance.now(), dur = 1700 / player.speed;
      function frame(now) {
        if (!player) return;
        var t = Math.min(1, (now - start) / dur);
        var eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        place(eased);
        if (t < 1) player.raf = requestAnimationFrame(frame);
      }
      player.raf = requestAnimationFrame(frame);
    }
    function animateMetrics() {
      app.querySelectorAll("#metric-cards [data-metric]").forEach(function (el) {
        var target = parseFloat(el.getAttribute("data-metric")) || 0;
        var suffix = el.getAttribute("data-suffix") || "";
        var fmt = function (v) {
          var decimal = /¢|\$|TB/.test(suffix) || (Math.abs(target) < 10 && target % 1 !== 0);
          return (decimal ? (Math.round(v * 10) / 10).toString()
            : Math.round(v).toLocaleString("en-US")) + suffix;
        };
        if (reduced) { el.textContent = fmt(target); return; }
        var start = performance.now(), from = target * 0.55;
        (function tick(now) {
          var t = Math.min(1, (now - start) / 650);
          el.textContent = fmt(from + (target - from) * (1 - Math.pow(1 - t, 3)));
          if (t < 1 && document.body.contains(el)) requestAnimationFrame(tick);
        })(start);
      });
    }
    function renderStep() {
      var s = steps[player.step];
      markSceneSeen(lesson.id, player.step);
      document.getElementById("stage-diagram").innerHTML = diagramSVG(lesson, s.diagram == null ? player.step : s.diagram);
      document.getElementById("step-label").textContent =
        "Scene " + (player.step + 1) + " of " + steps.length + " \u2014 " + s.title;
      document.getElementById("step-text").textContent = s.text;
      document.getElementById("scene-count").textContent = "Scene " + (player.step + 1) + " of " + steps.length;
      document.getElementById("explain-title").textContent = s.title;
      document.getElementById("scene-eyebrow").textContent = s.kind || "FLOW";
      document.getElementById("explain-eyebrow").textContent = s.kind || "FLOW";
      document.getElementById("scene-of").textContent = "Scene " + (player.step + 1) + " of " + steps.length;
      document.getElementById("scene-title").textContent = s.title;
      var ann = document.getElementById("scene-announcer");
      if (ann) ann.textContent = "Scene " + (player.step + 1) + " of " + steps.length + ": " + s.title;
      document.getElementById("metric-cards").innerHTML = metricCards(lesson, player.step);
      animateMetrics();
      var sentences = s.text.split(/(?<=\.)\s+/);
      var mid = Math.max(1, Math.ceil(sentences.length / 2));
      var boldTerms = function (txt) {
        var out = esc(txt);
        archetypeOf(lesson).nodes.forEach(function (n) {
          out = out.split(esc(n[0])).join("<b>" + esc(n[0]) + "</b>");
        });
        return out;
      };
      document.getElementById("explain-text").innerHTML =
        "<p>" + glossify(sentences.slice(0, mid).join(" ")) + "</p>" +
        (sentences.length > mid ? "<p>" + glossify(sentences.slice(mid).join(" ")) + "</p>" : "");
      var isTip = player.step % 2 === 1;
      var keyIdea = document.getElementById("key-idea");
      keyIdea.classList.toggle("tip", isTip);
      document.getElementById("key-idea-label").innerHTML =
        isTip ? "\u2713 TIP" : "KEY IDEA";
      var fl = flagship(lesson);
      document.getElementById("key-idea-text").textContent = fl
        ? (isTip ? fl.tip : fl.keyIdea)
        : lessonTakeaways(lesson)[Math.min(player.step, 3)];
      var arch = archetypeOf(lesson);
      var flowIdx = Math.max(0, Math.min(s.diagram == null ? player.step : s.diagram, arch.nodes.length - 2));
      var changed = [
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
      document.getElementById("explain-seen").textContent =
        seenCount + " of " + steps.length + " scenes seen";
      document.getElementById("btn-explain-prev").disabled = player.step === 0;
      document.getElementById("btn-explain-next").disabled = player.step === steps.length - 1;
      var seenNow = seenScenes(lesson.id);
      document.getElementById("lesson-progress-chip").textContent =
        seenNow.length + "/" + steps.length + " scenes seen";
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
      });
      player.sceneStartedAt = Date.now();
      setPhase(player.playing ? "Speaking" : "Ready", false);
      document.getElementById("btn-prev-step").disabled = player.step === 0;
      document.getElementById("btn-next-step").disabled = player.step === steps.length - 1;
      animatePacket();
    }
    function setPlaying(on) {
      player.playing = on;
      if (on) { player.sceneStartedAt = Date.now(); setPhase("Listening", false); startPhaseCycle(); }
      else { stopPhaseCycle(); setPhase(player.step === steps.length - 1 ? "Lesson complete" : "Paused", true); }
      var btn = document.getElementById("btn-play");
      btn.innerHTML = (on ? ICON.pause : ICON.play) + "<span>" + (on ? "Pause" : "Play lesson") + "</span>";
      clearTimeout(player.timer);
      if (on && canSpeak) {
        if (speechSynthesis.paused) { speechSynthesis.resume(); voiceUI(); }
        else { player.narrateAll = true; speechSynthesis.cancel(); speakStep(player.step); }
      } else if (!on && canSpeak && speechSynthesis.speaking && !speechSynthesis.paused) {
        speechSynthesis.pause(); setTimeout(voiceUI, 60);
      } else if (on) scheduleAdvance();
    }
    function scheduleAdvance() {
      clearTimeout(player.timer);
      player.timer = setTimeout(function () {
        if (!player || !player.playing) return;
        if (player.step < steps.length - 1) { player.step++; renderStep(); scheduleAdvance(); }
        else setPlaying(false);
      }, 4600 / player.speed);
    }
    function goStep(i) {
      player.step = Math.max(0, Math.min(steps.length - 1, i));
      renderStep();
      if (player.playing && !player.narrateAll) scheduleAdvance();
    }
    document.getElementById("btn-play").addEventListener("click", function () {
      if (!player.playing && player.step === steps.length - 1) player.step = 0, renderStep();
      setPlaying(!player.playing);
    });
    document.getElementById("btn-prev-step").addEventListener("click", function () { goStep(player.step - 1); });
    document.getElementById("btn-next-step").addEventListener("click", function () { goStep(player.step + 1); });
    document.getElementById("btn-explain-prev").addEventListener("click", function () { goStep(player.step - 1); });
    document.getElementById("btn-explain-next").addEventListener("click", function () { goStep(player.step + 1); });
    var outlineQ = document.getElementById("outline-q");
    if (outlineQ) outlineQ.addEventListener("input", function () {
      var q = outlineQ.value.trim().toLowerCase();
      app.querySelectorAll(".outline-lesson").forEach(function (a) {
        var hit = !q || (a.getAttribute("data-outline-title") || "").indexOf(q) >= 0;
        a.style.display = hit ? "" : "none";
        if (q && hit) { var d = a.closest("details"); if (d) d.open = true; }
      });
    });
    document.getElementById("speed").addEventListener("change", function (e) {
      player.speed = parseFloat(e.target.value) || 1; animatePacket();
      if (player.playing) scheduleAdvance();
    });
    app.querySelectorAll("[data-step]").forEach(function (el) {
      el.addEventListener("click", function () {
        if (player.narrateAll && canSpeak) { player.narrateAll = false; speechSynthesis.cancel(); voiceUI(); }
        goStep(parseInt(el.getAttribute("data-step"), 10));
      });
    });
    document.getElementById("btn-restart").addEventListener("click", function () {
      if (canSpeak) speechSynthesis.cancel();
      player.narrateAll = false; goStep(0); setPlaying(true);
    });
    document.getElementById("btn-captions").addEventListener("click", function () {
      state.captions = !state.captions; save();
      document.getElementById("caption-line").hidden = !state.captions;
      this.setAttribute("aria-pressed", !!state.captions);
    });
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
      });
    });

    /* narration */
    var listenBtn = document.getElementById("btn-listen"),
        pauseBtn = document.getElementById("btn-voice-pause"),
        stopBtn = document.getElementById("btn-voice-stop");
    function voiceUI() {
      var active = canSpeak && (speechSynthesis.speaking || speechSynthesis.paused);
      pauseBtn.disabled = !active; stopBtn.disabled = !active;
      pauseBtn.innerHTML = ICON.pause + "<span>" + (canSpeak && speechSynthesis.paused ? "Resume voice" : "Pause voice") + "</span>";
      listenBtn.querySelector("span").textContent = active ? "Restart narration" : "Listen to lesson";
    }
    function speakStep(i) {
      if (!canSpeak || !player) return;
      goStep(i);
      var utter = new SpeechSynthesisUtterance(
        "Step " + (i + 1) + ". " + steps[i].title.replace("\u2192", "to") + ". " + steps[i].text);
      utter.rate = player.speed;
      utter.onend = function () {
        if (!player || !player.narrateAll) { voiceUI(); return; }
        if (i < steps.length - 1) speakStep(i + 1);
        else { player.narrateAll = false; if (player.playing) setPlaying(false); voiceUI(); }
      };
      utter.onerror = function () { if (player) player.narrateAll = false; voiceUI(); };
      speechSynthesis.speak(utter); voiceUI();
    }
    if (canSpeak) {
      listenBtn.addEventListener("click", function () {
        speechSynthesis.cancel(); player.narrateAll = true;
        player.playing = true;
        document.getElementById("btn-play").innerHTML = ICON.pause + "<span>Pause</span>";
        speakStep(player.step);
      });
      pauseBtn.addEventListener("click", function () {
        if (speechSynthesis.paused) speechSynthesis.resume(); else speechSynthesis.pause();
        setTimeout(voiceUI, 60);
      });
      stopBtn.addEventListener("click", function () {
        player.narrateAll = false; speechSynthesis.cancel(); voiceUI();
      });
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

    /* complete + quiz */
    document.getElementById("btn-complete").addEventListener("click", function () {
      toggleIn(state.completed, lesson.id);
      var doneNow = isDone(lesson.id), btn = document.getElementById("btn-complete");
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
        app.querySelectorAll('.quiz-opt[data-q="' + qi + '"]').forEach(function (b, i) {
          b.disabled = true;
          if (i === q.answer) b.classList.add("correct");
          else if (i === oi) b.classList.add("wrong");
        });
        var qEl = app.querySelector('.quiz-q[data-q="' + qi + '"]');
        qEl.classList.add("answered");
        qEl.querySelector(".status-dot").classList.add(right ? "done" : "wrong");
        var tag = qEl.querySelector(".status-tag");
        tag.hidden = false;
        tag.textContent = right ? "Correct" : "Not quite";
        tag.classList.add(right ? "ok" : "bad");
        var fb = qEl.querySelector(".quiz-feedback");
        fb.hidden = false;
        fb.textContent = (right ? "Correct. " : "Not quite. ") + q.why;
        var doneCount = Object.keys(answered).length;
        document.getElementById("quiz-score").textContent =
          "Score: " + correctCount + " / " + quiz.length + (doneCount === quiz.length
            ? (correctCount === quiz.length ? " — perfect. Mark the lesson complete when ready." : " — revisit the steps above, then try the next lesson.")
            : "");
        if (doneCount === quiz.length) { state.quiz[lesson.id] = correctCount; save(); }
      });
    });
    renderStep();
    /* keep the current lesson visible inside the outline pane (not the page) */
    requestAnimationFrame(function () {
      var outline = app.querySelector(".outline");
      var cur = app.querySelector(".outline-lesson.current");
      if (outline && cur) outline.scrollTop = Math.max(0, cur.offsetTop - outline.clientHeight / 2);
    });
  }

  function viewProgress() {
    var done = state.completed.filter(function (id) { return BY_ID[id]; });
    var pct = LESSONS.length ? Math.round(done.length / LESSONS.length * 100) : 0;
    var circumference = 2 * Math.PI * 62;
    var bookmarked = state.bookmarks.map(function (id) { return BY_ID[id]; }).filter(Boolean);
    var last = state.lastLesson && BY_ID[state.lastLesson];
    app.innerHTML = '<div class="wrap"><div class="page-head">' +
      "<h1>My Progress</h1><p>Progress is stored only in this browser \u2014 no account needed, free forever. " +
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
        : '<div class="empty"><h3>No bookmarks yet</h3><p>Tap the bookmark icon on any lesson to save it here.</p>' +
          '<a class="btn btn-sm" href="#/lessons">Browse lessons</a></div>') + "</section>" +
      '<section class="block" style="padding-bottom:16px"><div class="card"><h3 style="margin-top:0">Reset progress</h3>' +
      '<p class="muted">Clear completed lessons, bookmarks and quiz scores stored in this browser.</p>' +
      '<button class="btn" id="btn-reset" type="button" style="color:var(--red)">Reset all progress</button></div></section></div>';
    document.getElementById("btn-reset").addEventListener("click", function () {
      if (!window.confirm("Reset all Layers progress in this browser? This cannot be undone.")) return;
      state.completed = []; state.bookmarks = []; state.quiz = {}; state.seen = {}; state.lastLesson = null;
      save(); route();
    });
  }
  function viewNotFound() {
    app.innerHTML = '<div class="wrap"><div class="page-head"><h1>Page not found</h1>' +
      "<p>That layer does not exist yet. The lesson may have moved, or the link has a typo.</p>" +
      '<p style="margin-top:18px"><a class="btn btn-primary" href="#/">Back home</a> ' +
      '<a class="btn" href="#/lessons">Browse all ' + LESSONS.length + ' free lessons</a></p></div></div>';
  }

  /* ---------- routing & chrome ---------- */
  function setNav(name) {
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === name);
    });
  }
  function route(keepScroll) {
    stopPlayer();
    var raw = location.hash.replace(/^#/, "") || "/";
    var parts = raw.split("?");
    var path = parts[0], params = new URLSearchParams(parts[1] || "");
    var seg = path.split("/").filter(Boolean);
    if (seg.length === 0) { setNav("home"); viewHome(); }
    else if (seg[0] === "tracks") { setNav("tracks"); viewTracks(); }
    else if (seg[0] === "track" && seg[1]) { setNav("tracks"); viewTrack(decodeURIComponent(seg[1])); }
    else if (seg[0] === "lessons") { setNav("lessons"); viewLessons(params); }
    else if (seg[0] === "lesson" && seg[1]) { setNav("lessons"); viewLesson(decodeURIComponent(seg[1])); }
    else if (seg[0] === "progress") { setNav("progress"); viewProgress(); }
    else { setNav(""); viewNotFound(); }
    if (!keepScroll) window.scrollTo(0, 0);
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
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Motion (UI) + Anime.js (diagram engine), CDN with fallback ----------
     Motion: motion@12.40.0 · Anime.js: animejs@4.3.6 (both MIT, jsDelivr ESM).
     Initial hidden states are set from JS only after Motion loads; if either
     CDN fails (offline, file://) the site stays fully visible and functional
     with the CSS reveal / getPointAtLength fallbacks. */
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MotionLib = null, AnimeLib = null, libsSettled = false;
  var diagramTimeline = null, heroTimeline = null;
  var EASE_OUT = [0.22, 0.61, 0.36, 1];

  function stopTimeline(tl) {
    if (!tl) return;
    try { tl.pause(); } catch (e) {}
    try { if (tl.cancel) tl.cancel(); } catch (e) {}
  }
  window.__layersStopDiagram = function () {
    stopTimeline(diagramTimeline); diagramTimeline = null;
    stopTimeline(heroTimeline); heroTimeline = null;
  };
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (diagramTimeline) try { diagramTimeline.pause(); } catch (e) {}
      if (heroTimeline) try { heroTimeline.pause(); } catch (e) {}
    } else {
      if (heroTimeline) try { heroTimeline.play(); } catch (e) {}
      if (diagramTimeline && player && player.playing) try { diagramTimeline.play(); } catch (e) {}
    }
  });

  /* Anime.js: packet + token chips along the scene path, connector draw-on,
     node pulse — one timeline per scene. Returns false to use the fallback. */
  window.__layersDiagram = function (opts) {
    if (!AnimeLib || opts.reduced || !AnimeLib.svg) return false;
    try {
      stopTimeline(diagramTimeline);
      var dur = 1700 / (opts.speed || 1);
      var tl = AnimeLib.createTimeline({ defaults: { ease: "inOutQuad" } });
      var drawable = AnimeLib.svg.createDrawable(opts.path);
      tl.add(drawable, { draw: ["0 0", "0 1"], duration: Math.min(700, dur) }, 0);
      var mp = AnimeLib.svg.createMotionPath(opts.path);
      opts.packet.removeAttribute("transform");
      var packetAnim = { duration: dur, ease: "inOutQuad" };
      Object.keys(mp).forEach(function (k) { if (k !== "rotate") packetAnim[k] = mp[k]; });
      tl.add(opts.packet, packetAnim, 0);
      if (opts.tokens && opts.tokens.length) {
        opts.tokens.forEach(function (tok) {
          tok.querySelectorAll("animateMotion").forEach(function (m) { m.remove(); });
          tok.setAttribute("cx", 0); tok.setAttribute("cy", 0);
        });
        var tokenAnim = { duration: dur, ease: "inOutQuad",
          delay: AnimeLib.stagger ? AnimeLib.stagger(160) : 0 };
        Object.keys(mp).forEach(function (k) { tokenAnim[k] = mp[k]; });
        tl.add(opts.tokens, tokenAnim, 0);
      }
      if (opts.nodes && opts.nodes.length) {
        tl.add(opts.nodes, { scale: [1, 1.045, 1], duration: 520, ease: "outQuad",
          delay: AnimeLib.stagger ? AnimeLib.stagger(90) : 0 }, 0);
      }
      diagramTimeline = tl;
      if (!opts.playing && tl.seek) { try { tl.seek(tl.duration); tl.pause(); } catch (e) {} }
      return true;
    } catch (e) { return false; }
  };

  function heroAnime() {
    if (!AnimeLib || REDUCED || !AnimeLib.svg) return;
    var packets = app.querySelectorAll(".hd-packet");
    if (!packets.length) return;
    try {
      stopTimeline(heroTimeline);
      var tl = AnimeLib.createTimeline({ loop: true });
      packets.forEach(function (pkt, i) {
        var edge = document.getElementById("hd-edge-" + i);
        if (!edge) return;
        pkt.querySelectorAll("animateMotion").forEach(function (m) { m.remove(); });
        pkt.setAttribute("cx", 0); pkt.setAttribute("cy", 0);
        var mp = AnimeLib.svg.createMotionPath(edge);
        var anim = { duration: 2600 + i * 350, delay: i * 550, ease: "inOutQuad" };
        Object.keys(mp).forEach(function (k) { anim[k] = mp[k]; });
        tl.add(pkt, anim, 0);
      });
      heroTimeline = tl;
    } catch (e) { /* SMIL fallback already in markup */ }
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
      var obj = { v: 0 };
      animate(obj, { v: target }, { duration: 0.7, ease: EASE_OUT,
        onUpdate: function () { el.textContent = Math.round(obj.v); } });
    });
    /* card stagger-in on inView (50ms) */
    var cards = Array.prototype.slice.call(
      root.querySelectorAll(".track-card, .module-card, .lesson-card, .how-card, .bento-stat"))
      .filter(function (el) { return !el.dataset.motionDone; });
    cards.forEach(function (el, i) {
      el.dataset.motionDone = "1";
      el.style.opacity = "0"; el.style.transform = "translateY(16px)";
      var play = function () {
        animate(el, { opacity: [0, 1], y: [16, 0] },
          { duration: 0.2, delay: (i % 8) * 0.05, ease: EASE_OUT });
      };
      if (inView) {
        var stop = inView(el, function () { play(); if (stop) stop(); }, { amount: 0.08 });
        /* safety: never leave a card hidden */
        setTimeout(function () { if (el.style.opacity === "0") play(); }, 1600);
      } else play();
    });
    /* progress bars + ring animate to value */
    root.querySelectorAll(".progress-bar > i").forEach(function (bar) {
      if (bar.dataset.motionDone) return;
      bar.dataset.motionDone = "1";
      animate(bar, { scaleX: [0, 1] }, { duration: 0.45, ease: EASE_OUT });
    });
    root.querySelectorAll(".ring.fill").forEach(function (ring) {
      if (ring.dataset.motionDone) return;
      ring.dataset.motionDone = "1";
      var circ = parseFloat(ring.getAttribute("stroke-dasharray")) || 0;
      var target = parseFloat(ring.getAttribute("stroke-dashoffset")) || 0;
      if (!circ) return;
      var obj = { v: circ };
      ring.setAttribute("stroke-dashoffset", circ);
      animate(obj, { v: target }, { duration: 0.6, ease: EASE_OUT,
        onUpdate: function () { ring.setAttribute("stroke-dashoffset", obj.v); } });
    });
  }
  window.__layersEnhance = function (root) { motionEnhance(root || document); };
  window.__layersCrossfade = function (el) {
    if (!MotionLib || REDUCED || !MotionLib.animate) {
      el.classList.remove("crossfade"); void el.offsetWidth; el.classList.add("crossfade");
      return;
    }
    MotionLib.animate(el, { opacity: [0, 1], y: [8, 0] }, { duration: 0.15, ease: EASE_OUT });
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


  /* Two.js (jonobr1/two.js, MIT) generative hero contour field.
     Canvas behind the dashboard; pauses offscreen/hidden; reduced-motion
     draws one static frame; any failure leaves the mesh/dot-grid hero. */
  var TwoLib = null, twoInstance = null, twoObserver = null;
  function stopTwo() {
    if (twoInstance) { try { twoInstance.pause(); twoInstance.clear(); } catch (e) {} twoInstance = null; }
    if (twoObserver) { twoObserver.disconnect(); twoObserver = null; }
  }
  function initHeroTwo() {
    var host = document.getElementById("hero-two");
    if (!host || !TwoLib || twoInstance) return;
    try {
      var W = 1320, H = 460;
      var two = new TwoLib({ type: TwoLib.Types.canvas, width: W, height: H, autostart: false });
      two.appendTo(host);
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      var colors = dark ? ["#60a5fa", "#a78bfa", "#2dd4bf", "#fb923c"]
                        : ["#2563eb", "#7c3aed", "#0f766e", "#ea580c"];
      var lines = [];
      for (var li = 0; li < 7; li++) {
        var pts = [];
        for (var x = -40; x <= W + 40; x += 55) pts.push(new TwoLib.Anchor(x, 0));
        var path = two.makePath(pts, false, true);
        path.noFill(); path.stroke = colors[li % colors.length];
        path.linewidth = 1.6; path.opacity = 0.16 + (li % 3) * 0.05;
        lines.push({ path: path, base: 60 + li * 56, amp: 16 + li * 4, phase: li * 0.9 });
      }
      var draw = function (t) {
        lines.forEach(function (line) {
          line.path.vertices.forEach(function (v, vi) {
            v.y = line.base + Math.sin(vi * 0.55 + line.phase + t * 0.00045) * line.amp
              + Math.cos(vi * 0.23 - t * 0.0003) * line.amp * 0.5;
          });
        });
        two.update();
      };
      twoInstance = two;
      if (REDUCED) { draw(1200); return; }
      var raf = null, visible = true;
      var loop = function (now) { draw(now || 0); if (visible && !document.hidden) raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
      two.__layersStop = function () { cancelAnimationFrame(raf); };
      if ("IntersectionObserver" in window) {
        twoObserver = new IntersectionObserver(function (entries) {
          visible = entries[0].isIntersecting;
          if (visible && !document.hidden) raf = requestAnimationFrame(loop);
        });
        twoObserver.observe(host);
      }
      document.addEventListener("visibilitychange", function onVis() {
        if (!twoInstance) { document.removeEventListener("visibilitychange", onVis); return; }
        if (!document.hidden && visible) raf = requestAnimationFrame(loop);
      });
    } catch (e) { stopTwo(); }
  }
  /* Lume (lume/lume, MIT, alpha) 3D stacked slabs — guarded, idle-loaded,
     desktop only, never blocks interaction; the SVG hero diagram remains
     the fallback and Lume only overlays if a WebGL canvas actually appears.
     NOTE: element names verified against the pinned bundle; attribute API
     not browser-verified in this environment. */
  var lumeTried = false;
  function initHeroLume() {
    var host = document.getElementById("hero-lume");
    if (!host || lumeTried || REDUCED || window.innerWidth < 900) return;
    if (!/^https?:$/.test(location.protocol)) return;
    lumeTried = true;
    var start = function () {
      import("https://cdn.jsdelivr.net/npm/lume@0.3.0-alpha.46/+esm").then(function (mod) {
        if (!document.body.contains(host) || !mod.defineElements) return;
        mod.defineElements();
        var colors = ["#7c3aed", "#2563eb", "#0f766e", "#ea580c", "#db2777"];
        var slabs = colors.map(function (c, i) {
          return '<lume-box size="230 24 160" position="0 ' + ((i - 2) * 44) + ' 0" color="' + c +
            '" opacity="0.88"></lume-box>';
        }).join("");
        host.innerHTML = '<lume-scene webgl><lume-ambient-light intensity="0.9"></lume-ambient-light>' +
          '<lume-point-light position="220 260 320" intensity="0.9"></lume-point-light>' +
          '<lume-node id="lume-stack" rotation="-16 34 0">' + slabs + "</lume-node></lume-scene>";
        setTimeout(function () {
          if (!host.querySelector("canvas")) { host.innerHTML = ""; return; }
          host.classList.add("on");
          var stack = host.querySelector("#lume-stack");
          var dash = host.closest(".dashboard");
          if (stack && dash) dash.addEventListener("pointermove", function (e) {
            var r = dash.getBoundingClientRect();
            var dx = (e.clientX - r.left) / r.width - 0.5;
            var dy = (e.clientY - r.top) / r.height - 0.5;
            try { stack.setAttribute("rotation", (-16 + dy * 10) + " " + (34 + dx * 16) + " 0"); } catch (err) {}
          });
        }, 1800);
      }).catch(function () { /* fallback diagram stays */ });
    };
    if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 3000 });
    else setTimeout(start, 2500);
  }
  function loadAnimLibs() {
    if (!/^https?:$/.test(location.protocol)) { libsSettled = true; return; }
    /* reduced-motion: only Two.js loads, for one static hero frame */
    var imports = REDUCED
      ? [Promise.reject(new Error("reduced")), Promise.reject(new Error("reduced")),
         import("https://cdn.jsdelivr.net/npm/two.js@0.8.26/+esm")]
      : [import("https://cdn.jsdelivr.net/npm/motion@12.40.0/+esm"),
         import("https://cdn.jsdelivr.net/npm/animejs@4.3.6/+esm"),
         import("https://cdn.jsdelivr.net/npm/two.js@0.8.26/+esm")];
    Promise.allSettled(imports).then(function (results) {
      if (results[0].status === "fulfilled") MotionLib = results[0].value;
      if (results[1].status === "fulfilled") AnimeLib = results[1].value;
      if (results[2].status === "fulfilled") TwoLib = results[2].value.default || results[2].value;
      libsSettled = true;
      if (MotionLib) motionEnhance(document); else fallbackReveal();
      heroAnime(); initHeroTwo(); initHeroLume();
    }).catch(function () { libsSettled = true; fallbackReveal(); });
  }

  var baseRoute = route;
  route = function (keepScroll) {
    window.__layersStopDiagram();
    if (twoInstance && twoInstance.__layersStop) twoInstance.__layersStop();
    stopTwo();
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
    heroAnime(); initHeroTwo(); initHeroLume();
  };
  if (!LESSONS.length) {
    app.innerHTML = '<div class="wrap"><div class="page-head"><h1>Lessons could not load</h1>' +
      "<p>The course data did not arrive. Check your connection and refresh \u2014 Layers is free and needs no account.</p></div></div>";
  }
  window.addEventListener("hashchange", function () { route(); });
  route();
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline is a bonus, never a blocker */ });
    });
  }
  loadAnimLibs();
})();
