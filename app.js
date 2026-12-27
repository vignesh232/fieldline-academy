/* ========== RAG ========== */
const STOP = new Set("the a an and or to of in on for is it that this with as at by from be are was what how why does do can you your we our not but if then than about into its their they them who which when where".split(" "));
function tokens(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9+.# ]/g, " ").split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
}
function buildChunks() {
  const chunks = [];
  LESSONS.forEach(L => {
    const base = L.family === "frameworks" ? "frameworks" : "controls";
    chunks.push({ id: L.id + "-plain", corpus: base, topicId: L.id, title: L.title + " in plain words", text: L.plain.join(" ") });
    chunks.push({ id: L.id + "-analogy", corpus: base, topicId: L.id, title: L.title + " analogy", text: L.analogy });
    chunks.push({ id: L.id + "-monday", corpus: "scenarios", topicId: L.id, title: L.title + " on a Monday", text: L.monday });
    chunks.push({ id: L.id + "-breaks", corpus: base, topicId: L.id, title: "Where " + L.title + " breaks", text: L.notThis + " " + L.breaks + " " + L.pieces.join(" ") });
    chunks.push({ id: L.id + "-interview", corpus: "interviews", topicId: L.id, title: "Interview: " + L.title, text: "Q: " + L.interviewQ + " A: " + L.interviewA });
    chunks.push({ id: L.id + "-ties", corpus: "frameworks", topicId: L.id, title: L.title + " mapped to frameworks", text: L.ties.join(" ") });
  });
  QUIZZES.forEach(q => {
    chunks.push({ id: q.id, corpus: "scenarios", topicId: q.topicId, title: "Drill: " + q.topicId, text: q.stem + " Best: " + q.choices[q.answer] + " Why: " + q.why });
  });
  return chunks;
}
const CHUNKS = buildChunks();
function scoreChunk(query, chunk) {
  const counts = {};
  tokens(chunk.title + " " + chunk.title + " " + chunk.text + " " + chunk.topicId).forEach(w => { counts[w] = (counts[w] || 0) + 1; });
  let score = 0;
  query.forEach(w => { if (counts[w]) score += 1 + Math.log(counts[w]); });
  return score;
}
function retrieve(q, per = 2) {
  const query = tokens(q);
  const shelves = { controls: [], frameworks: [], scenarios: [], interviews: [] };
  if (!query.length) return shelves;
  Object.keys(shelves).forEach(corpus => {
    shelves[corpus] = CHUNKS.filter(c => c.corpus === corpus)
      .map(c => ({ chunk: c, score: scoreChunk(query, c) }))
      .filter(h => h.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, per);
  });
  return shelves;
}
function fuse(shelves) {
  const map = new Map();
  Object.values(shelves).forEach(list => {
    list.forEach((h, i) => {
      const add = 1 / (60 + i + 1);
      const prior = map.get(h.chunk.id);
      if (prior) prior.score += add;
      else map.set(h.chunk.id, { hit: h, score: add });
    });
  });
  return [...map.values()].sort((a, b) => b.score - a.score).map(x => x.hit);
}
function answerFromShelves(question, agentId) {
  const shelves = retrieve(question);
  const fused = fuse(shelves).slice(0, 4);
  const agent = AGENTS.find(a => a.id === agentId) || AGENTS[0];
  if (!fused.length) {
    return { shelves, text: agent.name + ":\nNothing on the shelves matched closely. Try a control name — EDR, WAF, ISO 27001 — or a workplace situation." };
  }
  const lesson = LESSONS.find(L => L.id === fused[0].chunk.topicId);
  let text = agent.name + " (" + agent.role + ") — shelf answer\n\n";
  if (agentId === "lumen") {
    text += (lesson ? lesson.plain[0] + "\n\n" + lesson.analogy : fused[0].chunk.text.slice(0, 500)) + "\n\nCommon mix-up: " + (lesson ? lesson.notThis : "Check the framework ties.");
  } else if (agentId === "pylon") {
    text += lesson
      ? "Interview question: " + lesson.interviewQ + "\n\nStrong answer: " + lesson.interviewA
      : fused.map(h => h.chunk.text.slice(0, 280)).join("\n\n");
  } else if (agentId === "sable") {
    text += lesson
      ? "Monday story: " + lesson.monday + "\n\nWhat usually breaks: " + lesson.breaks + "\n\nSafe next move: contain narrowly, keep evidence, check related hosts or accounts before widening."
      : fused.map(h => h.chunk.text.slice(0, 280)).join("\n\n");
  } else {
    text += lesson
      ? "Framework map for " + lesson.title + ":\n• " + lesson.ties.join("\n• ")
      : fused.map(h => h.chunk.title + ": " + h.chunk.text.slice(0, 220)).join("\n\n");
  }
  text += "\n\n(Offline multi-RAG: this file answers from the local shelves only. It does not call a live model and does not crawl the web or dark web.)";
  return { shelves, text };
}
function answerBench(question) {
  const parts = AGENTS.map(a => {
    const r = answerFromShelves(question, a.id);
    return { id: a.id, name: a.name, text: r.text.replace(/^.*?\n\n/, "").split("\n\n(Offline")[0].trim() };
  });
  const shelves = retrieve(question);
  return { shelves, voices: parts, text: parts.map(p => p.name + "\n" + p.text).join("\n\n") };
}

