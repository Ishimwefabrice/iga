const view = document.querySelector("#view");
const scoreEl = document.querySelector("#score");
const state = {
  tab: "learn",
  topic: "biology",
  asked: 0,
  correct: 0,
  seen: new Set()
};

function paintScore() {
  scoreEl.textContent = `Score ${state.correct}/${state.asked}`;
  for (const button of document.querySelectorAll("nav button")) {
    button.setAttribute("aria-current", button.dataset.tab === state.tab ? "page" : "false");
  }
}

async function getJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error("request_failed");
  return response.json();
}

async function learn() {
  const model = await getJson("/api/model");
  view.innerHTML = `
    <h1>Learn the science, then test it.</h1>
    <p class="muted">Iga sorts a question into biology, chemistry, physics, or mathematics, then shows a worked example. The model was trained on original practice questions, not on a pasted exam paper.</p>
    <div class="grid" id="topics"></div>
  `;
  const grid = document.querySelector("#topics");
  for (const topic of Object.keys(model.lessons)) {
    const button = document.createElement("button");
    button.className = "topic";
    button.innerHTML = `<strong>${topic}</strong><p class="muted">${model.counts[topic] || 0} training questions</p>`;
    button.onclick = () => {
      state.topic = topic;
      view.insertAdjacentHTML("beforeend", `<section class="panel"><h2>${topic}</h2><p>${model.lessons[topic]}</p><button class="primary" id="go-practice" type="button">Practice ${topic}</button></section>`);
      document.querySelector("#go-practice").onclick = () => show("practice");
    };
    grid.append(button);
  }
}

function ask() {
  view.innerHTML = `
    <h1>Ask a question</h1>
    <form id="ask" class="panel">
      <textarea name="question" placeholder="Where does photosynthesis happen?"></textarea>
      <button class="primary" type="submit">Classify and explain</button>
    </form>
    <div id="answer"></div>
  `;
  document.querySelector("#ask").onsubmit = async (event) => {
    event.preventDefault();
    const question = new FormData(event.target).get("question");
    const result = await getJson("/api/ask", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question })
    });
    const box = document.querySelector("#answer");
    if (!result.topic) {
      box.innerHTML = `<section class="panel"><p>${result.message}</p></section>`;
      return;
    }
    const percent = Math.round(result.confidence * 100);
    const words = (result.words || []).map((item) => item.word).join(", ");
    const example = result.example;
    box.innerHTML = `
      <section class="panel">
        <span class="pill">${result.topic}</span>
        <p>Confidence ${percent}%. Words that pointed here: ${words || "the whole sentence"}.</p>
      </section>
      ${example ? `<section class="panel"><h2>Closest worked example</h2><p>${example.prompt}</p><p><strong>Answer:</strong> ${example.choices[example.answer]}</p><p>${example.explanation}</p></section>` : ""}
    `;
  };
}

async function practice() {
  const data = await getJson(`/api/practice?topic=${state.topic}`);
  const pool = data.items.filter((item) => !state.seen.has(item.id));
  const item = (pool.length ? pool : data.items)[0];
  if (!item) {
    view.innerHTML = `<h1>No questions for ${state.topic}.</h1>`;
    return;
  }
  view.innerHTML = `
    <h1>${state.topic}</h1>
    <article class="panel">
      <p>${item.prompt}</p>
      <div id="choices"></div>
      <p id="why" class="muted"></p>
    </article>
  `;
  const choices = document.querySelector("#choices");
  item.choices.forEach((choice, index) => {
    const button = document.createElement("button");
    button.className = "choice";
    button.type = "button";
    button.textContent = choice;
    button.onclick = async () => {
      if (button.disabled) return;
      const marked = await getJson("/api/check", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: item.id, choice: index })
      });
      state.asked += 1;
      state.seen.add(item.id);
      if (marked.correct) state.correct += 1;
      paintScore();
      for (const node of choices.querySelectorAll("button")) node.disabled = true;
      button.classList.add(marked.correct ? "good" : "bad");
      document.querySelector("#why").textContent = marked.explanation;
      const next = document.createElement("button");
      next.className = "primary";
      next.type = "button";
      next.textContent = "Next question";
      next.onclick = () => practice();
      document.querySelector("#why").after(next);
    };
    choices.append(button);
  });
}

async function model() {
  const info = await getJson("/api/model");
  const percent = Math.round(info.holdoutAccuracy * 100);
  view.innerHTML = `
    <h1>The model</h1>
    <section class="panel">
      <h2>${info.name}</h2>
      <p>Trained on ${info.trainedOn} questions. Tested on ${info.testedOn} questions it had not seen. Held-out accuracy: ${percent}%.</p>
      <p class="muted">Each question is split into words. The model learns which words belong to each subject, then picks the subject with the highest probability. A low confidence answer is refused instead of guessed.</p>
    </section>
    <section class="panel">
      <h2>Why this exists</h2>
      <p>Senior Six students need practice they can repeat on a laptop or a phone, without paying for a class. Iga explains the answer after every attempt and shows the words behind the classification.</p>
    </section>
  `;
}

function show(tab) {
  state.tab = tab;
  paintScore();
  if (tab === "learn") learn();
  if (tab === "ask") ask();
  if (tab === "practice") practice();
  if (tab === "model") model();
}

document.querySelector("nav").onclick = (event) => {
  const button = event.target.closest("[data-tab]");
  if (!button) return;
  show(button.dataset.tab);
};

show("learn");
