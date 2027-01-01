---
name: claude-glab-babysitter
description: Babysit a GitLab merge request through repeated Claude review cycles. Runs Claude Code's review on the merge request, posts the findings as a note, triages and verifies every finding, replies, fixes what is worth fixing, pushes, and reviews again until it is clean or a limit is hit. Reads human replies under the review as context. Use only when the owner explicitly requests Claude review, babysitting, or handling Claude's findings on a merge request. Saying a task or MR is ready alone does not start monitoring.
license: Made by Jos Koomen. Free to use and change. Keep this name when you share it, and do not resell it. Full text at https://github.com/joskoomen/skills/blob/main/LICENSE.md
---

# Claude babysitter for GitLab

An autonomous review loop against **one reviewer only: Claude Code's own review**, run from this machine. GitLab has no hosted Claude reviewer that answers a comment with review threads, so this skill starts the review itself and posts the result on the MR. Everything else on the MR is noise for the purposes of this skill.

Requires: an authenticated, recent `glab` CLI (the `glab mr note` subcommands are experimental; where one is missing, use the matching `glab api` call on `projects/:id/merge_requests/<iid>/discussions`) and the `claude` CLI (Claude Code) on this machine.

## Scope rules (non-negotiable)

- Only act on the findings of **this run's review notes**: the notes the review posted from your own GitLab account, which start with the review's heading. Keep their note ids in the ledger.
- **Human replies under a review note are read as context.** A teammate saying "we do it this way on purpose" or "yes, fix this" settles a verdict faster than any code trace. Read the whole thread.
- At most one reply per finding per round, and none when the human input was noise.
- The review runs in its own `claude -p` process, apart from the session that fixes. The reviewer and the fixer do not share context, so the review is not coloured by the fix.
- Threads opened by anyone else, standalone human comments and other bots: read nothing, reply to nothing, fix nothing. When one looks important, mention it once in the final report.
- Merging, force-pushing, rebasing and closing the MR stay with the owner.

### Weighing human replies

Human replies are input, not orders.

**Use it** when it carries what the code cannot tell you: product intent, repo history, an owner's explicit decision, a correction of the bot. Treat these as strong evidence. When an owner already settled the finding and no change is needed, reply once confirming you followed their call, then resolve. When a human contradicts a fix from an earlier round, revert it and say so.

**Ignore it** when it adds nothing: reactions, vague opinions without reasoning, comments about something else, bikeshedding no repo convention supports. Ignoring means no reply, no fix, no mention.

**Ask** when a human reply conflicts with your verified read of the code, two humans disagree, someone asks for a change of scope, or the reply is a question to the MR author. Batch these with the other ASK items.

## Completion and duplicate protection

Keep one ledger per MR in this session's task state, and rebuild it from the MR's notes in a new session: reviewed head, review note ids, handled findings, round counts, terminal state and stop reason. Re-entry does not reset the budgets.

Before baseline tests or reviews, read the MR state and head once:

- Merged or closed: finish.
- Existing clean review for this head: reuse it and finish, unless the owner asks for a fresh review.
- Same head already reviewed with findings: handle those. Without a pushed fix, a new review only repeats the old answer.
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
| Max review rounds | 3 / 5 / 10 / 20 | **3** |
| Write a summary note each round | No / Yes | **No** |

Skip the question when the user already gave the settings. Echo the resolved settings in one line either way.

## Phase 3. The loop

Announce `Round N/max` at the start of every round.

### Step 1. Review

Apply the duplicate protection. The MR is open, the pushed head differs from the last reviewed head (the first review and an owner-requested fresh review excepted), and a round is left in the budget.

Run the review in the MR's checkout, as a separate process:

```bash
claude -p "/code-review origin/<target_branch>...HEAD" > review.md
glab mr note create <iid> -m "$(cat review.md)"
```

Write `review.md` outside the repo. Start the note with the line `Claude review, round N, <short sha>`, so later rounds can find it. In later rounds with "delta only", review the new commits: `<last reviewed sha>..HEAD`.