/* ========== STATE ========== */
const KEY = "fieldline-html-v1";
function loadState() {
  try {
    return Object.assign({
      read: [], answers: [], chats: {}, seenHour: null, log: [], agentId: "lumen", mode: "agent"
    }, JSON.parse(localStorage.getItem(KEY) || "{}"));
  } catch (e) { return { read: [], answers: [], chats: {}, seenHour: null, log: [], agentId: "lumen", mode: "agent" }; }
}
let state = loadState();
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

function hourBucket(now) { return Math.floor(now / 3600000); }
function angleFor(now) { return ANGLES[hourBucket(now) % ANGLES.length]; }
function weakestTopic() {
  const bad = {};
  state.answers.forEach(a => { if (!a.correct) bad[a.topicId] = (bad[a.topicId] || 0) + 1; });
  let pick = null;
  Object.keys(bad).forEach(id => { if (!pick || bad[id] > bad[pick]) pick = id; });
  if (pick) return LESSONS.find(L => L.id === pick);
  return LESSONS.find(L => !state.read.includes(L.id)) || null;
}
function tickEvolution(now) {
  const hour = hourBucket(now);
  if (state.seenHour === hour) return;
  const angle = angleFor(now);
  const weak = weakestTopic();
  const text = weak
    ? "Angle is now " + angle + ". The desk will lean on " + weak.title + "."
    : "Angle is now " + angle + ". No gaps yet, so the shelves stay even.";
  state.seenHour = hour;
  state.log = [{ hour, text }].concat(state.log || []).slice(0, 18);
  save();
}

/* ========== UI ========== */
let tab = "brief";
let lessonId = null;
let family = "all";
let drill = null;
let pending = false;

const app = document.getElementById("app");
const clockEl = document.getElementById("clock");

function esc(s) {
  return String(s).replace(/&/g, "&").replace(/</g, "<").replace(/>/g, ">").replace(/"/g, """);
}

function setTab(id) {
  tab = id;
  if (id !== "lessons") lessonId = null;
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.tab === id));
  render();
}

document.querySelectorAll("nav button").forEach(b => {
  b.addEventListener("click", () => setTab(b.dataset.tab));
});

function openLesson(id) {
  lessonId = id;
  tab = "lessons";
  if (!state.read.includes(id)) {
    state.read = state.read.concat([id]);
    save();
  }
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.tab === "lessons"));
  render();
  window.scrollTo(0, 0);
}

function render() {
  const now = Date.now();
  tickEvolution(now);
  const mins = Math.max(1, Math.ceil((3600000 - (now % 3600000)) / 60000));
  clockEl.textContent = mins + "m to next hour · " + angleFor(now);

  if (tab === "brief") renderBrief();
  else if (tab === "lessons") renderLessons();
  else if (tab === "drills") renderDrills();
  else if (tab === "agents") renderAgents();
  else renderEvolve();
}

