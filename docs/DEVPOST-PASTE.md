# Devpost — copy and paste

Challenge: [ML Empowerment Build Challenge 4.0](https://ml-build-challenge-4.devpost.com/)

Register (if you have not finished): [Register for challenge](https://ml-build-challenge-4.devpost.com/register?flow%5Bdata%5D%5Bchallenge_id%5D=31960&flow%5Bname%5D=register_for_challenge)

- Working solo
- Who told you: Devpost (or ML Empowerment Foundation if you heard of it there)
- Tick both eligibility and rules boxes → Continue

Then create / submit project:

| Field | Value |
| --- | --- |
| Title | Iga |
| Repository | https://github.com/Ishimwefabrice/iga |
| Team | Solo — your name, builder |

## Project description (paste into Devpost)

**Problem**

Senior Six students need repeated science practice. Many cannot pay for a tutor, and a wrong explanation is worse than no explanation. A tool that only says “the answer is B” does not teach the idea.

**Solution**

Iga is a science tutor for biology, chemistry, physics, and mathematics. The student can type a question or answer a multiple-choice set.

A multinomial naive Bayes model, trained on original practice questions, decides which subject the question belongs to and shows the words that drove that decision. If the confidence is low, Iga refuses to guess. Each practice attempt is marked on the server and followed by a short explanation.

**Key features**

- Four subjects with lessons, practice, and explanations
- A visible text model: training count, held-out accuracy, and the words behind a prediction
- Score kept on the phone or laptop during the session
- No paid API and no pasted national-exam paper

**Technologies**

Node.js, a naive Bayes classifier (`src/bayes.js`), and a small web app.

**Target users**

Senior Six students revising science on their own.

## Screenshot

Run `npm start`, open http://127.0.0.1:4180, go to **Ask** or **Model**, screenshot, upload to Devpost.

Deadline (Rwanda): **16 December 2026, 9:45** (GMT+2).