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

  /* ---------- state ---------- */
  var KEY = "layers-state-v1";
  var state = { completed: [], bookmarks: [], theme: "dark", lastLesson: null, quiz: {} };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* fresh start */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function isDone(id) { return state.completed.indexOf(id) >= 0; }
  function isBookmarked(id) { return state.bookmarks.indexOf(id) >= 0; }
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
  function chips(l) {
    return '<span class="chip level-' + esc(l.level) + '">' + esc(l.level) + '</span>' +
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
      '<div class="grow"><h4><a href="#/lesson/' + esc(l.id) + '">' + esc(l.title) + "</a></h4><p>" + esc(l.blurb) + "</p></div>" +
      '<span class="chip level-' + esc(l.level) + '">' + esc(l.level) + '</span><span class="chip">' + l.minutes + " min</span>" +
      bookmarkBtn(l) + "</div>";
  }
  function trackProgress(track) {
    var done = track.lessons.filter(function (l) { return isDone(l.id); }).length;
    return { done: done, total: track.lessons.length, pct: track.lessons.length ? Math.round(done / track.lessons.length * 100) : 0 };
  }
  function trackCard(track) {
    var p = trackProgress(track);
    var mins = track.lessons.reduce(function (s, l) { return s + l.minutes; }, 0);
    return '<a class="card track-card" style="--track-color:' + esc(track.color) + '" href="#/track/' + esc(track.id) + '">' +
      "<h3>" + esc(track.name) + "</h3><p>" + esc(track.description) + "</p>" +
      '<div class="progress-bar" role="progressbar" aria-valuenow="' + p.pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(track.name) + ' progress"><i style="width:' + p.pct + '%"></i></div>' +
      '<div class="meta-row" style="margin-top:10px"><span>' + p.done + "/" + p.total + " lessons</span><span>·</span><span>~" +
      Math.round(mins / 60 * 10) / 10 + " hrs</span><span style=\"margin-left:auto\">" + p.pct + "%</span></div></a>";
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
    pipeline: { nodes: [["Sources", "apps + events"], ["Ingestion", "batch / stream"], ["Transform", "clean + shape"], ["Storage", "lake / warehouse"], ["Quality", "checks + contracts"], ["Consumers", "BI / ML / apps"]],
      steps: ["Data for \u201c{lesson}\u201d originates in source systems that were never designed with your pipeline in mind.",
        "Ingestion moves it — batch for volume, streaming for freshness — while handling late, duplicate and malformed records.",
        "Transforms clean, join and shape raw data into models consumers can actually use, with schemas enforced early.",
        "Storage choices — lake, warehouse, lakehouse — trade cost, query speed and governance against each other.",
        "Quality checks and data contracts guard the boundary, so consumers trust what they read and breakage is caught at the source."] }
  };
  function archetypeOf(lesson) { return ARCHETYPES[lesson.archetype] || ARCHETYPES.agent; }
  function lessonSteps(lesson) {
    var a = archetypeOf(lesson);
    return a.steps.map(function (text, i) {
      return {
        title: a.nodes[i][0] + " \u2192 " + a.nodes[i + 1][0],
        text: text.replace("{lesson}", lesson.title),
        from: i, to: i + 1
      };
    });
  }
  function lessonTakeaways(lesson) {
    var a = archetypeOf(lesson), names = a.nodes.map(function (n) { return n[0]; });
    return [
      "In \u201c" + lesson.title + "\u201d, work flows " + names.join(" \u2192 ") + " — know which layer owns each decision.",
      "Most failures start at a boundary: validate inputs where " + names[1] + " hands off to " + names[2] + ", not after the fact.",
      "Observe every step. If you cannot see what " + names[3] + " received and returned, you cannot debug it in production.",
      "Design the fallback before you need it: what happens when " + names[4] + " is slow, wrong or unavailable?"
    ];
  }
  function lessonQuiz(lesson) {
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
      q("What is the main focus of \u201c" + lesson.title + "\u201d?",
        "Understanding " + lesson.title + " and how it behaves inside a real system",
        others.map(function (o) { return "Mastering " + o.title + " instead"; }),
        "This lesson is about " + lesson.title + " in the " + lesson.trackName + " track.", seed + 1),
      q("In the diagram, where does the flow begin?",
        nodeNames[0], wrongNodes,
        "The flow starts at " + nodeNames[0] + " and moves through " + nodeNames.join(", ") + ".", seed + 2),
      q("Which practice keeps this kind of system reliable in production?",
        practices[0], practices.slice(1),
        "Boundaries are where failures enter — validate there, and keep permissions and logging outside the model's discretion.", seed + 3)
    ];
  }

  /* ---------- diagram rendering ---------- */
  var NODE_POS = [[135, 88], [400, 88], [665, 88], [665, 262], [400, 262], [135, 262]];
  function diagramSVG(lesson, activeStep) {
    var a = archetypeOf(lesson), edges = "", nodes = "";
    for (var i = 0; i < a.nodes.length - 1; i++) {
      var p1 = NODE_POS[i], p2 = NODE_POS[i + 1];
      var mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2 + (p1[1] === p2[1] ? -26 : 0);
      edges += '<path class="edge' + (i === activeStep ? " active" : "") + '" data-edge="' + i +
        '" d="M' + p1[0] + " " + p1[1] + " Q" + mx + " " + my + " " + p2[0] + " " + p2[1] + '"/>';
    }
    a.nodes.forEach(function (n, i) {
      var p = NODE_POS[i];
      var cls = "node" + (i === activeStep || i === activeStep + 1 ? " active" : (i < activeStep ? " done" : ""));
      nodes += '<g class="' + cls + '" data-node="' + i + '"><rect x="' + (p[0] - 88) + '" y="' + (p[1] - 33) +
        '" width="176" height="66" rx="14"/><text x="' + p[0] + '" y="' + (p[1] - 2) + '" text-anchor="middle">' + esc(n[0]) +
        '</text><text class="sub" x="' + p[0] + '" y="' + (p[1] + 17) + '" text-anchor="middle">' + esc(n[1]) + "</text></g>";
    });
    return '<svg viewBox="0 0 800 350" role="img" aria-label="Animated diagram for ' + esc(lesson.title) + '">' +
      edges + nodes + '<circle class="packet" data-packet r="9" cx="-30" cy="-30"/></svg>';
  }
  function heroDiagram() {
    var nodes = [["User", "goal"], ["Agent", "plans"], ["MCP Tool", "acts"], ["Memory", "recalls"], ["Answer", "grounded"]];
    var pos = [[90, 70], [250, 150], [420, 70], [580, 150], [720, 70]], edges = "", packets = "", boxes = "";
    for (var i = 0; i < pos.length - 1; i++) {
      var d = "M" + pos[i][0] + " " + pos[i][1] + " Q" + ((pos[i][0] + pos[i + 1][0]) / 2) + " " +
        (Math.min(pos[i][1], pos[i + 1][1]) - 34) + " " + pos[i + 1][0] + " " + pos[i + 1][1];
      edges += '<path class="hd-edge" id="hd-edge-' + i + '" d="' + d + '"/>';
      packets += '<circle class="hd-packet" r="6"><animateMotion dur="' + (2.6 + i * 0.35) +
        's" repeatCount="indefinite" begin="' + (i * 0.55) + 's"><mpath href="#hd-edge-' + i + '"/></animateMotion></circle>';
    }
    nodes.forEach(function (n, i) {
      boxes += '<g class="hd-node"><rect x="' + (pos[i][0] - 62) + '" y="' + (pos[i][1] - 28) + '" width="124" height="56" rx="13"/>' +
        '<text x="' + pos[i][0] + '" y="' + (pos[i][1] - 1) + '" text-anchor="middle">' + n[0] + "</text>" +
        '<text class="sub" x="' + pos[i][0] + '" y="' + (pos[i][1] + 16) + '" text-anchor="middle">' + n[1] + "</text></g>";
    });
    return '<svg viewBox="0 0 810 220" role="img" aria-label="Diagram of a request moving from user through agent, tool and memory to an answer">' +
      edges + packets + boxes + "</svg>";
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
  function viewHome() {
    var featuredIds = ["the-agent-loop-think-act-observe", "mcp-architecture-host-client-server",
      "hybrid-search-keywords-vectors", "attention-step-by-step", "anomaly-detection-on-telemetry",
      "prompt-injection-attacks"];
    var featured = featuredIds.map(function (id) { return BY_ID[id]; }).filter(Boolean);
    if (featured.length < 6) featured = featured.concat(LESSONS.slice(0, 6 - featured.length));
    var doneCount = state.completed.length;
    app.innerHTML =
      '<div class="wrap"><div class="hero"><div>' +
      '<span class="eyebrow">Free visual course · No sign-up</span>' +
      '<h1>See how AI systems really work, <span class="grad-text">layer by layer.</span></h1>' +
      '<p class="lede">Watch requests, tool calls and tokens move through animated diagrams while each step is explained — ' +
      "from LLM internals and agents to MCP, memory, Azure, AIOps and MLOps.</p>" +
      '<div class="hero-ctas"><a class="btn btn-primary" href="#/lesson/' + esc(LESSONS[0].id) + '">Start learning</a>' +
      '<a class="btn" href="#/lessons">Browse lessons</a></div>' +
      '<div class="hero-stats"><div><b>' + LESSONS.length + "</b><span>Lessons</span></div>" +
      "<div><b>" + TRACKS.length + "</b><span>Tracks</span></div>" +
      "<div><b>~" + Math.round(TOTAL_MINUTES / 60) + " hrs</b><span>Of guided flows</span></div>" +
      (doneCount ? "<div><b>" + doneCount + "</b><span>Completed by you</span></div>" : "") +
      "</div></div>" +
      '<div class="hero-diagram">' + heroDiagram() +
      '<p class="hd-caption">Every lesson is a living diagram: packets move, steps narrate, you check understanding.</p></div></div></div>' +
      continueCard() +
      '<section class="block wrap"><div class="section-head"><div><h2>Learning tracks</h2>' +
      "<p>Structured paths from first principles to production practice.</p></div>" +
      '<a class="btn btn-sm" href="#/tracks">All tracks</a></div>' +
      '<div class="grid grid-3">' + TRACKS.map(trackCard).join("") + "</div></section>" +
      '<section class="block wrap"><div class="section-head"><div><h2>Popular lessons</h2>' +
      "<p>Start with the ideas practitioners reach for most.</p></div>" +
      '<a class="btn btn-sm" href="#/lessons">Full catalog</a></div>' +
      '<div class="grid grid-3">' + featured.map(lessonCard).join("") + "</div></section>" +
      '<section class="block wrap" style="padding-bottom:20px"><div class="section-head"><div><h2>How Layers works</h2></div></div>' +
      '<div class="grid grid-3">' +
      howCard("Watch the flow", "Each lesson animates the real path a request takes through the system, one highlighted step at a time.",
        '<path d="M4 5h16v11H4zM2 20h20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m10 8 5 2.5-5 2.5Z" fill="currentColor"/>') +
      howCard("Hear each step", "Built-in narration reads every step aloud while the diagram moves — pause, replay or read the transcript instead.",
        '<path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>') +
      howCard("Check understanding", "A short quiz, key takeaways and progress tracking close every lesson, so knowledge sticks.",
        '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="m8 12.5 2.7 2.7L16.5 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>') +
      "</div></section>";
  }
  function howCard(title, text, icon) {
    return '<div class="card how-card"><div class="how-icon"><svg viewBox="0 0 24 24" aria-hidden="true">' + icon +
      "</svg></div><h3>" + title + "</h3><p>" + text + "</p></div>";
  }
  function viewTracks() {
    app.innerHTML = '<div class="wrap"><div class="page-head"><span class="eyebrow">Curriculum</span>' +
      "<h1>Learning tracks</h1><p>" + TRACKS.length + " tracks, " + LESSONS.length +
      " lessons. Follow a track end to end, or dip into the exact layer you need.</p></div>" +
      '<section class="block"><div class="grid grid-3">' + TRACKS.map(trackCard).join("") + "</div></section></div>";
  }
  function viewTrack(id) {
    var track = TRACK_BY_ID[id];
    if (!track) return viewNotFound();
    var p = trackProgress(track);
    app.innerHTML = '<div class="wrap"><div class="page-head">' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/tracks">Tracks</a> / ' + esc(track.name) + "</nav>" +
      "<h1>" + esc(track.name) + "</h1><p>" + esc(track.description) + "</p>" +
      '<div class="meta-row" style="margin:16px 0 6px"><span class="chip">' + p.total + ' lessons</span>' +
      '<span class="chip">' + p.done + ' completed</span><span class="chip">' + p.pct + '%</span></div>' +
      '<div class="progress-bar" style="max-width:420px"><i style="width:' + p.pct + '%"></i></div></div>' +
      track.modules.map(function (mod, i) {
        return '<section class="module-block"><h3>Module ' + (i + 1) + ": " + esc(mod.title) + "</h3>" +
          '<p class="muted small">' + mod.lessons.length + " lessons</p>" +
          mod.lessons.map(function (l) { return lessonRow(BY_ID[l.id]); }).join("") + "</section>";
      }).join("") + "</div>";
  }
  function viewLessons(params) {
    var q = params.get("q") || "", trackId = params.get("track") || "", level = params.get("level") || "",
        sort = params.get("sort") || "curriculum";
    app.innerHTML = '<div class="wrap"><div class="page-head"><span class="eyebrow">Catalog</span>' +
      "<h1>All lessons</h1><p>Search " + LESSONS.length + " visual lessons across " + TRACKS.length + " tracks.</p></div>" +
      '<div class="filters"><div class="search-box">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.8-3.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<input id="f-q" type="search" placeholder="Search lessons, topics, tracks\u2026" value="' + esc(q) + '" aria-label="Search lessons"></div>' +
      '<select id="f-track" aria-label="Filter by track"><option value="">All tracks</option>' +
      TRACKS.map(function (t) { return '<option value="' + esc(t.id) + '"' + (t.id === trackId ? " selected" : "") + ">" + esc(t.name) + "</option>"; }).join("") + "</select>" +
      '<select id="f-level" aria-label="Filter by level"><option value="">All levels</option>' +
      ["Beginner", "Intermediate", "Advanced"].map(function (lv) {
        return '<option' + (lv === level ? " selected" : "") + ">" + lv + "</option>";
      }).join("") + "</select>" +
      '<select id="f-sort" aria-label="Sort lessons">' +
      [["curriculum", "Curriculum order"], ["az", "A\u2013Z"], ["shortest", "Shortest first"]].map(function (o) {
        return '<option value="' + o[0] + '"' + (o[0] === sort ? " selected" : "") + ">" + o[1] + "</option>";
      }).join("") + "</select></div>" +
      '<p class="muted small" id="f-count" role="status"></p><div id="f-results"></div></div>';
    function apply() {
      var query = document.getElementById("f-q").value.trim().toLowerCase();
      var tr = document.getElementById("f-track").value, lv = document.getElementById("f-level").value,
          so = document.getElementById("f-sort").value;
      var list = LESSONS.filter(function (l) {
        return (!tr || l.trackId === tr) && (!lv || l.level === lv) &&
          (!query || (l.title + " " + l.blurb + " " + l.trackName + " " + l.moduleTitle).toLowerCase().indexOf(query) >= 0);
      });
      if (so === "az") list.sort(function (a, b) { return a.title.localeCompare(b.title); });
      else if (so === "shortest") list.sort(function (a, b) { return a.minutes - b.minutes || a.order - b.order; });
      else list.sort(function (a, b) { return a.order - b.order; });
      document.getElementById("f-count").textContent = list.length + (list.length === 1 ? " lesson" : " lessons") + " found";
      document.getElementById("f-results").innerHTML = list.length
        ? '<div class="grid grid-3">' + list.map(lessonCard).join("") + "</div>"
        : '<div class="empty"><h3>No lessons match</h3><p>Try a different search term or clear the filters.</p>' +
          '<button class="btn btn-sm" id="f-clear" type="button">Clear filters</button></div>';
      var clear = document.getElementById("f-clear");
      if (clear) clear.addEventListener("click", function () {
        document.getElementById("f-q").value = ""; document.getElementById("f-track").value = "";
        document.getElementById("f-level").value = ""; apply();
      });
      var qs = new URLSearchParams();
      if (query) qs.set("q", query); if (tr) qs.set("track", tr);
      if (lv) qs.set("level", lv); if (so !== "curriculum") qs.set("sort", so);
      history.replaceState(null, "", "#/lessons" + (qs.toString() ? "?" + qs.toString() : ""));
    }
    ["f-q", "f-track", "f-level", "f-sort"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", apply);
      document.getElementById(id).addEventListener("change", apply);
    });
    apply();
    if (window.__layersFocusSearch) {
      window.__layersFocusSearch = false;
      var input = document.getElementById("f-q"); if (input) input.focus();
    }
  }

  /* ---------- lesson player ---------- */
  var player = null;
  function stopPlayer() {
    if (!player) return;
    clearTimeout(player.timer); cancelAnimationFrame(player.raf);
    if (window.speechSynthesis) speechSynthesis.cancel();
    player = null;
  }
  function viewLesson(id) {
    var lesson = BY_ID[id];
    if (!lesson) return viewNotFound();
    state.lastLesson = lesson.id; save();
    var steps = lessonSteps(lesson), quiz = lessonQuiz(lesson);
    var prev = LESSONS[lesson.order - 1], next = LESSONS[lesson.order + 1];
    var canSpeak = "speechSynthesis" in window;
    player = { lesson: lesson, steps: steps, step: 0, playing: false, speed: 1, timer: null, raf: null, speaking: false, narrateAll: false };

    app.innerHTML = '<div class="wrap"><div class="page-head" style="padding-top:34px">' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/tracks">Tracks</a> / <a href="#/track/' +
      esc(lesson.trackId) + '">' + esc(lesson.trackName) + "</a> / " + esc(lesson.moduleTitle) + "</nav>" +
      "<h1>" + esc(lesson.title) + "</h1><p>" + esc(lesson.blurb) + "</p>" +
      '<div class="meta-row" style="margin-top:14px">' + chips(lesson) +
      '<span class="chip">' + esc(lesson.trackName) + '</span><span class="chip">' + esc(lesson.moduleTitle) + "</span></div></div>" +

      '<div class="player-grid"><div><div class="stage"><div id="stage-diagram">' + diagramSVG(lesson, 0) + "</div>" +
      '<div class="controls">' +
      '<button class="ctrl-btn" id="btn-prev-step" type="button" aria-label="Previous step">' + ICON.prev + " Step</button>" +
      '<button class="ctrl-btn primary" id="btn-play" type="button" aria-label="Play or pause the animated flow">' + ICON.play + "<span>Play flow</span></button>" +
      '<button class="ctrl-btn" id="btn-next-step" type="button" aria-label="Next step">Step ' + ICON.next + "</button>" +
      '<label class="small muted">Speed <select id="speed" aria-label="Playback speed" style="padding:7px 9px">' +
      '<option value="0.75">0.75\u00d7</option><option value="1" selected>1\u00d7</option><option value="1.5">1.5\u00d7</option><option value="2">2\u00d7</option></select></label>' +
      '<div class="step-dots" id="step-dots" role="tablist" aria-label="Lesson steps">' +
      steps.map(function (s, i) {
        return '<button type="button" class="step-dot" data-step="' + i + '" aria-label="Go to step ' + (i + 1) + ": " + esc(s.title) + '"></button>';
      }).join("") + "</div></div>" +
      '<div class="narration" aria-live="polite"><span class="step-label" id="step-label"></span><p id="step-text"></p>' +
      '<div class="voice-row">' +
      '<button class="ctrl-btn" id="btn-listen" type="button" ' + (canSpeak ? "" : "disabled") + ">" + ICON.voice + "<span>Listen to lesson</span></button>" +
      '<button class="ctrl-btn" id="btn-voice-pause" type="button" disabled>' + ICON.pause + "<span>Pause voice</span></button>" +
      '<button class="ctrl-btn" id="btn-voice-stop" type="button" disabled>' + ICON.stop + "<span>Stop</span></button>" +
      (canSpeak ? '<span class="voice-note">Narration uses your browser\u2019s built-in voice.</span>'
                : '<span class="voice-note">Narration is not available in this browser — the transcript on the right has every step.</span>') +
      "</div></div></div>" +

      '<div class="lesson-actions">' +
      '<button class="btn ' + (isDone(lesson.id) ? "" : "btn-primary") + '" id="btn-complete" type="button" aria-pressed="' + isDone(lesson.id) + '">' +
      (isDone(lesson.id) ? "Completed \u2713 — undo" : "Mark complete") + "</button>" +
      '<button class="btn" data-bookmark="' + esc(lesson.id) + '" type="button" aria-pressed="' + isBookmarked(lesson.id) + '">' +
      (isBookmarked(lesson.id) ? "Bookmarked" : "Bookmark lesson") + "</button>" +
      '<span class="muted small" style="align-self:center">Shortcuts: <kbd>Space</kbd> play/pause · <kbd>\u2190</kbd><kbd>\u2192</kbd> steps</span></div>' +

      '<div class="card panel" style="margin-top:18px"><h3>Check your understanding</h3><div id="quiz">' +
      quiz.map(function (q, qi) {
        return '<div class="quiz-q" data-q="' + qi + '"><p>' + (qi + 1) + ". " + esc(q.question) + '</p><div class="quiz-opts">' +
          q.options.map(function (opt, oi) {
            return '<button type="button" class="quiz-opt" data-q="' + qi + '" data-opt="' + oi + '">' + esc(opt) + "</button>";
          }).join("") + '</div><p class="quiz-feedback" hidden></p></div>';
      }).join("") + '</div><p class="quiz-score" id="quiz-score" role="status"></p></div></div>' +

      '<aside class="side-panel"><div class="card panel"><h3>Transcript</h3><ol class="step-list" id="step-list">' +
      steps.map(function (s, i) {
        return '<li><button type="button" data-step="' + i + '"><b>' + (i + 1) + "</b><span><strong>" +
          esc(s.title) + "</strong><br>" + esc(s.text) + "</span></button></li>";
      }).join("") + "</ol></div>" +
      '<div class="card panel"><h3>Key takeaways</h3><ul class="takeaways">' +
      lessonTakeaways(lesson).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div></aside></div>" +

      '<nav class="prev-next" aria-label="Lesson navigation">' +
      (prev ? '<a href="#/lesson/' + esc(prev.id) + '"><span>Previous lesson</span><b>' + esc(prev.title) + "</b></a>" : "<span></span>") +
      (next ? '<a class="next" href="#/lesson/' + esc(next.id) + '"><span>Next lesson</span><b>' + esc(next.title) + "</b></a>" : "<span></span>") +
      "</nav></div>";

    /* --- player behaviour --- */
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function animatePacket() {
      cancelAnimationFrame(player.raf);
      var path = app.querySelector('[data-edge="' + player.step + '"]');
      var packet = app.querySelector("[data-packet]");
      if (!path || !packet) return;
      var len = path.getTotalLength();
      if (reduced) {
        var mid = path.getPointAtLength(len / 2);
        packet.setAttribute("cx", mid.x); packet.setAttribute("cy", mid.y); return;
      }
      var start = performance.now(), dur = 1700 / player.speed;
      function frame(now) {
        if (!player) return;
        var t = Math.min(1, (now - start) / dur);
        var eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        var pt = path.getPointAtLength(eased * len);
        packet.setAttribute("cx", pt.x); packet.setAttribute("cy", pt.y);
        if (t < 1) player.raf = requestAnimationFrame(frame);
        else if (player.playing) { /* hold briefly, timer advances */ }
      }
      player.raf = requestAnimationFrame(frame);
    }
    function renderStep() {
      var s = steps[player.step];
      document.getElementById("stage-diagram").innerHTML = diagramSVG(lesson, player.step);
      document.getElementById("step-label").textContent =
        "Step " + (player.step + 1) + " of " + steps.length + " — " + s.title;
      document.getElementById("step-text").textContent = s.text;
      app.querySelectorAll(".step-dot").forEach(function (d, i) {
        d.className = "step-dot" + (i === player.step ? " on" : (i < player.step ? " done" : ""));
      });
      app.querySelectorAll("#step-list button").forEach(function (b, i) {
        b.classList.toggle("on", i === player.step);
        if (i === player.step) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
      document.getElementById("btn-prev-step").disabled = player.step === 0;
      document.getElementById("btn-next-step").disabled = player.step === steps.length - 1;
      animatePacket();
    }
    function setPlaying(on) {
      player.playing = on;
      var btn = document.getElementById("btn-play");
      btn.innerHTML = (on ? ICON.pause : ICON.play) + "<span>" + (on ? "Pause" : "Play flow") + "</span>";
      clearTimeout(player.timer);
      if (on) scheduleAdvance();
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
      if (player.playing) scheduleAdvance();
    }
    document.getElementById("btn-play").addEventListener("click", function () {
      if (!player.playing && player.step === steps.length - 1) player.step = 0, renderStep();
      setPlaying(!player.playing);
    });
    document.getElementById("btn-prev-step").addEventListener("click", function () { goStep(player.step - 1); });
    document.getElementById("btn-next-step").addEventListener("click", function () { goStep(player.step + 1); });
    document.getElementById("speed").addEventListener("change", function (e) {
      player.speed = parseFloat(e.target.value) || 1; animatePacket();
      if (player.playing) scheduleAdvance();
    });
    app.querySelectorAll("[data-step]").forEach(function (el) {
      el.addEventListener("click", function () { goStep(parseInt(el.getAttribute("data-step"), 10)); });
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
        else { player.narrateAll = false; voiceUI(); }
      };
      utter.onerror = function () { if (player) player.narrateAll = false; voiceUI(); };
      speechSynthesis.speak(utter); voiceUI();
    }
    if (canSpeak) {
      listenBtn.addEventListener("click", function () {
        speechSynthesis.cancel(); player.narrateAll = true; setPlaying(false);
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

    /* complete + quiz */
    document.getElementById("btn-complete").addEventListener("click", function () {
      toggleIn(state.completed, lesson.id); route(true);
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
        var fb = app.querySelector('.quiz-q[data-q="' + qi + '"] .quiz-feedback');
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
  }

  function viewProgress() {
    var done = state.completed.filter(function (id) { return BY_ID[id]; });
    var pct = LESSONS.length ? Math.round(done.length / LESSONS.length * 100) : 0;
    var circumference = 2 * Math.PI * 62;
    var bookmarked = state.bookmarks.map(function (id) { return BY_ID[id]; }).filter(Boolean);
    var last = state.lastLesson && BY_ID[state.lastLesson];
    app.innerHTML = '<div class="wrap"><div class="page-head"><span class="eyebrow">Your journey</span>' +
      "<h1>My Progress</h1><p>Progress is stored only in this browser — no account needed.</p></div>" +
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
      '<section class="block"><div class="section-head"><h2>Progress by track</h2></div><div class="grid grid-3">' +
      TRACKS.map(trackCard).join("") + "</div></section>" +
      '<section class="block"><div class="section-head"><h2>Bookmarked lessons</h2></div>' +
      (bookmarked.length ? bookmarked.map(lessonRow).join("")
        : '<div class="empty"><h3>No bookmarks yet</h3><p>Tap the bookmark icon on any lesson to save it here.</p>' +
          '<a class="btn btn-sm" href="#/lessons">Browse lessons</a></div>') + "</section>" +
      '<section class="block" style="padding-bottom:16px"><div class="card"><h3 style="margin-top:0">Reset progress</h3>' +
      '<p class="muted">Clear completed lessons, bookmarks and quiz scores stored in this browser.</p>' +
      '<button class="btn" id="btn-reset" type="button" style="color:var(--red)">Reset all progress</button></div></section></div>';
    document.getElementById("btn-reset").addEventListener("click", function () {
      if (!window.confirm("Reset all Layers progress in this browser? This cannot be undone.")) return;
      state.completed = []; state.bookmarks = []; state.quiz = {}; state.lastLesson = null;
      save(); route();
    });
  }
  function viewNotFound() {
    app.innerHTML = '<div class="wrap"><div class="page-head"><h1>Page not found</h1>' +
      '<p>That layer does not exist yet.</p><p style="margin-top:18px"><a class="btn btn-primary" href="#/">Back home</a></p></div></div>';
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
    toggleIn(state.bookmarks, btn.getAttribute("data-bookmark"));
    route(true);
  });
  document.getElementById("theme-btn").addEventListener("click", function () {
    state.theme = state.theme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme); save();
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
  document.documentElement.setAttribute("data-theme", state.theme === "light" ? "light" : "dark");
  window.addEventListener("hashchange", route);
  route();
})();