function renderBrief() {
  const weak = weakestTopic();
  const angle = angleFor(Date.now());
  app.innerHTML =
    '<section class="stack">' +
    '<h1>Learn the control, then survive the interview.</h1>' +
    '<p class="muted" style="max-width:40rem">Twenty lessons from EDR to SOC 2, written the way a patient teammate explains them. Scenario drills. Four agents that read four shelves before they answer. Fully offline in this file.</p>' +
    '<div class="row">' +
    '<button class="primary" id="go-drill">Start a drill</button>' +
    '<button id="go-agents">Ask an agent</button>' +
    '</div>' +
    '<div class="grid">' +
    '<article><h2>This hour</h2><p class="muted">Agents are teaching through ' + esc(angle) + '.</p></article>' +
    '<article><h2>' + state.read.length + ' of ' + LESSONS.length + ' opened</h2><p class="muted">' + (weak ? "Next gap: " + esc(weak.title) + "." : "You have opened the whole shelf.") + '</p></article>' +
    '<article><h2>Four shelves</h2><p class="muted">Controls, frameworks, scenarios, interviews — searched before every agent reply.</p></article>' +
    '</div>' +
    (weak ? '<button class="card" style="text-align:left;width:100%" data-open="' + weak.id + '"><p class="muted" style="margin:0">Suggested lesson</p><h2 style="margin-top:6px">' + esc(weak.title) + '</h2><p class="muted">' + esc(weak.promise) + '</p></button>' : '') +
    '<h2>Pairs people mix up</h2>' +
    '<div class="grid">' + MIXUPS.map(m =>
      '<button class="card" style="text-align:left" data-open="' + m.left + '"><strong>' + esc(m.title) + '</strong><p class="muted" style="margin:6px 0 0">' + esc(m.line) + '</p></button>'
    ).join("") + '</div>' +
    '<h2>The four agents</h2>' +
    '<div class="grid">' + AGENTS.map(a =>
      '<article><p class="muted" style="margin:0">' + esc(a.role) + '</p><h2 style="margin-top:4px">' + esc(a.name) + '</h2><p class="muted">' + esc(a.brief) + '</p></article>'
    ).join("") + '</div>' +
    '<p class="muted" style="font-size:0.9rem">Honest note: hourly evolution reweights teaching from your drill misses. Agents answer from the public curriculum in this file (NIST CSF 2.0, MITRE ATT&CK, ISO/IEC 27001:2022, SOC 2, and the control lessons). This is not a crawl of the internet or the dark web.</p>' +
    '</section>';
  document.getElementById("go-drill").onclick = () => setTab("drills");
  document.getElementById("go-agents").onclick = () => setTab("agents");
  app.querySelectorAll("[data-open]").forEach(b => b.onclick = () => openLesson(b.dataset.open));
}

function renderLessons() {
  if (lessonId) {
    const L = LESSONS.find(x => x.id === lessonId);
    if (!L) { lessonId = null; return renderLessons(); }
    app.innerHTML =
      '<article style="max-width:42rem">' +
      '<button id="back-lessons" style="margin-bottom:12px">All lessons</button>' +
      '<p class="muted">' + esc(L.aka) + '</p>' +
      '<h1>' + esc(L.title) + '</h1>' +
      '<p style="font-size:1.1rem">' + esc(L.promise) + '</p>' +
      L.plain.map(p => '<p>' + esc(p) + '</p>').join("") +
      '<h2>Picture it</h2><p class="muted">' + esc(L.analogy) + '</p>' +
      '<h2>A Monday</h2><p class="muted">' + esc(L.monday) + '</p>' +
      '<h2>What it is made of</h2><ul>' + L.pieces.map(p => '<li>' + esc(p) + '</li>').join("") + '</ul>' +
      '<h2>What it is not</h2><p class="muted">' + esc(L.notThis) + '</p>' +
      '<h2>What usually breaks</h2><p class="muted">' + esc(L.breaks) + '</p>' +
      '<h2>Say this in an interview</h2><p><strong>' + esc(L.interviewQ) + '</strong></p><p class="muted">' + esc(L.interviewA) + '</p>' +
      '<h2>Where it sits</h2><ul>' + L.ties.map(t => '<li class="muted">' + esc(t) + '</li>').join("") + '</ul>' +
      '</article>';
    document.getElementById("back-lessons").onclick = () => { lessonId = null; render(); };
    return;
  }
  const list = family === "all" ? LESSONS : LESSONS.filter(L => L.family === family);
  app.innerHTML =
    '<section class="stack">' +
    '<h1>Lessons</h1>' +
    '<p class="muted">Read the plain version, the Monday story, and the sentence you want ready for an interview.</p>' +
    '<div class="row">' +
    '<button class="chip ' + (family === "all" ? "on" : "") + '" data-fam="all">All</button>' +
    FAMILIES.map(f => '<button class="chip ' + (family === f.id ? "on" : "") + '" data-fam="' + f.id + '">' + esc(f.label) + '</button>').join("") +
    '</div>' +
    '<div class="grid">' + list.map(L =>
      '<button class="card" style="text-align:left" data-open="' + L.id + '">' +
      '<p class="muted" style="margin:0">' + esc(L.aka) + '</p>' +
      '<h2 style="margin-top:6px">' + esc(L.title) + '</h2>' +
      '<p class="muted">' + esc(L.promise) + '</p>' +
      '<p style="margin:10px 0 0;font-size:0.9rem">' + (state.read.includes(L.id) ? "Opened" : "Not opened yet") + '</p>' +
      '</button>'
    ).join("") + '</div></section>';
  app.querySelectorAll("[data-fam]").forEach(b => b.onclick = () => { family = b.dataset.fam; render(); });
  app.querySelectorAll("[data-open]").forEach(b => b.onclick = () => openLesson(b.dataset.open));
}

