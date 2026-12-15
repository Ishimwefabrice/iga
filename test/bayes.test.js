import assert from "node:assert/strict";
import test from "node:test";
import { answerQuestion, buildTutor, checkAnswer } from "../src/tutor.js";

const tutor = buildTutor();

test("the held-out questions are classified into the right subject", () => {
  assert.ok(tutor.holdoutAccuracy >= 0.75);
  assert.equal(tutor.trainingCount > tutor.holdoutCount, true);
});

test("a photosynthesis question is biology and an Ohm question is physics", () => {
  assert.equal(answerQuestion(tutor, "Where does photosynthesis happen in the leaf?").topic, "biology");
  assert.equal(answerQuestion(tutor, "Use Ohm law to relate voltage current and resistance").topic, "physics");
  assert.equal(answerQuestion(tutor, "Is pH 3 an acid or an alkali?").topic, "chemistry");
  assert.equal(answerQuestion(tutor, "Use Pythagoras on a right-angled triangle").topic, "mathematics");
});

test("checking a practice answer returns the explanation", () => {
  const marked = checkAnswer(tutor.questions, "math6", 1);
  assert.equal(marked.correct, true);
  assert.match(marked.explanation, /x = 4/);
  assert.equal(checkAnswer(tutor.questions, "math6", 0).correct, false);
});
