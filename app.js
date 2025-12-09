const startBtn = document.querySelector(".start-btn");
const resetBtn = document.querySelector(".reset-btn");
const simonBtns = [...document.querySelectorAll(".all-btns div")];
const simonBtnsAudio = [...document.querySelectorAll("audio[data-audio-btn]")];
simonBtnsAudio.forEach((audio) => {
  audio.currentTime = 0;
});
const wrongAudio = document.querySelector(
  'audio[src="resources/sounds/wrong.mp3"]'
);
const showLevel = document.querySelector(".level-display");
let body = document.querySelector("body");

let userSeq = [];
let gameSeq = [];
let level = 0;
let acceptingInput = false;
let gameActive = false;

function startGame() {
  userSeq = [];
  gameSeq = [];
  level = 0;
  gameActive = true;
  startNewRound();
}

async function startNewRound() {
  await roundStartDelay();
  if (level < 10) {
    if (gameActive) {
      userSeq = [];
      level++;
      showLevel.textContent = `Level ${level}`;
      appendRandomMove();
      playSequence(gameSeq);
    }
  } else {
    alert("You won the Game");
    showLevel.textContent = `You Won The Game`;
    resetGame();
  }
}

function appendRandomMove() {
  let newMove = Math.floor(Math.random() * 4);
  gameSeq.push(newMove);
}

async function playSequence(sequence) {
  await lockInput();
  for (let i = 0; i < sequence.length; i++) {
    await playSimonBtn(sequence[i]);
    await sequencePlayDelay();
  }
  await unlockInput();
}
function playSimonBtn(buttonIndex) {
  return new Promise((resolve) => {
    simonBtns[buttonIndex].classList.add("active");
    simonBtnsAudio[buttonIndex].play();
    setTimeout(() => {
      simonBtns[buttonIndex].classList.remove("active");
      resolve();
    }, 400);
  });
}
function sequencePlayDelay() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, 400);
  });
}

function lockInput() {
  return new Promise((resolve) => {
    acceptingInput = false;
    simonBtns.forEach((btn) => {
      btn.removeEventListener("click", handleUserClick);
    });
    resolve("Removed all event Listeners");
  });
}
function unlockInput() {
  return new Promise((resolve) => {
    acceptingInput = true;
    simonBtns.forEach((btn) => {
      btn.addEventListener("click", handleUserClick);
    });
    resolve("Added back all event listeners");
  });
}

function handleUserClick(e) {
  if (acceptingInput) {
    processUserInput(Number(e.target.dataset.button));
    simonBtnsAudio[Number(e.target.dataset.button)].play();
  } else {
    return;
  }
}

function processUserInput(clickedBtnIndex) {
  userSeq.push(clickedBtnIndex);
  let gameStatus = {
    correctSoFar: true,
    roundComplete: false,
  };
  if (userSeq[userSeq.length - 1] != gameSeq[userSeq.length - 1]) {
    gameStatus.correctSoFar = false;
  }
  if (userSeq.length == gameSeq.length) {
    gameStatus.roundComplete = true;
  }
  handleRoundResult(gameStatus);
}

function handleRoundResult(status) {
  let { correctSoFar, roundComplete } = status;
  if (correctSoFar == true && roundComplete == true) {
    startNewRound();
  } else if (correctSoFar == false) {
    endGame();
  } else if (correctSoFar == true && roundComplete == false) {
    return;
  }
}
function endGame() {
  resetGame();
  wrongAudio.play();
  wrongAudio.currentTime = 0;
  body.style.backgroundColor = "rgb(255, 0, 64)";
  setTimeout(() => {
    body.style.backgroundColor = "rgb(51, 51, 63)";
  }, 250);
}

function resetGame() {
  userSeq = [];
  gameSeq = [];
  level = 0;
  acceptingInput = false;
  gameActive = false;
  showLevel.textContent = `Click Start`;
}

function roundStartDelay() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve();
    }, 1000);
  });
}

startBtn.addEventListener("click", startGame);
resetBtn.addEventListener("click", resetGame);
