---
name: pr
description: Use when writing or updating a pull request or merge request body.
license: Made by Jos Koomen. Free to use and change. Keep this name when you share it, and do not resell it. Full text at https://github.com/joskoomen/skills/blob/main/LICENSE.md (parts are MIT, see LICENSE-MIT.md)
metadata:
  credits: Built on the idea of the pr skill by Matt Pocock (github.com/mattpocock/skills), which credits show-me by Dex Horthy (Humanlayer).
---

# Write a PR body

A PR is a decision someone else has to live with. The body makes that decision visible: what changes, why, the proof, what it risks, and who decided what.

Write for a reader who was not there. Short plain sentences, the team's own words, conclusion first. Leave a section's heading in and write `None.` when it has nothing to say.

```markdown
## What changes

<one sentence, then the smallest sketch that shows it>

## Why

<the problem, in one or two sentences. Closes #123>

## Proof

- **Before:** <screenshot, output or failing test>
- **After:** <screenshot, output or passing test>

## Risk

**Undo:** <easy or hard>. <how, or why not>
**Reach:** <who or what is hit when this is wrong>

## Decisions

- **<what was decided>**, by <name>. Why: <reason>. Instead of: <what was given up>.
- **Open:** <what is undecided>, for <who decides it>.

## Not checked

<what was not run or not verified, and why>
```

## What changes

One sentence a product owner understands. Then one sketch, the smallest that makes the point:

- **Behaviour** as pseudocode, with `diff` marks for what changed:

  ```diff
   on(save)
  -  write content
  +  if content is unchanged
  +    return cached result
  +  write new content
  ```

- **Flow** as a call tree, **screens** as a component tree, **a move or refactor** as a shallow file tree, each with `+` and `-` lines for the change.
- **Parts talking to each other** as a Mermaid sequence diagram.

Keep only the calls, files and states the point needs. Two sketches at most.

## Why

The problem, taken from the issue or the conversation. The code shows what was done; it does not show why, so ask when the reason is missing. `Closes` for issues this PR resolves, `Related` for the rest.

## Proof

Evidence that it works, as a before and an after.

1. A screenshot, for anything a person can see.
2. A run: the test that failed and now passes, or the output before and after, with the exact command.

Every result names its source: run by you here, seen in CI (with the link), or reported by the developer. A test that exists in the code but was not run goes under **Not checked**. Proof from before later commits is stale: say so or run it again.

## Risk

**Undo** is about the way back. Easy: revert the commit and nothing is lost. Hard: a migration, deleted data, a message already sent, a public API others now build on. Say what the way back is.

**Reach** is who notices when this is wrong: one screen, every user, another team's service, stored data. Name them.

## Decisions

Every choice in this PR that a reviewer could have made differently. One line each, with one name on it. The name is the person who made the call: the developer, a product owner, a reviewer in an earlier thread. A choice the agent made on its own is listed with the developer's name once they have agreed to it; ask them.

**Open** lines are choices this PR needs and nobody has made. Name who decides each one. An open line is a question to that person, so the reviewer knows what is not theirs to settle.

Small choices with one obvious answer stay out.

## Not checked

What a reader would assume was verified and was not: tests not run, a browser or role not tried, a path only read in code. This section is what makes the rest believable.

## Updating a PR

Refresh every section for the final diff. Keep what a person wrote or ticked by hand, and flag a conflict instead of replacing their words.

This skill writes the body. Creating or editing the PR is a separate step, on the user's word.
