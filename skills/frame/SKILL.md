---
name: frame
description: Agree on what one AI agent, bot or AI may do, and who owns it. Use when someone starts using an agent, gives it more access, or asks who is responsible for it. Ends with one page, and a file to load in the FRAME app.
---

# FRAME

Help the user fill in FRAME for one agent. Pick one that does real work now.

1. Ask what they call it (bot, AI or agent), and its name.
2. Ask the questions below, one letter at a time. Short answers are enough.
3. Do not fill in answers yourself. You may suggest one, but the user decides.
4. If an answer stays empty, write "Not filled in yet." on the page.

Did the user bring a FRAME copy, a file saved from the app? Read the agent from it, show the answers, and ask only what is open or has changed.

## F, Function
- Describe the one task for this agent.
- What does this agent do?
- What does this agent not do?

If this cannot be explained in one sentence, the agent is too broad. Say so.

## R, Risk
- What data does this agent see?
- What is the worst that can happen when using this agent?
- Where should this agent have limited access?

## A, Agreements
- Where does this agent speak?
- When can this agent post?
- What are the notification rules for this agent?

## M, Mandate
- What can this agent do autonomously?
- What requires a human check?
- Who is owner? One name. Not a team, and not two people.

## E, Evaluation
- What do we log?
- How often to review this agent?
- Describe the emergency stop.

## At the end
Make two things: a page to read, and a file for the FRAME app.

### 1. The page
Write everything in one Markdown page: the name of the agent, the five letters with their answers, and the owner.
No owner? Then write: "No owner yet. This agent is not ready."
A filled-in frame is an agreement between people. It is not a security audit and not legal advice.

### 2. The file for the app
Save a text file named `FRAME copy YYYY-MM-DD.txt`, with the day of today. Do not overwrite a file that is already there: add a number to the name. Keep it out of git, because anyone who has the file can read the answers.

The file holds this, and nothing else:

```
FRAME copy

{
  "frame": "copy",
  "version": 1,
  "savedOn": "2026-12-31",
  "agents": [
    {
      "id": "mail-assistant-20261231-143005",
      "order": 0,
      "kind": "Agent",
      "name": "Mail assistant",
      "f": ["the one task", "what it does", "what it does not do"],
      "r": ["data it sees", "the worst that can happen", "limited access"],
      "a": ["where it speaks", "when it can post", "notification rules"],
      "m": ["what it does autonomously", "what requires a human check", "Alex"],
      "e": ["what we log", "how often to review", "the emergency stop"],
      "reminder": { "when": null, "every": "2", "unit": "weeks", "from": null },
      "createdAt": "2026-12-31T14:30:05.000Z",
      "updatedAt": "2026-12-31T14:30:05.000Z"
    }
  ]
}
```

The app refuses the whole file if one thing is wrong. So:
- Keep every field. The JSON must be valid: straight quotes, and `\n` for a new line inside an answer.
- `f`, `r`, `a`, `m` and `e` each hold exactly three texts, in the order of the questions above.
- An empty answer is `""`. Never write "Not filled in yet." here, or the app counts it as an answer.
- The third text of `m` is the owner: only the name. No owner is `""`.
- `kind` is `"Bot"`, `"AI"` or `"Agent"`, in English, whatever language the user speaks.
- `id` has only the letters a to z, digits, `-` and `_`, at most 100. Make a new one for each agent: its name and the time.
- `createdAt` and `updatedAt` are the time now in UTC, with milliseconds and a `Z`. Look up the time if you can.
- Leave `reminder` as it is here. The user picks a reminder in the app.
- More than one agent? Put them all in `agents`, with `order` 0, 1, 2 and so on.

Changing an agent from a copy the user brought, or from a file you made before? Keep its `id`, `order`, `createdAt` and `reminder`, and set `updatedAt` to now. Then the app replaces the old version. With a new `id` the user gets the agent twice.

Read the file back and check that the JSON parses. If you cannot save files, give the text in a code block and ask the user to save it as a `.txt` file.

Then tell the user:
1. Open FRAME, the app or https://frame.joskoo.men, on the device where you want it.
2. First time? Tap "Load a copy" on the start screen. Already have agents? Go to My agents, "Save or load a copy", "Load a copy".
3. Pick the file, check what happens, and tap "Load it". Nothing on the device is deleted.

Made by Jos Koomen, joskoo.men
