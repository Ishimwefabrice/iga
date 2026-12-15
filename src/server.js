import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { answerQuestion, buildTutor, checkAnswer, publicQuestion } from "./tutor.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(root, "public");
const tutor = buildTutor();
const port = Number(process.env.PORT || 4180);
const host = process.env.HOST || "0.0.0.0";

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8"
};

function send(response, status, body, type) {
  response.writeHead(status, { "content-type": type, "cache-control": "no-store" });
  response.end(body);
}

function sendJson(response, status, payload) {
  send(response, status, JSON.stringify(payload), "application/json; charset=utf-8");
}

async function readBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}

const lessons = {
  biology: "Cells use chloroplasts to photosynthesise and mitochondria to release energy. DNA stores the instructions. Start with organelles, then gases, then blood and cell division.",
  chemistry: "Acids have pH below 7. Bonds are ionic or covalent. A mole counts particles. A catalyst speeds a reaction and is not used up.",
  physics: "Force, speed, energy, and pressure are calculated from simple formulas. In electricity, V = IR, and series current is the same all the way around.",
  mathematics: "Check the formula before you calculate. Pythagoras is for right-angled triangles, the mean is an average, and a percentage increase uses the original amount."
};

const server = createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

  if (url.pathname === "/api/health") {
    sendJson(response, 200, { ok: true, product: "iga" });
    return;
  }

  if (url.pathname === "/api/model") {
    const counts = {};
    for (const item of tutor.questions) {
      if (item.holdout) continue;
      counts[item.topic] = (counts[item.topic] || 0) + 1;
    }
    sendJson(response, 200, {
      name: "Multinomial naive Bayes",
      trainedOn: tutor.trainingCount,
      testedOn: tutor.holdoutCount,
      holdoutAccuracy: tutor.holdoutAccuracy,
      counts,
      lessons
    });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/ask") {
    try {
      const body = await readBody(request);
      sendJson(response, 200, answerQuestion(tutor, body.question || ""));
    } catch {
      sendJson(response, 400, { error: "invalid_json" });
    }
    return;
  }

  if (url.pathname === "/api/practice") {
    const topic = url.searchParams.get("topic");
    const rows = tutor.questions.filter((item) => !topic || item.topic === topic);
    sendJson(response, 200, { items: rows.map(publicQuestion) });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/check") {
    try {
      const body = await readBody(request);
      const marked = checkAnswer(tutor.questions, body.id, body.choice);
      if (!marked) {
        sendJson(response, 404, { error: "not_found" });
        return;
      }
      sendJson(response, 200, marked);
    } catch {
      sendJson(response, 400, { error: "invalid_json" });
    }
    return;
  }

  const requested = url.pathname === "/" ? "/index.html" : url.pathname;
  const filePath = normalize(join(publicDir, requested));
  if (!filePath.startsWith(publicDir)) {
    send(response, 403, "Forbidden", "text/plain; charset=utf-8");
    return;
  }
  try {
    const file = await readFile(filePath);
    send(response, 200, file, types[extname(filePath)] || "application/octet-stream");
  } catch {
    send(response, 404, "Not found", "text/plain; charset=utf-8");
  }
});

server.listen(port, host, () => {
  console.log(`Iga at http://127.0.0.1:${port}`);
});
