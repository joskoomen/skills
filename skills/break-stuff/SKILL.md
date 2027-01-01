---
name: break-stuff
description: Try to break a web app on purpose on a local machine - double clicks, nonsense input, broken files, two people saving at once, pages without the right rights - with several agents who each have their own way of wrecking things, and end with a list of what really broke. Use when someone wants to break things, stress a feature by hand, do chaos or monkey testing, or find edge cases before a release. Local apps only.
license: Made by Jos Koomen. Free to use and change. Keep this name when you share it, and do not resell it. Full text at https://github.com/joskoomen/skills/blob/main/LICENSE.md
---

# Break stuff

A test panel uses the app as intended. These people don't. The question is not "does it work?" but **"what does it do when it goes wrong?"**. Refusing with a clear message is good. Losing or changing data without a word is the worst.

**Local only.** The app runs on this machine: `localhost`, `127.0.0.1`, or a name ending in `.test`, `.localhost` or `.local` that resolves to this machine. Check where a name points before you start. For any other address, say this skill does not run there and stop. This is not a security audit.

**Local data too.** A local address can still use a live database. Before you show the plan, look up what the running app really uses. Only read, and change no settings:

- **Where to look:** environment variables, `.env` files, the config of the framework and Docker Compose. The running app wins over a file: settings can be cached, or set somewhere else.
- **Where data is kept:** database, file storage, cache, queue and search. Each must be on this machine: a local file, a local address, or a container that runs here. A local port can be a tunnel to another server, so check which program listens on it.
- **What goes out by itself:** mail, payments, webhooks and other services. Saving a record can start these without a click. Each must be off, in test mode, or caught on this machine.

Anything that is not local or not in test mode: **stop**. Say what it is and where it points, and what the user can change. Go on when you have looked again and it is right. Cannot find out? Say what you do not know and ask. No answer means no run. Name only the host and the database, never a password or key.

## 1. Target

Take the target from the request ("the import", "with 3 breakers on the product page"). Without one, aim at what is new: the newest changelog section, or the commits since the last release tag.

Read the changed code for a few minutes and guess where it is weak: a limit in the database that the screen does not check, a save in several steps, a job that can run twice. Aim the breakers there. They are told where to push, not what you expect to find.

## 2. Choose the breakers

Read [`references/breakers.md`](references/breakers.md). Take 4 by default, the ones that fit the target; all of them for a release. Give each 3 to 5 concrete attacks on the target, with real values.

## 3. One yes

Show one short overview, then ask once:

- the app address and the version or commit that runs there;
- the database and services it uses, and how you know they are local or in test mode;
- the breakers, the account each uses, and what each will attack;
- that things may really break locally: recommend a backup of the database and files first, and offer to make one when you can see how;
- where the accounts come from: seed or fixture files in the project, or ones the user gives. One account per breaker where possible;
- a sense of size: one agent per breaker, and one or more that repeat each problem.

## 4. Run

Start one sub-agent per breaker, at the same time. Create one `TEST-` record for a read-only breaker to aim at, since they can make none. Each gets: its brief from `breakers.md`, its attacks, its account, the app address, and the whole of [`references/tester-rules.md`](references/tester-rules.md). Each uses its own browser session. Without sub-agents, play the breakers one after another.

Then **repeat every reported problem** with a fresh agent that gets only the steps. A problem counts when it happens again.

**Alone, after the others are done,** because they hit everybody, and only when the user asks for them:

- **Restart in the middle of a job**, such as an import. Is the job finished, cleanly failed, or stuck halfway?
- **Wrong passwords.** A lockout can block every login from this machine, the user's too. Do it last.

## 5. Report

Follow [`references/report.md`](references/report.md), with the problems in this order:

1. **Data lost or changed without a message**
2. **Someone saw or did what they have no right to**
3. **Crash or error page**
4. **Refused, but nobody can tell why**

Then one line per attack the app handled well. That is worth knowing too, and shows what was tried.

Afterwards, ask what to do with the changes the breakers made: keep them, or restore the backup. A restore also throws away what the user did since the start, so run it only after a clear yes to exactly that.