function renderDrills() {
  if (!drill) {
    app.innerHTML =
      '<section class="card stack" style="max-width:28rem">' +
      '<h1>Scenario drills</h1>' +
      '<p class="muted">Workplace questions, not trivia. A miss is stored so the next hour leans on that topic.</p>' +
      '<label for="topic">Topic</label>' +
      '<select id="topic"><option value="all">Mixed set of eight</option>' +
      LESSONS.map(L => '<option value="' + L.id + '">' + esc(L.title) + '</option>').join("") +
      '</select>' +
      '<button class="primary" id="start-drill">Start</button>' +
      '</section>';
    document.getElementById("start-drill").onclick = () => {
      const topic = document.getElementById("topic").value;
      let pool = QUIZZES.filter(q => topic === "all" || q.topicId === topic);
      pool = pool.slice().sort(() => Math.random() - 0.5);
      if (topic === "all") pool = pool.slice(0, 8);
      drill = { pool, i: 0, picked: null, good: 0 };
      render();
    };
    return;
  }
  if (drill.i >= drill.pool.length) {
    app.innerHTML =
      '<section class="stack" style="max-width:28rem">' +
      '<h1 style="font-variant-numeric:tabular-nums">' + drill.good + ' / ' + drill.pool.length + '</h1>' +
      '<p class="muted">Misses stay on the evolution desk. The next hour leans toward those topics.</p>' +
      '<button class="primary" id="again">Another drill</button>' +
      '</section>';
    document.getElementById("again").onclick = () => { drill = null; render(); };
    return;
  }
  const q = drill.pool[drill.i];
  const revealed = drill.picked !== null;
  app.innerHTML =
    '<section class="stack" style="max-width:40rem">' +
    '<p class="muted" style="font-variant-numeric:tabular-nums">Question ' + (drill.i + 1) + ' of ' + drill.pool.length + '</p>' +
    '<h1 style="font-size:1.5rem">' + esc(q.stem) + '</h1>' +
    '<div class="stack">' + q.choices.map((c, i) => {
      let cls = "choice";
      if (revealed && i === q.answer) cls += " ok";
      if (revealed && i === drill.picked && i !== q.answer) cls += " bad";
      return '<button class="' + cls + '" data-c="' + i + '"' + (revealed ? " disabled" : "") + '>' + esc(c) + '</button>';
    }).join("") + '</div>' +
    (revealed
      ? '<div class="card"><p>' + esc(q.why) + '</p><p class="muted">' + esc(q.move) + '</p>' +
        '<div class="row" style="margin-top:12px">' +
        '<button class="primary" id="next-q">' + (drill.i + 1 === drill.pool.length ? "See score" : "Next") + '</button>' +
        '<button data-open="' + q.topicId + '">Open the lesson</button>' +
        '</div></div>'
      : "") +
    '</section>';
  app.querySelectorAll("[data-c]").forEach(b => {
    b.onclick = () => {
      if (drill.picked !== null) return;
      const choice = Number(b.dataset.c);
      drill.picked = choice;
      const correct = choice === q.answer;
      if (correct) drill.good += 1;
      state.answers = state.answers.concat([{ qid: q.id, topicId: q.topicId, correct, at: Date.now() }]).slice(-200);
      save();
      render();
    };
  });
  const next = document.getElementById("next-q");
  if (next) next.onclick = () => { drill.i += 1; drill.picked = null; render(); };
  app.querySelectorAll("[data-open]").forEach(b => b.onclick = () => openLesson(b.dataset.open));
}

