//this is just an example of what your logic code should look in professional environments. So work on improving your code quality. Also this is just an example to learn from .

// DOM SELECTORS
const startBtn = document.querySelector(".start-btn");
const resetBtn = document.querySelector(".reset-btn");
const simonBtns = [...document.querySelectorAll(".all-btns div")];
const simonBtnsAudio = [...document.querySelectorAll("audio[data-audio-btn]")];
const wrongAudio = document.querySelector(
  'audio[src="resources/sounds/wrong.mp3"]'
);
const showLevel = document.querySelector(".level-display");
const body = document.querySelector("body");

// GAME STATE
let userSeq = [];
let gameSeq = [];
let level = 0;
let acceptingInput = false;
let gameActive = false;

// ---------------------
// CORE GAME FUNCTIONS
// ---------------------

function startGame() {
  resetGameState();
  gameActive = true;
  startNewRound();
}

function resetGameState() {
  userSeq = [];
  gameSeq = [];
  level = 0;
  acceptingInput = false;
}

function resetGame() {
  resetGameState();
  gameActive = false;
  showLevel.textContent = "Click Start";
}

async function startNewRound() {
  await wait(800);

  if (!gameActive) return;

  level++;
  showLevel.textContent = `Level ${level}`;

  addRandomMove();
  await playSequence(gameSeq);

  acceptingInput = true;
}

function addRandomMove() {
  const random = Math.floor(Math.random() * 4);
  gameSeq.push(random);
}

async function playSequence(sequence) {
  acceptingInput = false;

  for (let move of sequence) {
    await flashButton(move);
    await wait(300);
  }
}

// ------------------------
// BUTTON FLASH / AUDIO
// ------------------------

function flashButton(index) {
  return new Promise((resolve) => {
    const btn = simonBtns[index];
    const snd = simonBtnsAudio[index];

    btn.classList.add("active");
    snd.currentTime = 0;
    snd.play();

    setTimeout(() => {
      btn.classList.remove("active");
      resolve();
    }, 400);
  });
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ------------------------
// USER INPUT HANDLING
// ------------------------

simonBtns.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    if (!acceptingInput || !gameActive) return;

    const btnIndex = Number(e.target.dataset.button);
    simonBtnsAudio[btnIndex].currentTime = 0;
    simonBtnsAudio[btnIndex].play();

    handleUserMove(btnIndex);
  });
});

function handleUserMove(index) {
  userSeq.push(index);

  const correct = index === gameSeq[userSeq.length - 1];
  if (!correct) return endGame();

  const finished = userSeq.length === gameSeq.length;
  if (finished) startNewRound();
}

// ------------------------
// END GAME
// ------------------------

function endGame() {
  gameActive = false;
  acceptingInput = false;

  wrongAudio.currentTime = 0;
  wrongAudio.play();

  body.style.backgroundColor = "rgb(255, 0, 64)";
  setTimeout(() => {
    body.style.backgroundColor = "rgb(51, 51, 63)";
  }, 250);

  showLevel.textContent = "Game Over";
}

// ------------------------
// EVENT LISTENERS
// ------------------------

startBtn.addEventListener("click", startGame);
resetBtn.addEventListener("click", resetGame);
