"use strict";

const shapes = {
  circle: {
    name: "Circle",
    description: "A circle is round. It has no straight sides and no corners.",
  },
  triangle: {
    name: "Triangle",
    description: "A triangle has three straight sides and three corners.",
  },
  square: {
    name: "Square",
    description: "A square has four equal straight sides and four square corners.",
  },
};

const questions = [
  { prompt: "Which shape has three straight sides?", answer: "Triangle" },
  { prompt: "Which shape is round like a wheel?", answer: "Circle" },
  { prompt: "Which shape has four equal sides and four square corners?", answer: "Square" },
  { prompt: "This shape has four equal sides and four square corners. One corner points up. What shape is it?", answer: "Square", rotated: true },
];

const exploreShape = document.getElementById("explore-shape");
const exploreFeedback = document.getElementById("explore-feedback");
const shapeButtons = document.querySelectorAll("[data-shape]");
let selection = "circle";
let angle = 0;

function renderShape() {
  const shape = shapes[selection];
  exploreShape.className = "shape " + selection;
  exploreShape.style.transform = "rotate(" + angle + "deg)";
  exploreShape.setAttribute("aria-label", shape.name);
  for (const button of shapeButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.shape === selection));
  }
  exploreFeedback.textContent = shape.description;
}

for (const button of shapeButtons) {
  button.addEventListener("click", () => {
    selection = button.dataset.shape;
    angle = 0;
    renderShape();
  });
}

document.getElementById("turn").addEventListener("click", () => {
  angle = (angle + 45) % 360;
  renderShape();
  exploreFeedback.textContent = "Still a " + selection + ". Turned " + angle + " degrees. " + shapes[selection].description;
});

document.getElementById("reset-shape").addEventListener("click", () => {
  angle = 0;
  renderShape();
});

const form = document.getElementById("quiz");
const prompt = document.getElementById("question");
const quizPicture = document.getElementById("quiz-picture");
const quizShape = document.getElementById("quiz-shape");
const answer = document.getElementById("answer");
const check = document.getElementById("check");
const feedback = document.getElementById("quiz-feedback");
const next = document.getElementById("next-question");
const restart = document.getElementById("restart");
let questionIndex = 0;

function showQuestion() {
  const question = questions[questionIndex];
  prompt.textContent = question.prompt;
  quizPicture.hidden = !question.rotated;
  quizShape.className = "shape square";
  quizShape.style.transform = "rotate(45deg)";
  answer.replaceChildren(new Option("Choose a shape", ""));
  for (const shape of Object.values(shapes)) {
    answer.add(new Option(shape.name, shape.name));
  }
  form.hidden = false;
  check.disabled = false;
  answer.disabled = false;
  next.hidden = true;
  restart.hidden = true;
  feedback.textContent = "";
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const question = questions[questionIndex];
  if (answer.value !== question.answer) {
    feedback.textContent = "Try again. Think about the straight sides and corners.";
    answer.focus();
    return;
  }
  answer.disabled = true;
  check.disabled = true;
  feedback.textContent = "You got it. " + shapes[question.answer.toLowerCase()].description;
  if (questionIndex === questions.length - 1) {
    feedback.textContent += " You finished Shape Safari!";
    restart.hidden = false;
    restart.focus();
  } else {
    next.hidden = false;
    next.focus();
  }
});

next.addEventListener("click", () => {
  questionIndex += 1;
  showQuestion();
  answer.focus();
});

restart.addEventListener("click", () => {
  questionIndex = 0;
  showQuestion();
  answer.focus();
});

showQuestion();