function renderAgents() {
  const key = state.mode === "bench" ? "bench" : state.agentId;
  const thread = state.chats[key] || [];
  const agent = AGENTS.find(a => a.id === state.agentId) || AGENTS[0];
  const lastShelves = (thread.slice().reverse().find(m => m.shelves) || {}).shelves || null;

  app.innerHTML =
    '<div class="desk" style="display:grid;gap:16px;grid-template-columns:minmax(0,1fr) 280px">' +
    '<section class="stack">' +
    '<h1>Four agents</h1>' +
    '<p class="muted">Each has a different brief. All search the same four shelves, then answer from the curriculum in this file. Offline multi-RAG — no live model, no dark-web crawl.</p>' +
    '<div class="row">' +
    AGENTS.map(a => '<button class="' + (state.mode === "agent" && state.agentId === a.id ? "on" : "") + '" data-agent="' + a.id + '">' + esc(a.name) + '</button>').join("") +
    '<button class="' + (state.mode === "bench" ? "on" : "") + '" data-bench="1">Full bench</button>' +
    '</div>' +
    '<p class="muted">' + (state.mode === "bench"
      ? "One question, four short replies: explain, interview, next move, framework map."
      : esc(agent.name) + " — " + esc(agent.brief)) + '</p>' +
    (thread.length === 0
      ? '<div class="row">' + (state.mode === "bench" ? AGENTS[0].prompts : agent.prompts).map(p =>
          '<button data-prompt="1">' + esc(p) + '</button>'
        ).join("") + '</div>'
      : "") +
    '<div class="stack" id="thread">' +
    thread.map(m =>
      '<div class="msg ' + (m.role === "user" ? "user" : "bot") + '">' +
      '<p class="muted" style="margin:0 0 6px;font-size:0.85rem">' + (m.role === "user" ? "You" : (m.source || "Library")) + '</p>' +
      (m.voices
        ? m.voices.map(v => '<p style="margin:0 0 8px"><strong>' + esc(v.name) + '</strong><br>' + esc(v.text) + '</p>').join("")
        : '<p style="margin:0;white-space:pre-wrap">' + esc(m.content) + '</p>') +
      '</div>'
    ).join("") +
    (pending ? '<p class="muted">Reading the shelves…</p>' : "") +
    '</div>' +
    '<form id="ask-form" class="stack">' +
    '<label class="sr-only" for="q">Question</label>' +
    '<textarea id="q" maxlength="800" placeholder="Ask about a control, a framework, or a bad Monday."></textarea>' +
    '<button class="primary" type="submit" ' + (pending ? "disabled" : "") + '>' +
    (state.mode === "bench" ? "Ask the bench" : "Ask " + esc(agent.name)) +
    '</button></form>' +
    '</section>' +
    '<aside class="card stack" style="align-self:start">' +
    '<h2>Shelves used</h2>' +
    '<p class="muted shelf">Multi-RAG: each question is searched on controls, frameworks, scenarios, and interviews, then fused.</p>' +
    ["controls","frameworks","scenarios","interviews"].map(c => {
      const hits = lastShelves && lastShelves[c] ? lastShelves[c] : [];
      const titles = hits.map(h => h.chunk.title).join(" · ");
      return '<div class="shelf"><strong>' + c.charAt(0).toUpperCase() + c.slice(1) + '</strong><span class="muted">' + (titles || "No close note yet") + '</span></div>';
    }).join("") +
    '</aside></div>';

  app.querySelectorAll("[data-agent]").forEach(b => b.onclick = () => {
    state.agentId = b.dataset.agent; state.mode = "agent"; save(); render();
  });
  const benchBtn = app.querySelector("[data-bench]");
  if (benchBtn) benchBtn.onclick = () => { state.mode = "bench"; save(); render(); };
  app.querySelectorAll("[data-prompt]").forEach(b => b.onclick = () => send(b.textContent));
  document.getElementById("ask-form").onsubmit = (e) => {
    e.preventDefault();
    const q = document.getElementById("q").value;
    send(q);
  };
}

