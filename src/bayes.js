const STOP = new Set([
  "the", "and", "for", "what", "which", "when", "this", "that", "with", "from",
  "are", "was", "how", "does", "did", "can", "into", "than", "then", "have",
  "has", "you", "your", "its", "not", "but", "one", "two"
]);

export function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP.has(word));
}

export function train(rows) {
  const labels = [...new Set(rows.map((row) => row.topic))];
  const wordCount = {};
  const tokenTotal = {};
  const docs = {};
  const vocab = new Set();

  for (const label of labels) {
    wordCount[label] = {};
    tokenTotal[label] = 0;
    docs[label] = 0;
  }

  for (const row of rows) {
    docs[row.topic] += 1;
    for (const word of tokenize(row.prompt)) {
      vocab.add(word);
      wordCount[row.topic][word] = (wordCount[row.topic][word] || 0) + 1;
      tokenTotal[row.topic] += 1;
    }
  }

  return {
    labels,
    wordCount,
    tokenTotal,
    docs,
    vocabSize: vocab.size,
    totalDocs: rows.length
  };
}

export function predict(model, text) {
  const words = tokenize(text);
  if (words.length === 0 || model.labels.length === 0) {
    return { topic: null, confidence: 0, probabilities: [], words: [] };
  }

  const scores = {};
  for (const label of model.labels) {
    let log = Math.log((model.docs[label] + 1) / (model.totalDocs + model.labels.length));
    for (const word of words) {
      const count = model.wordCount[label][word] || 0;
      log += Math.log((count + 1) / (model.tokenTotal[label] + model.vocabSize));
    }
    scores[label] = log;
  }

  const max = Math.max(...model.labels.map((label) => scores[label]));
  let sum = 0;
  const shifted = {};
  for (const label of model.labels) {
    shifted[label] = Math.exp(scores[label] - max);
    sum += shifted[label];
  }

  const probabilities = model.labels
    .map((label) => ({ label, probability: shifted[label] / sum }))
    .sort((a, b) => b.probability - a.probability);

  const topic = probabilities[0].label;
  const seen = new Set();
  const contributions = [];
  for (const word of words) {
    if (seen.has(word)) continue;
    seen.add(word);
    const here = model.wordCount[topic][word] || 0;
    const elsewhere = model.labels
      .filter((label) => label !== topic)
      .reduce((total, label) => total + (model.wordCount[label][word] || 0), 0);
    contributions.push({ word, weight: here - elsewhere });
  }
  contributions.sort((a, b) => b.weight - a.weight);

  return {
    topic,
    confidence: probabilities[0].probability,
    probabilities,
    words: contributions.slice(0, 4)
  };
}

export function accuracy(model, rows) {
  if (!rows.length) return 0;
  let correct = 0;
  for (const row of rows) {
    if (predict(model, row.prompt).topic === row.topic) correct += 1;
  }
  return correct / rows.length;
}
