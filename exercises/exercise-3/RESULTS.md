# Exercise 3 — Model Bake-off Results

> Fill in every section. Replace all _(placeholder)_ text with your own
> observations. `npm run check:exercise -- 3` (from the repository root) checks
> the answer fields; this quoted instruction's example placeholder can stay.
> You must run and compare the models yourself; the check cannot observe that.

**The task:** generate a Playwright login test + page object for the sample
app, three times, using three different model tiers via the **model picker**.

Valid demo credentials: `standard_user` / `secret_sauce`

---

## Run 1 — Auto

- **Model shown in picker:** Copilot fusion
- **Time to a working test:** 20 seconds
- **Correctness / rework needed:** No reworks needed
- **Notes:** used 2.1 credits using GPT-6.1 Terra. Also ran the typecheck which was nice

## Run 2 — Fast / lightweight model

- **Model used:** Claude Haiku 5.5
- **Time to a working test:** 17 seconds
- **Correctness / rework needed:** No reworks needed
- **Notes:** Somehow gave more info when the tests ran. Used 1.1 credits

## Run 3 — Reasoning model

- **Model used:** Claude opus
- **Time to a working test:** 16 seconds
- **Correctness / rework needed:** No reworks needed
- **Notes:** 22.4 credits used. Goes into a lot of details when it comes to the reasoning of why it did something and explanations of things. 

---

## Verdict

**Which tier would you reach for day-to-day, and why?**

Most likely the Auto, in this case copilot fusion. It seems to know when to step up the model to meet the complexity of the task that it calculates at the beginning. No reworks needed to be done and it knew when dependencies were missing which i wasn't aware of. It seems reliable enough but of course still needs human oversight. 

**When is it worth stepping up to a reasoning model?**

More complex tasks or tasks where i'm not too sure how to proceed.
