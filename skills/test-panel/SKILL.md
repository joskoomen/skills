---
name: test-panel
description: A test panel of personas (22 to 68 years old, different characters and jobs, such as an eager starter, a sceptical veteran, a hurried manager, a keyboard-only user) tries out a web app on a local machine, each with their own account and browser, and ends with a report and advice about the release. Use when someone wants a test panel, user test, persona test or acceptance test of a release candidate, branch, PR or feature. Local apps only.
license: Made by Jos Koomen. Free to use and change. Keep this name when you share it, and do not resell it. Full text at https://github.com/joskoomen/skills/blob/main/LICENSE.md
---

# Test panel

People with different habits use the same version at the same time. They find what a checklist misses: unclear texts, awkward steps, and bugs off the beaten path. Every problem is repeated by someone else before it counts.

For wrecking the app on purpose, use `break-stuff`.

**Local only.** The app runs on this machine: `localhost`, `127.0.0.1`, or a name ending in `.test`, `.localhost` or `.local` that resolves to this machine. Check where a name points before you start. For any other address, say this skill does not run there and stop.

**Local data too.** A local address can still use a live database. Before you show the plan, look up what the running app really uses. Only read, and change no settings:

- **Where to look:** environment variables, `.env` files, the config of the framework and Docker Compose. The running app wins over a file: settings can be cached, or set somewhere else.
- **Where data is kept:** database, file storage, cache, queue and search. Each must be on this machine: a local file, a local address, or a container that runs here. A local port can be a tunnel to another server, so check which program listens on it.
- **What goes out by itself:** mail, payments, webhooks and other services. Saving a record can start these without a click. Each must be off, in test mode, or caught on this machine.

Anything that is not local or not in test mode: **stop**. Say what it is and where it points, and what the user can change. Go on when you have looked again and it is right. Cannot find out? Say what you do not know and ask. No answer means no run. Name only the host and the database, never a password or key.

## 1. Read the request

| Left out | Default |
|---|---|
| How many | 6 to 8 for a release, 3 for one feature or PR |
| Which version | what runs on the local address now |
| What to test | the newest section of the changelog |
| Who | chosen for what is being tested |

Ask only when the request can mean two things.

## 2. What is new

Check first that the version running locally is the one the user wants tested; testing the wrong version is the costliest mistake here. Then collect:

- the newest changelog section;
- commits it does not mention yet, since the last release tag (`git log --no-merges --oneline <tag>..HEAD`). Use them too, and say so in the report;
- for a PR or issue: its text, comments and changed files instead. Is that code really in what runs?

Find the screens that belong to each change. Look up the open bugs on those screens and tell the testers, so they are not reported again. Drop what nobody can see on screen, and name it in the report as not tested.

## 3. Choose the panel

Read [`references/personas.md`](references/personas.md). For a release, cover every decade from the 20s to the 60s, at least four kinds of account, and every changed screen by two people. Always include a critical one (Henrik, Ilse or Sam), or everybody agrees with everybody. Take exactly the people the user names, when they name any; make a new persona in the same form when theirs is not there.

Give each **3 to 5 tasks**, written as a goal in their own words and not as clicks: "Your supplier raised prices by 4% from 1 February. Put that in", not "click Prices, then Edit". A mix of:

1. something new in this version that touches their work;
2. their normal daily work, on or next to a changed screen;
3. ten minutes of looking around with their own habits.

Keep to yourself where the problem might be.

## 4. One yes

Show one short overview, then ask once:

- the app address and the version or commit that runs there;
- the database and services it uses, and how you know they are local or in test mode;
- the personas, the account each uses, and what each will do;
- where the accounts come from: seed or fixture files in the project, or ones the user gives. One account per persona where possible;
- that testers create records, all named with a `TEST-` prefix: recommend a backup when the data matters;
- a sense of size: one agent per persona, and one or more that repeat each problem.

## 5. Run

Start one sub-agent per persona, at the same time. Each gets: the whole persona from `personas.md`, its tasks, its account, the app address, what is new in customer words plus the known bugs, and the whole of [`references/tester-rules.md`](references/tester-rules.md). Each uses its own browser session, at the persona's language and screen size where the browser tool allows it. Without sub-agents, play the personas one after another.

Then **repeat every reported problem** with a fresh agent that gets only the steps. A problem counts when it happens again.

## 6. Report

Follow [`references/report.md`](references/report.md). The panel adds one table: per persona whether the tasks worked, and whether they would release.
