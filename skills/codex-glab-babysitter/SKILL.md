---
name: codex-glab-babysitter
description: Babysit a GitLab merge request through repeated Codex review cycles. Triggers "@codex review", waits for Codex, triages and verifies every finding, replies in each thread, fixes what is worth fixing, pushes, and re-triggers until Codex is clean or a limit is hit. Reads human replies inside Codex threads as context. Use only when the owner explicitly requests Codex review, babysitting, or handling Codex findings on a merge request. Saying a task or MR is ready alone does not start monitoring.
license: Made by Jos Koomen. Free to use and change. Keep this name when you share it, and do not resell it. Full text at https://github.com/joskoomen/skills/blob/main/LICENSE.md
---

# Codex babysitter for GitLab

An autonomous review loop against **one reviewer only: Codex**, through its GitLab integration. Everything else on the MR is noise for the purposes of this skill.

Requires: an authenticated, recent `glab` CLI (the `glab mr note` subcommands are experimental; where one is missing, use the matching `glab api` call on `projects/:id/merge_requests/<iid>/discussions`), and Codex connected to this GitLab project (the integration is in beta: a connected account and project environment on GitLab.com, or a service account on self-managed, plus the project webhook). Without it, the trigger comment goes unanswered: say so and stop.

## Scope rules (non-negotiable)

- Only act on threads **opened by** the Codex account. GitLab gives a note's author no bot flag and the docs fix no username, so find it in the first round: the account that reacted 👀 to your trigger note and posted the review after it. Name that username in the round header and use it for every later filter. On self-managed it is the service account the admin set up.
- **Human replies inside a Codex thread are read as context.** A teammate saying "we do it this way on purpose" or "yes, fix this" settles a verdict faster than any code trace. Read the whole thread.
- At most one reply per thread per round, and none when the human input was noise.
- The trigger is always exactly `@codex review`. Any other `@codex` comment starts a cloud task that changes code, and this skill does the fixing itself.
- Threads opened by anyone else, standalone human comments and other bots: read nothing, reply to nothing, fix nothing. When one looks important, mention it once in the final report.
- Merging, force-pushing, rebasing and closing the MR stay with the owner.

### Weighing human replies

Human replies are input, not orders.

**Use it** when it carries what the code cannot tell you: product intent, repo history, an owner's explicit decision, a correction of the bot. Treat these as strong evidence. When an owner already settled the finding and no change is needed, reply once confirming you followed their call, then resolve. When a human contradicts a fix from an earlier round, revert it and say so.

**Ignore it** when it adds nothing: reactions, vague opinions without reasoning, comments about something else, bikeshedding no repo convention supports. Ignoring means no reply, no fix, no mention.

**Ask** when a human reply conflicts with your verified read of the code, two humans disagree, someone asks for a change of scope, or the reply is a question to the MR author. Batch these with the other ASK items.

## Completion and duplicate protection

Keep one ledger per MR in this session's task state, and rebuild it from the MR's notes in a new session: reviewed head, pending trigger and its head, handled thread ids, round counts, terminal state and stop reason. Re-entry does not reset the budgets.

Before baseline tests or triggers, read the MR state and head once:

- Merged or closed: finish.
- Existing clean Codex result for this head: reuse it and finish, unless the owner asks for a fresh review.
- Review already pending: wait for it. One trigger per head.
- Same head already reviewed with findings: handle those. Without a pushed fix, a new trigger only repeats the old answer.
- Terminal run: stay stopped unless the owner restarts it.

At **every stop condition**, record the reason and stop all polling, background jobs and timers this run owns. Report a cancellation you cannot confirm. A finished run schedules no further check-in.

## Phase 1. Preflight

```bash
glab mr view <iid> -F json
```

Read `state`, `draft`, `source_branch`, `target_branch`, `sha`, `diff_refs` and `changes_count`.

1. Stop when the MR is closed or merged. Warn when it is a draft.
2. Confirm the local branch matches `source_branch` and the working tree is clean. Dirty: stop and ask.
3. Find the verification commands (test, lint, typecheck, build) from the project's config, `CONTRIBUTING.md` or `.gitlab-ci.yml`. Not found: ask once.
4. Run them for a baseline. Already red: say so and ask whether to continue.
5. Size: `git diff --shortstat origin/<target_branch>...HEAD` gives `MR_SIZE` in changed lines. `changes_count` is a file count, capped at "1000+".

## Phase 2. Configuration gate

**When `MR_SIZE > 1500`**, first ask: start, split first, or cancel. On "split first", give a concrete split by file cluster and stop.

**Then** ask the settings in one round of your question tool (`AskUserQuestion` in Claude Code; a chat question where there is none):

| Question | Options | Default |
|---|---|---|
| Max lines to read per pass | 2000 / 4000 / No limit / Custom | **2000** |
| Re-validate the whole diff every round | No (delta only) / Yes | **No** |
| Max review rounds (reviews received) | 3 / 5 / 10 / 20 | **3** |
| Write a summary note each round | No / Yes | **No** |

Skip the question when the user already gave the settings. Echo the resolved settings in one line either way.

## Phase 3. The loop

Announce `Round N/max` at the start of every round.

### Step 1. Trigger

Apply the duplicate protection. The MR is open, the pushed head differs from the last reviewed head (the first trigger and an owner-requested fresh review excepted), and a round is left in the budget.

```bash
glab mr note create <iid> --resolvable=false -m "@codex review"
```

