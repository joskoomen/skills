# AI skills by Jos Koomen

I use these skills to answer practical questions. Who owns a decision? What may an AI agent do on its own? What still needs checking before we ship?

**[Browse the skills and examples on joskoo.men](https://joskoo.men/skills)**

## Choose a skill

| I want to… | Skill file | Guide |
| --- | --- | --- |
| Set boundaries for an AI agent and name its owner | [frame](skills/frame/SKILL.md) | [Read guide](https://joskoo.men/skills/frame) |
| Turn a team agreement into a decision with a review date | [sharpen-decision](skills/sharpen-decision/SKILL.md) | [Read guide](https://joskoo.men/skills/sharpen-decision) |
| Draft a pull or merge request description | [pr](skills/pr/SKILL.md) | [Read guide](https://joskoo.men/skills/pr) |
| Review a GitHub pull request or respond to feedback with `gh` | [review-pr](skills/review-pr/SKILL.md) | [Read guide](https://joskoo.men/skills/review-pr) |
| Check dependencies for known vulnerabilities with Node.js | [cve-check](skills/cve-check/SKILL.md) | [Read guide](https://joskoo.men/skills/cve-check) |
| Watch simulated users try a local web app | [test-panel](skills/test-panel/SKILL.md) | [Read guide](https://joskoo.men/skills/test-panel) |
| Test how a local app handles bad input and simultaneous edits | [break-stuff](skills/break-stuff/SKILL.md) | [Read guide](https://joskoo.men/skills/break-stuff) |

For repeated review rounds, [choose a babysitter](#the-babysitters) by Git host and reviewer.

## Quick start

You'll need Node.js with `npx` and an agent that supports skills. Run the installer in your project and select `frame` and your agent.

```bash
npx skills@latest add joskoomen/skills
```

Try this in your agent:

> Use FRAME for our support bot. It can draft replies, but a person must approve each one before sending. Ask me one question at a time.

Expect a guided conversation. Once you've answered the questions, you'll have a one-page agreement naming the owner and a file you can load into the [FRAME app](https://frame.joskoo.men).

### Other install options

To preselect Cursor:

```bash
npx skills@latest add joskoomen/skills -a cursor
```

To update later:

```bash
npx skills@latest update
```

## The skills

### frame

Agree on what one AI agent may do, and who owns it. First, a short conversation separates what you have verified from what you assume or still need to find out. Then the skill covers fifteen questions in five letters: Function, Risk, Agreements, Mandate and Evaluation. It may suggest an answer, but you decide. You get a page with one owner and a checklist of outstanding checks, who will do them and when. Keep the checklist with the page.

You also get a file for the [FRAME app](https://frame.joskoo.men). Tap "Load a copy" there and pick the file. Saved a copy from the app before? Give it to your agent, and it continues from your answers.

Say "audit this FRAME file" to check one. The skill tells you if the app will load it, and which answers are vague, open or do not fit together. It changes nothing without your yes.

Say "fill in FRAME for our support bot" when you start using an agent, or give it more access.

Part of [FRAME](https://joskoo.men/solutions/frame).

### sharpen-decision

Every decision gets one name. This skill questions a team decision until it is sharp: one owner, a mandate that holds in a real case, a why, and a review date. Then it writes the decision into your decision log.

It challenges. You decide. The skill points at what is vague and offers sharper wording; every answer stays yours.

Say "sharpen this decision" after your team agreed on something, or "review our decisions" when it is time to look again.

Part of [Agile Ownership](https://joskoo.men/solutions/agile-ownership).

### review-pr

Reviews a GitHub pull request and posts it as one review, with a thread per finding marked 🔴 P1, 🟠 P2 or 🟢 P3. Also works the other way: as the author it verifies each finding, fixes or rejects it, and answers in every thread.

Needs the `gh` CLI.

### cve-check

Check the packages of your app for known vulnerabilities (CVEs): the score, the chance of an attack, and the version that fixes it. Your agent then says what it means for your app and what to do first. Changes nothing without your yes. Needs Node.

Say "check this app for CVEs", or "check this every workday" to put it on a schedule that reports only what is new.

### pr

Writes a pull request body that makes the decision visible: what changes, why, the proof, the risk, the decisions with a name on each, and what was not checked.

### The babysitters

These skills can post replies and push fixes. Use them on a branch you have permission to change.

Each takes one pull or merge request through repeated AI review rounds: start a review, verify every finding against the code, reply to each one, fix what is worth fixing, push, and go again until the review is clean or a limit is hit. They never merge.

| Skill | Platform | Reviewer | Needs |
|---|---|---|---|
| [codex-gh-babysitter](skills/codex-gh-babysitter/SKILL.md) ([guide](https://joskoo.men/skills/babysitters)) | GitHub | Codex, on `@codex review` | `gh`, the Codex GitHub app |
| [claude-gh-babysitter](skills/claude-gh-babysitter/SKILL.md) ([guide](https://joskoo.men/skills/babysitters)) | GitHub | Claude Code Review, on `@claude review` | `gh`, Code Review on the repo (Team or Enterprise) |
| [codex-glab-babysitter](skills/codex-glab-babysitter/SKILL.md) ([guide](https://joskoo.men/skills/babysitters)) | GitLab | Codex, on `@codex review` | `glab`, Codex connected to the project (beta) |
| [claude-glab-babysitter](skills/claude-glab-babysitter/SKILL.md) ([guide](https://joskoo.men/skills/babysitters)) | GitLab | Claude Code, run on your machine | `glab`, the `claude` CLI |

### test-panel

A panel of personas, 22 to 68 years old, tries out your web app on your own machine, each with their own account and browser. Every problem is repeated by someone else before it counts. Ends with a report and advice about the release.

### break-stuff

Agents who each have their own way of wrecking things try to break your web app on your own machine: double clicks, nonsense input, broken files, two people saving at once. Ends with a list of what really broke.

Both test skills run against local apps only. They first check that the database and services behind the app are local or in test mode too, and stop when they are not.

## License

[MIT](LICENSE). Free to use, change and share, also in paid work. When you share a skill, keep the `LICENSE` file with it, so my name stays on it.
