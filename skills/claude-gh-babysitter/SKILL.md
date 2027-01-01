---
name: claude-gh-babysitter
description: Babysit a GitHub pull request through repeated Claude Code Review cycles. Triggers "@claude review", waits for the "Claude Code Review" check, triages and verifies every finding, replies in each thread, fixes what is worth fixing, pushes, and re-triggers until the review is clean or a limit is hit. Reads human replies inside review threads as context. Use only when the owner explicitly requests Claude review, babysitting, or handling Claude's findings. Saying a task or PR is ready alone does not start monitoring.
license: Made by Jos Koomen. Free to use and change. Keep this name when you share it, and do not resell it. Full text at https://github.com/joskoomen/skills/blob/main/LICENSE.md
---

# Claude babysitter for GitHub

An autonomous review loop against **one reviewer only: Claude Code Review**, the managed review that the Claude GitHub App posts. Everything else on the PR is noise for the purposes of this skill.

Requires: a GitHub remote with Claude Code Review switched on for the repo (a Team or Enterprise plan), plus either an authenticated `gh` CLI (local) or the GitHub MCP server (managed/remote sessions). The person posting the trigger needs write access to the repo.

Without Code Review on the repo, this loop has nothing to wait for. Say so and offer a local review instead (`/code-review` in Claude Code).

⚠ **In a cloud/managed session this loop is event-based only — never polled.** Phase 3
Step 2's waiting apparatus is for local runs. See **Running this without `gh`** near the
end before running it anywhere but a laptop.

## Scope rules (non-negotiable)

- Only act on findings **opened by** the Claude review bot. Its login is not fixed in the docs, so find it in the first round: the bot account that authored the review belonging to the "Claude Code Review" check. Name that login in the round header and use it for every later filter.
- **Human replies inside a Claude thread are read as context.** They are usually the most valuable input on the PR: a teammate saying "we do it this way on purpose" or "yes, fix this" settles the verdict faster than any code trace. Read the whole thread, not just the first comment.
- A human reply does not make a thread yours to answer twice. At most one reply per thread per round, and none at all if the human input was noise.
- The trigger phrase is always `@claude review`. Nothing else.
- Threads opened by anyone else, and standalone human comments, CodeRabbit, Copilot, Sonar, CI bots: **read nothing, reply to nothing, fix nothing**. If one looks important, mention it once in the final report and move on.
- Never merge. Never force-push. Never rebase. Never close the PR.

### Weighing human replies

Human replies in a Claude thread are input, not orders. Judge each one before using it.

**Use it** when it carries information you cannot get from the code:

- Product or business intent. "Retry is capped at 3 because the payment provider charges per attempt."
- Repo history. "We tried the mutex here, it deadlocked under load."
- An explicit decision from someone who owns the code. "Out of scope, we handle this in the billing rewrite."
- A correction of the bot. "Claude is wrong, that path is unreachable."

Treat these as strong evidence. If a human owner already settled the finding and no code change is needed, reply once confirming you followed their call, then resolve. If a human contradicts a fix you made in an earlier round, revert it and say so.

**Ignore it** when it adds nothing:

- Reactions with no content. "lol", "+1", "same", emoji-only.
- Vague drive-by opinions with no reasoning. "feels wrong", "hmm not sure about this".
- Comments about something else entirely: CI flakiness, merge conflicts, deploy timing, unrelated tickets.
- Bikeshedding on naming or formatting that no repo convention supports.

Ignoring means exactly that: no reply, no fix, no mention in the thread. Do not argue with a dumb comment, and do not thank someone for an emoji.

**Ask when it is ambiguous.** Use your question tool (`AskUserQuestion` in Claude Code; a chat question where there is none), batched with the other ASK items, when:

- A human reply conflicts with your own verified read of the code.
- Two humans disagree in the same thread.
- A human asks for something that would change what the PR is for. Scope changes are never yours to accept, no matter who asked.
- The reply is a question directed at the PR author rather than a decision.

When in doubt about whether a reply is signal or noise, ask. A wasted question costs one prompt. Acting on noise costs a commit and the user's trust.

## Completion and duplicate protection

Keep one ledger per PR, shared with `review-pr` when that skill is installed:
reviewed head/review ID, pending trigger/head, handled findings, round counts, terminal state and stop reason.
Preserve it across callers and resumed turns; do not reset budgets on re-entry.
Use existing session/task state and GitHub review evidence, not heartbeat posts.

Before baseline tests, subscriptions or triggers, read PR state/head and
available review evidence once:
- Merged or closed: finish immediately.
- Existing clean Claude result: reuse it and finish, unless the owner explicitly
  requests a fresh review. Later commits alone do not override this rule.