A plain top-level note, holding nothing but the trigger. Keep its note id.

**When the project lets Codex review on every push**, your push in Step 7 already starts the next review. Look for a new Codex response on the new head first, and post a trigger only when none comes.

### Step 2. Wait

Polling, kept cheap. Codex reacts 👀 on the trigger note when it picks the job up, then posts its review as discussions and notes.

| Elapsed | Interval |
|---|---|
| 0 to 2 min | 10s |
| 2 to 5 min | 30s |
| 5 min onward | 60s |

Wait in a bounded local script, without waking the model on each tick:

```bash
# 👀 on the trigger note
glab api projects/:id/merge_requests/<iid>/notes/<note_id>/award_emoji
# every thread and note; filter on the Codex author and on time after the trigger
glab api --paginate projects/:id/merge_requests/<iid>/discussions
```

**Outcomes:**

- No 👀 within 2 minutes → **not queued**: integration not connected, webhook missing, or a malformed trigger. Report and stop.
- New Codex threads → continue to step 3.
- A Codex response after the trigger with no new unresolved threads → **clean. Exit the loop.** The docs name no clean signal for GitLab, so say in the report which note you took as the clean result.
- No response within 15 minutes (30 when `MR_SIZE > 1500`) → report and stop. A second trigger only doubles the queue.
- A Codex note about rate limits, quota, workspace or connecting an account → **usage limit. Exit immediately** and surface the exact message.

### Step 3. Read

```bash
glab api --paginate projects/:id/merge_requests/<iid>/discussions
```

Keep the discussions whose **first note** is by the Codex account and that hold a note with `resolvable: true` and `resolved: false`. Read **every note in those discussions**, human replies included. `position.new_path` and `position.new_line` give the place. Codex marks findings P0 to P2.

Threads handled in an earlier round stay settled. A substantive new human reply reopens one; noise does not.

### Step 4. Verify before you judge

The biggest failure is fixing a bug that does not exist because the bot misread the code. For every finding: open the file at the line, read it, trace the claim. A verdict comes from the code, never from the comment text alone.

### Step 5. Triage

| Verdict | Meaning | Action |
|---|---|---|
| **FIX** | Real, in scope, worth fixing now | Fix it this round |
| **FIX-LATER** | Real, but out of scope for this MR | Reply; propose an issue in the ASK round, and open it on the owner's yes |
| **REJECT** | Wrong, or based on a misread | Reply with the evidence, no code change |
| **STYLE** | Preference, no behavioural impact | Fix only when it matches an existing repo convention |
| **ASK** | Undecidable without product context | Batch for one question round |

Raise all ASK items in a single question round, four at most, at the end of triage.

### Step 6. Reply to every thread

Every Codex finding gets a reply. Not every finding gets a commit. **A FIX is answered and resolved after Step 7**, once the fix is pushed and the checks are green, with the commit in the reply. The other verdicts are answered now. Write so anyone reading the MR next month understands the decision without the code.

```bash
glab mr note create <iid> --reply <discussion-id> -m "..."
glab mr note resolve <iid> <discussion-id>
```

- FIX: "Correct. `validateToken` returned before the expiry check on the refresh path. Moved the check above the early return in `auth/token.ts:88`. Added a test for the expired-refresh case."
- FIX-LATER: "Real issue, but it predates this MR and touches the whole billing module. Out of scope here. Tracked in #412."
- REJECT: "Not applicable. `items` is guaranteed non-empty by the guard on line 41, so the null check would be dead code. Leaving as is."
- HUMAN-SETTLED: "@sam already covered this above. No change made."

Resolve the FIX and REJECT threads. When the team prefers that bots leave threads open, skip the resolve and say so in the report.

### Step 7. Fix and push

- One commit per logical fix, or one per round when the fixes are small: `fix: address Codex review round N`.
- Re-run tests, lint and typecheck. Red, and one repair attempt fails: stop and report.
- Push, then confirm the MR's `sha` is your new head before the next trigger:

```bash
git push && glab mr view <iid> -F json --jq .sha
```

A trigger before the push makes Codex review stale code and wastes a round.

### Step 8. Summary note (only when enabled)

One top-level note after the push, separate from the trigger: fixed, rejected, deferred, and the test result.

## Stop conditions

Exit on the **first** of these, and say which one fired:

1. **Clean.** A Codex response for the current head with no new findings.
2. **Round cap** reached.
3. **Usage or rate limit** on the Codex side.
4. **A round ends without a pushed fix.** With nothing new to review, that round is the last: report the unresolved findings.
5. **A rejected finding comes back a third time.** Escalate to the user.
6. **Tests went red** and one repair attempt failed.
7. **A finding would change what the MR is for.** Scope is the user's call.
8. **No 👀 within 2 minutes**, or no result within the review timeout.
9. **MR merged or closed, or owner cancelled.**

Resolved threads, rejected findings or reaching the cap alone do not make a result clean.

## Final report

```
Codex babysitter finished. Stop reason: clean review received; monitoring stopped.

MR: !241 (1,284 lines, 18 files) · 4 rounds · 12 findings

Fixed 7      Rejected 3      Deferred 1 (#412)      Asked 1
Commits pushed: 4
Tests: 214 passed, 0 failed. Lint clean.

Still open:
- Thread on OrderMapper.ts:112. Codex insists on a defensive clone, I disagreed twice, your call.
- One human comment from @sam on the migration file, not handled by this skill.
```
