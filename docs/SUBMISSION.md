# Devpost — Iga

Hackathon: ML Empowerment Build Challenge 4.0
Deadline: 16 December 2026, 9:45 GMT+2

## Title

Iga

## Description

### Problem

Senior Six students need repeated science practice. Many cannot pay for a tutor, and a wrong explanation is worse than no explanation. A tool that only says “the answer is B” does not teach the idea.

### Solution

Iga is a science tutor for biology, chemistry, physics, and mathematics. The student can type a question or answer a multiple-choice set.

A multinomial naive Bayes model, trained on original practice questions, decides which subject the question belongs to and shows the words that drove that decision. If the confidence is low, Iga refuses to guess. Each practice attempt is marked on the server and followed by a short explanation.

### Key features

- Four subjects with lessons, practice, and explanations
- A visible text model: training count, held-out accuracy, and the words behind a prediction
- Score kept on the phone or laptop during the session
- No paid API and no pasted national-exam paper

### Technologies

Node.js, a naive Bayes classifier in `src/bayes.js`, and a small web app.

### Target users

Senior Six students revising science on their own.

## What to show the judges

1. Open Learn and read a subject.
2. Open Ask and type “Where does photosynthesis happen?”
3. Open Practice and answer one question, including a wrong choice, so the explanation appears.
4. Open Model and show the held-out accuracy.

## Team

Solo submission.