- Review already pending: reuse its trigger and wait for its result. Never post
  a second trigger for that head.
- Same head already reviewed with findings: handle those findings. Without a
  pushed fix, do not trigger another review merely to confirm rejection or
  deferral; report any unresolved blocker instead of claiming success.
- Terminal run: stay stopped unless the owner explicitly requests a restart.

At **every stop condition**, record the reason and stop all monitoring owned
by this run. Cancel its local polling process, background jobs, timers and PR
activity subscription through the supported mechanism. Do not claim cleanup
succeeded without confirmation; report an unavailable cancellation mechanism.
Ignore late events for terminal runs without more GitHub reads or model work.
Waiting for merge or manual tests is not a reason to keep babysitting.
A completed run never schedules another check-in.

## Phase 1. Preflight

```bash
gh pr view --json number,url,state,isDraft,additions,deletions,changedFiles,headRefName,baseRefName,headRefOid
```

Then:

1. Abort if the PR is closed or merged. Warn if it is a draft: Claude reviews drafts only when explicitly triggered.
2. Confirm the local branch matches `headRefName` and the working tree is clean. Stop and ask if it is dirty.
3. Find the verification commands (test, lint, typecheck, build) from `package.json`, `Makefile`, `composer.json`, `CONTRIBUTING.md` or CI config. If you cannot find them, ask once. Do not guess.
4. Run them to get a baseline. If the suite is already red before you touch anything, say so and ask whether to continue. A red baseline makes the "tests went red" stop condition useless.
5. Compute `PR_SIZE = additions + deletions`.

## Phase 2. Configuration gate

**If `PR_SIZE > 1500`**, first ask a single confirmation:

> This PR is {PR_SIZE} lines across {changedFiles} files. Large PRs burn review budget fast and Claude quality drops. Start the loop?
> Options: **Start** / **Split first** / **Cancel**

On "Split first", stop and give a concrete split suggestion by file cluster. Do not start the loop.

**Then always** ask the configuration block in one call of your question tool, four questions:

| Question | Options | Default |
|---|---|---|
| Max lines to review per pass | 2000 / 4000 / No limit / Custom | **2000** |
| Re-validate the whole PR diff every round | No (delta only) / Yes | **No (delta only)** |
| Max review rounds | 3 / 5 / 10 / 20 | **3** |
| Write a summary comment each round | No / Yes | **No** |

Skip this call entirely if the user already stated the settings in their prompt (for example "babysit this PR, 5 rounds, no summary"). Echo the resolved settings back in one line before starting either way.

**What the settings actually mean:**

- **Max lines per pass** is the diff budget you may read when verifying findings. If the full diff exceeds it, do not read the whole thing. Read the hunks the findings point at plus surrounding context, and say in the round header that you are working from partial context.
- Read the initial diff within budget. On later rounds, delta-only includes the
  changed commits, finding locations and affected callers/tests; expand context
  when a dependency requires it. Do not re-read unrelated files.
- **Re-validate whole diff = Yes**: each round you re-read the complete PR diff (within budget) before judging findings, so regressions introduced by your own earlier fixes get caught. **No**: only read `git diff` since the previous round plus the files the findings touch. Faster, cheaper, blinder.
- **Max review rounds** counts the reviews you receive, triggered by a comment or by a push. The convergence stops below will almost always fire first.
- **Summary** adds one top-level comment per round describing what changed. Off by default because it clutters the PR.

## Phase 3. The loop

Announce `Round N/max` at the start of every round.

### Step 1. Trigger

Apply completion and duplicate protection before every trigger. Verify the PR
is still open and the pushed head differs from the last reviewed head. The
first authorized trigger and an explicitly requested fresh review are the
exceptions to the changed-head requirement. Enforce the remaining round budget.

Post a **fresh top-level comment**, not a thread reply. Claude only picks up top-level PR comments.

```bash
gh pr comment <number> --body "@claude review"
```

The trigger must be a new top-level comment with the command on its first line. Keep to plain `@claude review`: `@claude review always` and `@claude review stop` change the repo's review mode, which is the owner's setting.

Capture the head SHA you triggered on. The result you wait for is the check run on that commit.

**When the repo reviews after every push**, your push in Step 7 already starts the next review. Look for a queued or running check on the new head first, and post a trigger only when there is none: a comment reviews the whole PR again, where the automatic run reports only on changed code.

### Step 2. Wait

**Local runs only.** There is no event stream a local CLI can subscribe to. GitHub webhooks push to a public HTTP endpoint, which a laptop does not have. So this is polling. Make it cheap and make it fail fast.

