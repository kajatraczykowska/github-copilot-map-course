# GitHub Copilot: From Zero to Agent

The hands-on exercise repository for the **Kainos GitHub Copilot MAP course**.

Work through **8 numbered exercises** that take you from your first inline
completion all the way to orchestrating custom AI agents. Each session follows
the **MAP** model — **M**aster (short theory) → **A**ccomplish (hands-on) →
**P**rogress (recap + what's next) — and is roughly **70% hands-on**.

<!-- COMPLETION_BADGE_PLACEHOLDER -->
![Course Complete](https://img.shields.io/badge/GitHub%20Copilot%20MAP%20Course-Complete%20%E2%9C%93-brightgreen?style=for-the-badge&logo=github)
<!-- END_COMPLETION_BADGE -->

---

## Before you start

- A **GitHub account** (a personal account is fine — you will fork this repo to it).
- A **GitHub Copilot licence** enabled on your account. Some model tiers depend
  on your org's plan — request access via IT if you don't already have it.
  You will explore model tiers in Exercise 3.
- **VS Code** with the **GitHub Copilot** and **GitHub Copilot Chat** extensions
  installed, **or** a browser — a one-click Codespace needs nothing local at all.
- For the local VS Code path, install **Node.js 20** (the version used by the
  course checks) and npm. Codespaces supplies these for you.

---

## Two ways in — pick either

Every exercise works **identically** in both paths.

### Path A — One-click GitHub Codespace (zero local setup)

1. **Fork** this repository into your own GitHub account (top-right **Fork**).
   The fork is your own repository; you do not need to create another one.
2. On **your fork**, select **Code → Codespaces → Create codespace**.
3. The devcontainer installs Node, the Copilot extensions, and all npm
   dependencies automatically.
4. Enable GitHub Actions on your fork and allow workflows to write repository
   contents (see **Progress tracking** below).
   **Follow the exercise READMEs** in order, starting with Exercise 1.

### Path B — Fork & open locally in VS Code

1. **Fork** this repository to your GitHub account. The fork is your own
   repository; you do not need to create another one.
2. **Clone** your fork and open it in VS Code:
   ```bash
   git clone https://github.com/<your-username>/github-copilot-map-course.git
   cd github-copilot-map-course
   code .
   ```
3. When prompted, install the **recommended extensions** (GitHub Copilot +
   Copilot Chat) — they're listed in `.vscode/extensions.json`.
4. Install all dependencies (once, from the repo root):
   ```bash
   npm install
   ```
5. Enable GitHub Actions on your fork and allow workflows to write repository
   contents (see **Progress tracking** below).
6. **Follow the exercise READMEs** in order, starting with Exercise 1.

> Work on your fork's default branch for the simplest experience. Your fork is
> separate from the course repository. Each push runs your fork's checks; when
> all **8 automated checks** pass, its README receives a completion badge.
> Exercise 8 also requires you to run and observe the agents in VS Code; the
> automated check cannot verify that interaction.

---

## Course map — 8 sessions

| # | Exercise | Level | ~Time | What you'll practise |
|---|----------|-------|-------|----------------------|
| 1 | [Your first Copilot suggestions](./exercises/exercise-1/README.md) | 🟢 Beginner | ~15m | Inline completions, alternative suggestions, `/explain`, `/fix` |
| 2 | [Effective Prompting](./exercises/exercise-2/README.md) | 🟢 Beginner | ~25m | Prompt quality kata, iterating on output |
| 3 | [Choosing the Right Model](./exercises/exercise-3/README.md) | 🟢 Beginner | ~30m | Model picker, tier trade-offs (Playwright bake-off) |
| 4 | [Copilot in Your Daily Workflow](./exercises/exercise-4/README.md) | 🟡 Intermediate | ~40m | TDD with `/tests`, `/fix`, `/doc`, runner script |
| 5 | [Beyond Functional Testing](./exercises/exercise-5/README.md) | 🟡 Intermediate | ~30m | Accessibility (axe-core), WCAG fixes, defect report |
| 6 | [Customisation & Context Control](./exercises/exercise-6/README.md) | 🟡 Intermediate | ~30m | `.github/copilot-instructions.md`, context shaping |
| 7 | [Agent Mode & Skills](./exercises/exercise-7/README.md) | 🔴 Advanced | ~40m | One prompt → REST endpoint + tests + OpenAPI |
| 8 | [Subagents & Custom Agents](./exercises/exercise-8/README.md) | 🔴 Advanced | ~45m | Custom `.agent.md` agents, orchestration |

Difficulty ramps **3 Beginner → 3 Intermediate → 2 Advanced**.

---

## Responsible use & security

Copilot accelerates you, but you own what you commit. Before you start, read
**[GUARDRAILS.md](./GUARDRAILS.md)**. In short:

- Always **review** AI-generated code — if you can't explain it, don't ship it.
- **Never** paste secrets, credentials, or PII into prompts.
- Treat output like **third-party code**; give it a security/OWASP once-over.
- Mind **licensing** and your org's AI policy.

---

## Progress tracking

On your fork, open **Actions** and enable workflows if prompted. In **Settings →
Actions → General → Workflow permissions**, allow read and write permissions
so the course can commit your progress. If your organisation prevents this,
ask an administrator; the checks can still report results without writing the
badge, but the **Record progress** job will fail if it cannot push its update.

After each exercise, run its local check from the repository root as shown in
its README:

```bash
npm run check:exercise -- N
```

Replace `N` with the exercise number (1–8). Exercises 3 and 5 also need
Chromium; install it using the command in their READMEs. The same exercise
check command runs locally and in GitHub Actions. Change the exercise files,
not the shared checks, to fix a failed submission.

Once the check passes, stage the files named in the exercise README and run:

```bash
git status
git diff --cached
git commit -m "Complete exercise N"
git pull --rebase
git push
```

Replace `N` in the commit message with the exercise number. Review the staged
changes before committing, and never commit secrets. The pull incorporates
progress commits that Actions may have added to your branch; resolve any
conflicts before pushing.

Open **Actions → Course checks** on your fork and select the latest run. Each
exercise has its own job: unfinished exercises will normally fail, while
completed exercises should pass. Open a failed job to see its error; a setup
or infrastructure failure can also cause a failure. Exercise 8 additionally
requires the manual pipeline run described in its README. If **Verify course
checks** fails, progress is not updated; inspect that job before retrying.

The final job updates `.github/completion/` and the badge from that run's
results, removing markers when checks stop passing. Progress is written to the
branch you pushed; the badge on your fork's main page reflects its default
branch. A newer push cancels an older run so outdated results are not recorded.
If the branch changes while progress is being committed, rerun the checks on
the latest commit.

### What the checks verify

| Exercise | Automated verification |
|----------|------------------------|
| 1 | Utility behaviour, including the average calculation, plus TypeScript checking |
| 2 | All three CSV filters, whitespace and blank-line handling, and completed reflection fields |
| 3 | Both learner-written login tests without skips, an independent page-object login check, and completed model-comparison fields |
| 4 | The new API operation and JSDoc, at least six passing learner tests without skips or pending tests, and accurate summary output for passing and failing runs |
| 5 | The learner's accessibility tests, an independent critical/serious axe scan, keyboard access and activation of both cart buttons, and a non-empty defect report |
| 6 | At least three instruction bullets, exported GBP formatting behaviour, and TypeScript checking |
| 7 | Independent deletion/status/error checks, at least seven passing learner tests without skips or pending tests, and the OpenAPI delete operation's 204/404 responses |
| 8 | Three agent definitions in the repository-root `.github/agents/` folder, YAML frontmatter with names/descriptions, role/instruction text, and no TODO markers |

A green check confirms the tested requirements, not every aspect of your work.
Review your generated code, tests, reflections, and reports yourself. In
particular, **Exercise 8's check does not invoke Copilot or any agent**: run the
orchestrator and observe both subagents yourself before calling it complete.
The badge records automated results, not proof of that manual run.

### Show it off

When complete, the badge Markdown is:

```markdown
![Course Complete](https://img.shields.io/badge/GitHub%20Copilot%20MAP%20Course-Complete%20%E2%9C%93-brightgreen?style=for-the-badge&logo=github)
```

After passing the automated checks and completing the manual exercise steps,
add it to your **profile README** to show you finished.

---

## Repository layout

```
exercises/
  exercise-1/ … exercise-8/    # one folder per session, each with its own README + starter/
.devcontainer/                 # Codespaces / local devcontainer (Node + Copilot)
.vscode/extensions.json        # recommends the Copilot extensions for local VS Code
.github/
  workflows/                   # coordinated course and exercise checks
  checks/                      # local and GitHub Actions verification
  agents/                      # Exercise 8 custom-agent definitions
  copilot-instructions.example.md   # reference for Exercise 6 (does NOT auto-apply)
  ISSUE_TEMPLATE/              # optional progress-tracking issue
GUARDRAILS.md                  # responsible-use & security guardrails
```

> Reference solutions are **not** included in the exercise folders or linked
> from their READMEs — the checks validate your own work.

---

## Facilitator notes

- Delivered live as **8 sessions** (~30–80 min each), roughly **70% hands-on /
  30% theory**, following the MAP structure.
- Participants fork to their **personal** GitHub accounts and work at their own
  pace; a recommended cadence is ~1 week between sessions so learners use
  Copilot on real work in between.
- Run `npm run test:checks` from the repository root after changing verification
  code. The **Verify course checks** job runs these regression tests too.
- GitHub Actions installs dependencies with `npm ci` and installs Chromium for
  Exercises 3 and 5. Exercise jobs run independently; only the final job writes
  progress, using the results from that run.
- Exercise 8 needs a live demonstration or learner observation of the actual
  delegation. Its green configuration check alone is not evidence that the
  pipeline ran successfully.

Good luck, and enjoy building with Copilot! 🚀