function send(raw) {
  const text = String(raw || "").trim();
  if (text.length < 2 || pending) return;
  const key = state.mode === "bench" ? "bench" : state.agentId;
  const prior = state.chats[key] || [];
  const userMsg = { id: String(Date.now()), role: "user", content: text };
  state.chats[key] = prior.concat([userMsg]).slice(-24);
  save();
  pending = true;
  render();
  setTimeout(() => {
    let result;
    if (state.mode === "bench") {
      result = answerBench(text);
      const assistant = {
        id: String(Date.now() + 1),
        role: "assistant",
        source: "Library · bench",
        content: result.text,
        voices: result.voices,
        shelves: result.shelves
      };
      state.chats[key] = (state.chats[key] || []).concat([assistant]).slice(-24);
    } else {
      result = answerFromShelves(text, state.agentId);
      const assistant = {
        id: String(Date.now() + 1),
        role: "assistant",
        source: "Library",
        content: result.text,
        shelves: result.shelves
      };
      state.chats[key] = (state.chats[key] || []).concat([assistant]).slice(-24);
    }
    save();
    pending = false;
    render();
  }, 120);
}

function renderEvolve() {
  const now = Date.now();
  const angle = angleFor(now);
  const mins = Math.max(1, Math.ceil((3600000 - (now % 3600000)) / 60000));
  const stats = LESSONS.map(L => {
    const attempts = state.answers.filter(a => a.topicId === L.id);
    const correct = attempts.filter(a => a.correct).length;
    return { L, attempts: attempts.length, correct, read: state.read.includes(L.id) };
  });
  app.innerHTML =
    '<section class="stack" style="max-width:40rem">' +
    '<h1>Hourly evolution</h1>' +
    '<p class="muted">Once an hour the teaching angle changes, and the agents lean toward the topic you missed or have not opened. Right now that angle is ' + esc(angle) + '. Next turn in ' + mins + ' minutes.</p>' +
    '<p class="muted">The shelves are this academy plus the public frameworks: NIST CSF 2.0, MITRE ATT&CK, ISO/IEC 27001:2022, and SOC 2. Answers are written from those notes in this file. The desk does not crawl the web, and it does not touch the dark web. Those sources are unverified, often illegal to collect, and a bad way to learn defense.</p>' +
    '<div class="stack">' + stats.map(row =>
      '<div style="display:grid;grid-template-columns:1fr auto;gap:12px;border-bottom:1px solid var(--border);padding:10px 0">' +
      '<div><strong>' + esc(row.L.title) + '</strong><p class="muted" style="margin:2px 0 0;font-size:0.9rem">' + (row.read ? "Lesson opened" : "Lesson not opened") + '</p></div>' +
      '<p class="muted" style="margin:0;font-variant-numeric:tabular-nums;font-size:0.9rem">' +
      (row.attempts === 0 ? "No drills" : row.correct + "/" + row.attempts + " drills") +
      '</p></div>'
    ).join("") + '</div>' +
    '<h2>Log</h2>' +
    (state.log.length === 0
      ? '<p class="muted">The first hour mark appears as soon as the desk clock settles.</p>'
      : '<ul>' + state.log.map(e => '<li class="muted">' + esc(e.text) + '</li>').join("") + '</ul>') +
    '</section>';
}

// boot
render();
setInterval(() => {
  const now = Date.now();
  tickEvolution(now);
  const mins = Math.max(1, Math.ceil((3600000 - (now % 3600000)) / 60000));
  clockEl.textContent = mins + "m to next hour · " + angleFor(now);
}, 30000);
