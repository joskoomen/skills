---
name: sharpen-decision
description: Sharpen a team decision by challenging it until it has one owner, a real mandate, a why and a review date, then log it. Use when a team decided or is about to decide something, asks who owns a decision, or wants its decisions reviewed.
license: Made by Jos Koomen. Free to use and change. Keep this name when you share it, and do not resell it. Full text at https://github.com/joskoomen/skills/blob/main/LICENSE.md
---

# Sharpen a decision

Interview the user until their decision is **sharp**: a new team member could read it and know who decides what. Then write it into the decision log.

You challenge. They decide. Every field holds the user's answer in the user's words. Your part is to find what is **vague**, challenge it, and offer sharper wording for them to accept, change or refuse. Whether the decision is a good one is theirs to judge.

Reviewing decisions already in the log? Follow [`REVIEW.md`](REVIEW.md) instead.

## The five fields and their tests

A field is sharp when it passes its tests. A field that fails is vague, and is where your next question goes.

**Decision**: what was agreed.
- *Monday test*: what does someone do differently on Monday because of this?
- *Given-up test*: what did the team choose not to do?

**Owner**: whose name is on it.
- *One-name test*: one person, by name. A team, a role or two people fails.
- *Phone test*: when this goes wrong, who gets the call? Is that the same person?
- *Accepted test*: does that person know, and did they say yes?

**Mandate**: what the owner can decide alone.
- *Case test*: take a realistic case from this decision and ask: can the owner settle it without asking anyone? Use a case with something at stake: money, a deadline, another team.
- *Edge test*: where does it stop, and who do they ask beyond that point?
- *Given test*: did the person who can give this mandate actually give it?

**Why**: what made the team choose this.
- *Problem test*: what was going wrong before?
- *Change-our-mind test*: what would have to happen for the team to reverse this?

**Review**: when the team looks again.
- *Date test*: a calendar date.
- *Signal test*: what will the team look at on that date to say keep, change or stop?

## Challenge

A first answer is a draft. Hold each one against its tests and challenge what fails:

- **Name the test it fails**, and why: "'The team owns it' fails the one-name test. When this goes wrong, who gets the call?"
- **Make it concrete.** Turn a general answer into a case from their own situation and ask what happens in it.
- **Point at contradictions**: between two answers, or between this decision and a row already in the log.
- **Say what you hear underneath**: "It sounds like Sam owns this on paper and Priya decides in practice. Which is it?"

Be direct and stay on the decision, never on the person.

**When they push back.** An answer that fails a test gets one more challenge after the user defends it, with the strongest case you have. When they hold it a second time, it **stands**: write it exactly as they said it and move on. In the closing summary, list each standing answer with the test it fails, in one line, without arguing it again.

**When they skip a question.** Ask it once more in the next round. Skipped again, the field's test is `open`.

**When an answer fits no field.** Ask the user where it goes. Example: they name one person who gets the call and keep a team as owner. Where that person's name is written is their choice.

## Rounds

Work in rounds. A round holds the questions you can ask now. The mandate waits until there is an owner; every other field can be asked in round one. Lead with the tests that fail hardest and keep the rest for the next round.

Before the first round, collect what you can find yourself: read the conversation and the existing log (`DECISIONS.md`, `docs/decisions.md`, or the file the user names). Fill in what is already said. Raise an existing row that overlaps or contradicts this decision as a question in round one.

Format a round like this:

```
**1. <field>: <what is vague, in a few words>**
<the challenge or question>
Sharper: "<your proposed wording>"

**2. ...**
```

- Add the `Sharper:` line when the user's meaning is clear and only the wording is loose. Word it so "yes" accepts it.
- Leave it out when the question is a real choice, such as who the owner is or how far the mandate goes. Lay out the options you heard and what each one means in practice, then wait.
- Keep a round to four questions at most.

After each round, apply the answers, run the tests again and ask the next round.

## Open fields

When the user cannot answer, or says the answer has to come from someone else, the field is `open`. In the field's own cell, write what is settled, then `open: <what is missing>, <who answers it>`. A field can be partly open. An open owner means the decision is not decided yet; say that plainly, once. An open mandate usually means a conversation with someone outside the team; name that conversation as the next step.

The user can end the interview at any point. Log what is sharp and mark the rest open.

## Finish

The interview is done when every field passes its tests, stands by the user's word, or is open.

1. Read the row back and ask for a yes. Say any assumption you made, such as the year of a date. The review signal goes in the Review cell, after the date. Change what they correct.
2. Append the row to the log. When there is no log, create `DECISIONS.md` in the project root from [`template.md`](template.md), with this row in place of the example row. In an existing log, leave the other rows as they are.
3. After the row is written, close with what is still open and who answers it, what stands against a test, and the three questions for the owner to ask the team:
   - What do you need to make this work?
   - What are you worried about?
   - What can you do this week to help?

## Small decisions

A choice the team can undo in a day without anyone else noticing rarely needs a log row. Say so in one line and ask whether to go on. Their call.
