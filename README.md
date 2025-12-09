1. Revisited the concept of Asynchronous Javascript, where I had completely forgotten about how to write promises and what it's syntax does. the core mistake was assuming that any code placed inside resolve() would be executed and waited for. This is an incorrect mental model. The misunderstanding was treating resolve() as if it controls execution or delays the promise, when in reality it does neither. The incorrect assumption was:

“resolve() runs the code we provide and waits until that code finishes.”

Based on this belief, the following broken pattern was attempted:

resolve(
element.classList.add("active");
setTimeout(() => {
element.classList.remove("active");
}, 300);
);

This fails for two important reasons. First, resolve() can only accept a single value, not multiple statements. More importantly, calling resolve() immediately marks the promise as fulfilled, regardless of any setTimeout or asynchronous task scheduled afterward. As a result, await stops waiting instantly, and execution continues without any delay.

The correct concept is that a Promise represents work that finishes later, and resolve() is only a signal that this work is complete. It does not execute logic, create delays, or wait for timers. All logic runs normally, and resolve() must be called after the asynchronous operation has finished.

The proper mental model is:

Code runs first → asynchronous work happens → resolve() signals completion.

That’s why the correct implementation places resolve() inside the setTimeout callback:

return new Promise(resolve => {
element.classList.add("active");
setTimeout(() => {
element.classList.remove("active");
resolve();
}, 300);
});

In this version:

The button activates immediately.

The timer delays the operation.

The promise is resolved only after the delay finishes.

await correctly pauses execution until the visual action completes.

Correct takeaway

resolve() does not run or delay code.

setTimeout does not pause execution by itself.

await only waits for a Promise to resolve.

A Promise must be resolved after the asynchronous task completes, never before.

Remember this rule:

If resolve() is called before the async task finishes, await becomes useless.

2. Here is my first game logic which depended too much on functions, and I was totally wrong in understanding how the game actually works. Here are the mistakes:
   const userSeq = [];
   const gameSeq = [];
   let level = 0;

//selecting DOM elements
const startBtn = document.querySelector(".start-btn");
const colorBtns = Array.from(document.querySelectorAll(".all-btns div"));

//list of all functions

function generateRandomNum() {
//generates random number between 0 and 4, which later will be used for playing different colored buttons
return Math.floor(Math.random() \* 4);
}
function checkSequence(userSequence, gameSequence) {}

function updateGameSequence(seq) {
seq.push(generateRandomNum());
return seq;
}
function updateUserSequence(userSequence) {
userSequence.push(this.dataset.button);
return userSequence;
}

async function handleGame(userSeq, gameSeq, level) {
let updatedGameSeq = updateGameSequence(gameSeq);
playSequence(updatedGameSeq);
let updatedUserSeq = updatedUserSeq(userSeq);
}

function playBtn(num) {
return new Promise((resolve) => {
colorBtns[num].classList.add("active");
setTimeout(() => {
colorBtns[num].classList.remove("active");
resolve();
}, 300);
});
}
function buttonDelay() {
return new Promise((resolve, reject) => {
setTimeout(() => {
resolve();
}, 200);
});
}

async function startGame() {
handleGame([], [], 1);
}

async function playSequence(sequence) {
for (let i = 0; i < sequence.length; i++) {
await playBtn(sequence[i]);
await buttonDelay();
}
}

startBtn.addEventListener("click", startGame);

colorBtns.forEach((button) => {
button.addEventListener("click", updateUserSequence);
});

• Wrong assumptions about event handler signatures and this: Your updateUserSequence(userSequence) function expects an array but you passed it as an event handler. The browser will call that handler with an Event object, not with your userSequence. Additionally, relying on this.dataset.button inside a function passed directly to addEventListener is fragile unless you are sure this will be the element (it will be if the handler is a normal function reference on the element, but not if you use arrow functions or bind contexts elsewhere). The right mental model: an event handler receives an event; read event.currentTarget or event.target.dataset.whatever explicitly inside that function, don’t rely on this. Also separate the handler (which extracts the index) from the logic that processes the index (which should accept a plain number). This separation avoids signature confusion.

• Not modelling the input lock (acceptingInput): You never set a lock while playSequence is running. That means user clicks can be processed while the board is flashing, causing interleaving and weird states. Always lock input before starting playback and unlock only after playSequence resolves. Think: when the game is showing the pattern the user should be passive — enforce it.

• Asynchronous sequencing errors — not awaiting playback: In handleGame you call playSequence(updatedGameSeq); and then immediately attempt to update user sequence. If playSequence is asynchronous, you must await it before you allow the user to interact. Otherwise everything happens concurrently. The correct model: await playSequence(...) → unlockInput() → now wait for user clicks.

• Name collision and typos: let updatedUserSeq = updatedUserSeq(userSeq); — that’s a broken call: you used a variable name as a function. Use clear verbs for functions and nouns for variables (updateUserSequence() vs userSequence). Proofread identifiers — JS won’t forgive these.

• Mutating arrays vs returning new arrays: updateGameSequence(seq) { seq.push(generateRandomNum()); return seq; } mutates the passed array. That’s OK if you design around mutation, but it’s safer and easier to reason about to return a new array or clearly document mutation. Prefer either gameSequence.push(...) in a single place, or return a new array from appendRandomMove(gameSequence) so you avoid surprising side effects.

• playBtn initial bug vs promise: earlier you had a playBtn that didn’t return a promise and an async playSequence that awaited it — that never worked. The right mental model: await only works on Promises. playBtn must return a Promise that resolves only after the button’s flash is complete. Inside that promise you perform the UI changes and call resolve() in the timer callback. Don’t attempt to pass UI-changing expressions into resolve(...) as if that will schedule them — resolve() is a notifier, not a wrapper. Put the UI changes immediately where they happen, and call resolve() when done. Example conceptually: add class, setTimeout -> remove class, then call resolve().

• Using resolve() incorrectly: you tried resolve(colorBtns[num].classList.add("active"); setTimeout(...);); — syntactically invalid and conceptually wrong. resolve() accepts a value when you want the Promise to resolve with a value; you don’t put the whole operation inside resolve(). Instead perform changes and then call resolve() after the timeout. Think of the promise body as an imperative script: do stuff, then call resolve().

• Sequence checking logic: Your checkSequence(user, game) was empty. The right approach is incremental: each time the user clicks, compare userSequence[userSequence.length-1] with gameSequence[userSequence.length-1]. If mismatch -> immediate failure. If equal and lengths match -> round win. If equal and length less than gameSequence -> continue waiting for more input. Implementing full-array equality checks only after the user completes the whole sequence is a weaker UX because you should reject early at the first wrong press.

• No cancellation on reset: You didn’t store or clear timeouts in timeoutId. If the user resets mid-playback, you can end up with residual timeouts that will flash buttons unexpectedly. Keep the id and clearTimeout on reset/stop.
