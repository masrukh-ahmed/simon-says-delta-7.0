# Simon Says — project summary

This is a small **Simon Says** game I picked up again after leaving it unfinished months ago. I couldn’t figure out the core game logic earlier, so I rebuilt the whole thing from scratch with help from ChatGPT to understand where I was going wrong. I plan to reimplement the logic by myself later, but for now this is a short, honest summary of what I built, what was broken, and what I learned.

---

## What the game does (short)

- The game generates a sequence of colored buttons (the “game sequence”).
- The player must repeat the sequence by clicking the colored buttons.
- Each round the sequence grows by one.
- If the player presses a wrong button, the round ends.
- There is start/reset control and basic UI feedback for active buttons.

---

## How to run

1. Open `index.html` in a browser.
2. Click **Start** to begin.
3. Watch the pattern play, then repeat it by clicking the colored buttons.

---

## Major mistakes I made (and the real fixes)

1. **Bad mental model of Promises / `resolve()`**

   - Wrong idea: thinking `resolve()` runs and waits for code inside it.
   - Reality: `resolve()` only signals completion. Any timers must call `resolve()` inside their callback.
   - Fix (correct pattern):

   ```js
   function playBtn(num) {
     return new Promise((resolve) => {
       colorBtns[num].classList.add("active");
       setTimeout(() => {
         colorBtns[num].classList.remove("active");
         resolve();
       }, 300);
     });
   }
   ```

   - Takeaway: `await` only pauses for the Promise to resolve — `resolve()` must happen after the async work finishes.

2. **Using event handlers with the wrong assumptions**

   - Wrong: passing a function that expects an array as an event handler and using `this` blindly. The handler receives an `Event` object, not your game array.
   - Fix: separate the handler that reads `event` from the logic that processes an index. Example pattern:

   ```js
   function onColorClick(e) {
     const idx = Number(e.currentTarget.dataset.button);
     handlePlayerInput(idx);
   }
   colorBtns.forEach((btn) => btn.addEventListener("click", onColorClick));
   ```

   - Takeaway: always read `event.currentTarget`/`event.target` explicitly in handlers.

3. **No input lock during playback**

   - Problem: user clicks are accepted while the board is flashing, causing interleaving and wrong states.
   - Fix: use a boolean `acceptingInput` (false while playback is running). Unlock only after `await playSequence(...)`.

   ```js
   let acceptingInput = false;
   async function handleRound() {
     acceptingInput = false;
     await playSequence(gameSeq);
     acceptingInput = true;
   }
   ```

4. **Not awaiting async playback**

   - Problem: calling `playSequence(...)` without `await` allowed user logic and playback to run together.
   - Fix: always `await playSequence(...)` so playback finishes before enabling input.

5. **Name typos and confusing identifiers**

   - Problem: `let updatedUserSeq = updatedUserSeq(userSeq);` — function/variable collision and typo.
   - Fix: use clear verb names for functions and nouns for state: `const newUserSeq = updateUserSequence(userSeq)`.

6. **Mutation vs purity**

   - Problem: functions sometimes mutated arrays passed in, which made flow harder to reason about.
   - Fix: decide one approach and stick to it. Prefer explicit mutation in a single place or return new arrays. Document the choice.

7. **Missing cancellation / leftover timers**

   - Problem: resetting the game didn’t clear pending timeouts, so buttons could flash after reset.
   - Fix: store timeout IDs and `clearTimeout()` them on reset/stop.

8. **Sequence check logic**

   - Problem: checking full-array equality only at the end. That gives worse UX.
   - Fix: check incrementally on each user input: compare the latest user entry with the corresponding game value and reject immediately on mismatch.

---

## Final takeaway (short)

The game works now, but the original attempt taught me the things I didn’t understand: how promises resolve, how to sequence async UI with `await`, event-handler signatures, and why you must lock input during playback. The code is functional but still not perfectly clean — I know the next step is to centralize state, avoid global mutable variables, split responsibilities into small functions, and add robust reset/cancel handling. I’ll refactor this later and try to write the logic from scratch without help.