The run is in the foreground: there is nothing to poll. A run that fails or posts nothing: report the output and stop.

### Step 2. Read

```bash
glab api --paginate projects/:id/merge_requests/<iid>/discussions
```

Find the note this round's review posted and read every finding in it, with the file and line it names. Read the replies under it, human ones included. The review marks findings as Important, Nit or Pre-existing: Important must be settled, a Nit is STYLE unless verifying shows more, Pre-existing is FIX-LATER by default.

**No findings → clean. Exit the loop.**

Findings handled in an earlier round stay settled. A substantive new human reply reopens one; noise does not.

### Step 3. Verify before you judge

The biggest failure is fixing a bug that does not exist because the bot misread the code. For every finding: open the file at the line, read it, trace the claim. A verdict comes from the code, never from the comment text alone.

### Step 4. Triage

| Verdict | Meaning | Action |
|---|---|---|
| **FIX** | Real, in scope, worth fixing now | Fix it this round |
| **FIX-LATER** | Real, but out of scope for this MR | Reply; propose an issue in the ASK round, and open it on the owner's yes |
| **REJECT** | Wrong, or based on a misread | Reply with the evidence, no code change |
| **STYLE** | Preference, no behavioural impact | Fix only when it matches an existing repo convention |
| **ASK** | Undecidable without product context | Batch for one question round |

Raise all ASK items in a single question round, four at most, at the end of triage.

### Step 5. Reply to every finding

Every finding gets an answer. Not every finding gets a commit. **A FIX is answered after Step 6**, once the fix is pushed and the checks are green, with the commit in the reply. The other verdicts are answered now. Write so anyone reading the MR next month understands the decision without the code.

Answer in one reply under the review note, one line per finding:

```bash
glab mr note create <iid> --reply <discussion-id> -m "..."
```

- FIX: "1. Correct. `validateToken` returned before the expiry check on the refresh path. Moved the check above the early return in `auth/token.ts:88`. Added a test."
- FIX-LATER: "2. Real issue, but it predates this MR. Out of scope here. Tracked in #412."
- REJECT: "3. Not applicable. `items` is guaranteed non-empty by the guard on line 41. Leaving as is."
- HUMAN-SETTLED: "4. @sam already covered this above. No change made."

When every finding of a note is fixed or rejected, resolve its thread (`glab mr note resolve <iid> <discussion-id>`).

### Step 6. Fix and push

- One commit per logical fix, or one per round when the fixes are small: `fix: address Claude review round N`.
- Re-run tests, lint and typecheck. Red, and one repair attempt fails: stop and report.
- Push, then confirm the MR's `sha` is your new head before the next review:

```bash
git push && glab mr view <iid> -F json --jq .sha
```

A review before the push leaves the MR showing findings for code that is not there.

### Step 7. Summary note (only when enabled)

One top-level note after the push: fixed, rejected, deferred, and the test result.

## Stop conditions

Exit on the **first** of these, and say which one fired:

1. **Clean.** The review of the current head reports no findings.
2. **Round cap** reached.
3. **Usage or rate limit** on the Claude side.
4. **A round ends without a pushed fix.** With nothing new to review, that round is the last: report the unresolved findings.
5. **A rejected finding comes back a third time.** Escalate to the user.
6. **Tests went red** and one repair attempt failed.
7. **A finding would change what the MR is for.** Scope is the user's call.
8. **The review run failed** or posted nothing.
9. **MR merged or closed, or owner cancelled.**

Resolved threads, rejected findings or reaching the cap alone do not make a result clean.

## Final report

```
Claude babysitter finished. Stop reason: clean review; nothing left running.

MR: !241 (1,284 lines, 18 files) · 4 rounds · 12 findings

Fixed 7      Rejected 3      Deferred 1 (#412)      Asked 1
Commits pushed: 4
Tests: 214 passed, 0 failed. Lint clean.

Still open:
- Finding on OrderMapper.ts:112. The review insists on a defensive clone, I disagreed twice, your call.
- One human comment from @sam on the migration file, not handled by this skill.
```
