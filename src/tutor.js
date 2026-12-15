import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { accuracy, predict, tokenize, train } from "./bayes.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function loadQuestions() {
  return JSON.parse(readFileSync(join(root, "data", "questions.json"), "utf8"));
}

export function buildTutor(questions = loadQuestions()) {
  const training = questions.filter((item) => !item.holdout);
  const holdout = questions.filter((item) => item.holdout);
  const model = train(training);
  return {
    model,
    questions,
    trainingCount: training.length,
    holdoutCount: holdout.length,
    holdoutAccuracy: accuracy(model, holdout)
  };
}

export function nearestExample(questions, topic, text) {
  const query = new Set(tokenize(text));
  let best = null;
  let bestScore = -1;
  for (const item of questions) {
    if (item.topic !== topic || item.holdout) continue;
    const words = tokenize(item.prompt);
    let score = 0;
    for (const word of words) if (query.has(word)) score += 1;
    if (score > bestScore) {
      best = item;
      bestScore = score;
    }
  }
  return best;
}

export function answerQuestion(tutor, text) {
  const result = predict(tutor.model, text);
  if (!result.topic || result.confidence < 0.34) {
    return {
      topic: null,
      confidence: result.confidence,
      words: result.words,
      message: "Type a science question about biology, chemistry, physics, or mathematics. The model is not confident yet."
    };
  }
  const example = nearestExample(tutor.questions, result.topic, text);
  return {
    topic: result.topic,
    confidence: result.confidence,
    words: result.words,
    probabilities: result.probabilities,
    example: example
      ? {
          prompt: example.prompt,
          choices: example.choices,
          answer: example.answer,
          explanation: example.explanation
        }
      : null
  };
}

export function publicQuestion(item) {
  return {
    id: item.id,
    topic: item.topic,
    prompt: item.prompt,
    choices: item.choices
  };
}

export function checkAnswer(questions, id, choice) {
  const item = questions.find((row) => row.id === id);
  if (!item) return null;
  const correct = Number(choice) === item.answer;
  return {
    correct,
    answer: item.answer,
    explanation: item.explanation,
    topic: item.topic
  };
}
