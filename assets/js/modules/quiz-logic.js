import { questions } from "./quiz.js";

const traitNames = ["sociability", "impulsiveness", "planning", "empathy", "logic"];

const state = {
  currentIndex: 0,
  scores: createEmptyScores(),
  summary: [],
};

function createEmptyScores() {
  const scores = {};

  for (const trait of traitNames) {
    scores[trait] = 0;
  }

  return scores;
}

function resetState() {
  state.currentIndex = 0;
  state.scores = createEmptyScores();
  state.summary = [];
}

function getOptionById(question, ansId) {
  if (!question || !Array.isArray(question.options)) {
    return null;
  }

  return question.options.find((option, index) => {
    const optionId = option.ansId || option.ansID || `${question.id}_${index}`;
    return optionId === ansId;
  });
}

function addScores(option) {
  const optionScores = option?.vals || {};

  for (const trait of Object.keys(optionScores)) {
    if (!(trait in state.scores)) {
      state.scores[trait] = 0;
    }

    state.scores[trait] += Number(optionScores[trait]) || 0;
  }
}

function getDominantTrait(option) {
  const optionScores = option?.vals || {};
  let bestTrait = "neutral";
  let bestScore = Number.NEGATIVE_INFINITY;

  for (const [trait, score] of Object.entries(optionScores)) {
    const numericScore = Number(score) || 0;
    const absoluteScore = Math.abs(numericScore);

    if (absoluteScore > bestScore) {
      bestTrait = trait;
      bestScore = absoluteScore;
    }
  }

  return bestTrait;
}

function getOverallLabel() {
  let highestTrait = null;
  let highestScore = Number.NEGATIVE_INFINITY;
  let tied = false;

  for (const [trait, score] of Object.entries(state.scores)) {
    if (score > highestScore) {
      highestTrait = trait;
      highestScore = score;
      tied = false;
      continue;
    }

    if (score === highestScore) {
      tied = true;
    }
  }

  if (highestScore <= 0 || tied || !highestTrait) {
    return "Balanced";
  }

  return highestTrait;
}

export function initializeQuiz() {
  resetState();
}

export function resetQuiz() {
  resetState();
}

export function getCurrentQuestion() {
  return questions[state.currentIndex] || null;
}

export function getQuestionCount() {
  return questions.length;
}

export function getCurrentIndex() {
  return state.currentIndex;
}

export function answerCurrentQuestion(ansId) {
  const question = getCurrentQuestion();

  if (!question) {
    return { next: false };
  }

  const selectedOption = getOptionById(question, ansId);

  if (!selectedOption) {
    return { next: false };
  }

  addScores(selectedOption);

  state.summary.push({
    questionNumber: state.currentIndex + 1,
    choice: selectedOption.text || selectedOption.answer || "Selected option",
    displayLabel: getDominantTrait(selectedOption),
  });

  state.currentIndex += 1;

  return { next: state.currentIndex < questions.length };
}

export function getResults() {
  return {
    scores: { ...state.scores },
    summary: [...state.summary],
    overall: getOverallLabel(),
  };
}