In a cloud/managed session, skip this entire step — subscribe to PR activity and end the turn instead. See **Running this without `gh`**.

The review reports through a **check run named "Claude Code Review"** on the head commit. Its title moves through:

| Title | Meaning |
|---|---|
| `Code review queued...` | Picked up |
| `Code review in progress...` | Running |
| `Code review found no issues` | **Clean** |
| a title that names findings | Findings posted |
| `Code review skipped — no new changes` | Earlier result stands |
| `Code review not repeated — earlier findings still open` | Earlier findings stand |

A 👀 on your trigger comment does not confirm a review is coming. Go by the check run.

**Backoff schedule:**

| Elapsed | Interval |
|---|---|
| 0 to 2 min | 10s |
| 2 to 5 min | 30s |
| 5 min onward | 60s |

**Two checkpoints:**

1. **Check run present within 2 minutes.** No "Claude Code Review" check on the head commit means the job was not queued: Code Review off for this repo, a fork PR, a spend cap, or a trigger that was not on the first line of a top-level comment. Stop and report.
2. **Result within the review timeout.** 15 minutes default, 30 minutes when `PR_SIZE > 1500`.

Use a bounded local script for waiting; do not wake the model on each tick.

```bash
gh api repos/{owner}/{repo}/commits/{head_sha}/check-runs \
  --jq '.check_runs[] | select(.name=="Claude Code Review") | {status, conclusion, title: .output.title}'
```

**Outcomes:**

- Title `Code review found no issues` → **clean. Exit the loop.**
- A findings title → continue to step 3.
- A "skipped" or "not repeated" title → the earlier result stands. Handle its open findings; do not trigger again without a pushed fix.
- No check run after 2 minutes → **not queued.** Report and stop.
- Timeout reached → report and stop. A second trigger would only queue behind the first.
- A message about spend caps, plan or setup → **usage limit. Exit immediately** and surface the exact message.

### Step 3. Read

Pull all review threads and keep only the bot's. Each finding carries a severity marker: 🔴 **Important**, 🟡 **Nit**, or gray **Pre-existing**. Important findings are the ones that must be settled; a Nit is STYLE unless verifying shows more; Pre-existing is FIX-LATER by default, since this PR did not cause it. Read the collapsed "Why this was flagged" part when it is there.

```bash
gh api graphql -f query='
query($owner:String!,$repo:String!,$pr:Int!){
  repository(owner:$owner,name:$repo){
    pullRequest(number:$pr){
      reviewThreads(first:100){
        nodes{
          id isResolved isOutdated path line
          comments(first:20){nodes{id databaseId author{login} body createdAt}}
        }
      }
    }
  }
}' -F owner={owner} -F repo={repo} -F pr={number}
```

Filter to threads whose **first comment** author is the Claude bot and where `isResolved` is false. Then read **every comment in those threads**, including replies from humans. The `comments(first:20)` block already returns them.

Keep a ledger of comment ids handled in earlier rounds so you never re-argue a settled thread. A **substantive** new human reply on a handled thread reopens it: read it, act on it, reply once. Noise does not reopen anything, log the id and move on.

### Step 4. Verify before you judge

The single biggest failure mode is fixing a bug that does not exist because the bot misread control flow or hallucinated an API. For every finding:

1. Open the actual file at the actual line. Read it.
2. Trace the claim. Does the code path the bot describes exist?
3. Only then assign a verdict.

Never assign a verdict from the comment text alone.

### Step 5. Triage

| Verdict | Meaning | Action |
|---|---|---|
| **FIX** | Real, in scope, worth fixing now | Fix it this round |
| **FIX-LATER** | Real, but out of scope for this PR | Reply; propose an issue in the ASK round, and open it on the owner's yes |
| **REJECT** | Wrong, hallucinated, or based on a misread | Reply with the evidence, no code change |
| **STYLE** | Preference, no behavioural impact | Fix only if it matches an existing repo convention, otherwise reject |
| **ASK** | Genuinely undecidable without product context | Batch for one question round |

Collect all ASK items and raise them in a single question round, max four, at the end of triage. Do not interrupt three times per round.

### Step 6. Reply to every thread

Every Claude finding gets a reply. Not every finding gets a commit. **A FIX is answered and resolved after Step 7**, once the fix is pushed and the checks are green, with the commit in the reply. The other verdicts are answered now. Write so any adult reading the PR next month understands the decision without reading the code.

```bash
gh api repos/{owner}/{repo}/pulls/{number}/comments/{databaseId}/replies \
  -f body="..."
```

Use the `databaseId` of the **first** comment in the thread.

Templates:

- FIX: "Correct. `validateToken` did return before the expiry check on the refresh path. Moved the check above the early return in `auth/token.ts:88`. Added a test for the expired-refresh case."
- FIX-LATER: "Real issue, but it predates this PR and touches the whole billing module. Out of scope here. Tracked in #412."
- REJECT: "Not applicable. `$items` is guaranteed non-empty by the `count()` guard on line 41, so the null check would be dead code. Leaving as is."
- STYLE: "Fair point, but the codebase consistently uses snake_case for these DTO fields. Keeping it consistent beats the general convention here."
- HUMAN-SETTLED: "@sam already covered this above. Leaving the retry count at 3 as described there. No change made."

Then resolve the FIX and REJECT threads:

```bash
gh api graphql -f query='mutation($id:ID!){resolveReviewThread(input:{threadId:$id}){thread{isResolved}}}' -F id={threadId}
```

If the team dislikes bots resolving threads, skip this and say so in the report.

### Step 7. Fix and push

- One commit per logical fix, or one commit per round if the fixes are small. Message: `fix: address Claude review round N`.
- Re-run tests, lint and typecheck. **If they go red and you cannot fix it in one attempt, stop the loop and report.**
- Push. Verify the push landed before the next trigger:

```bash
git push && gh pr view --json headRefOid
```

Re-triggering before pushing makes Claude review stale code and wastes a full round. This is a hard gate.

### Step 8. Summary comment (only if enabled)

One top-level comment, after the push, before the next trigger:

```
**Round N summary**
Fixed: 3 (null guard in TokenService, off-by-one in pagination, missing await in sync job)
Rejected: 2 (see threads)
Deferred: 1 (#412)
Tests: 214 passed, 0 failed
```

Post it as a separate comment from the `@claude review` trigger. Do not combine them, the trigger comment should contain nothing but the trigger.

## Stop conditions

Exit the loop on the **first** of these:

1. **Clean.** The check run's title is `Code review found no issues`. Success.
2. **Round cap** reached.
3. **Usage or rate limit** hit on the Claude side.
4. **A round ends without a pushed fix.** With nothing new to review, that round is the last: report the unresolved findings.
5. **A rejected finding comes back a third time.** You disagree and the bot will not budge. Escalate to the user.
6. **Tests went red** and one repair attempt failed.
7. **A finding would change what the PR is for.** Scope changes are the user's call, not the loop's.
8. **No check run within 2 minutes**, or no result within the review timeout (15 min, 30 min for large PRs).

9. **PR merged or closed, or owner cancelled.** Stop immediately when observed.

Always say which condition fired and apply completion cleanup. A clean result
must belong to the pending trigger and reviewed head; an old clean check is not
evidence for a new round. Resolved threads, rejected findings, or reaching the
cap alone do not make a result clean.

## Final report

```
Claude babysitter finished. Stop reason: clean review received; monitoring stopped.

PR: #241 (1,284 lines, 18 files) · 4 rounds · 12 findings

Fixed 7      Rejected 3      Deferred 1 (#412)      Asked 1
Commits pushed: 4
Tests: 214 passed, 0 failed. Lint clean.

Still open:
- Thread on OrderMapper.ts:112. Claude insists on a defensive clone, I disagree twice, your call.
- One human comment from @sam on the migration file, not handled by this skill.
```

## Running this without `gh` (Claude Code cloud sessions)

A cloud session has no `gh` and reaches GitHub through the GitHub MCP server. Use its tools for the same steps: read the PR, post the trigger comment, read the review threads, reply in a thread, resolve a thread, and read the check runs of the head commit.

Two ids differ: resolving a thread takes the thread's node id; replying takes the numeric id of the thread's first comment.

**No polling there.** Subscribe to the PR's activity once, before the trigger, post `@claude review`, and end the turn. When the session is woken, check that the event belongs to the pending review, then read the check run and carry on. A clean result may come as a check run only, without a comment: when a wake-up brings no findings, read the check run before concluding anything. Without a way to subscribe, stop and report; the user decides whether to run the loop on a laptop.

This part has not been run in a cloud session with Claude Code Review. Treat it as a starting point.

## Anti-patterns

- Obeying every comment. A bot with 100 percent compliance is a liability, not a reviewer.
- Silent fixes. If you changed code, the thread says what and why.
- Re-triggering without pushing.
- Reading the finding but not the file.
- Bundling unrelated refactors into fix commits.
- Answering the human reviewers. Out of scope, on purpose.
