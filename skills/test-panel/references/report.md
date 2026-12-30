# The report

Write it for someone who decides about the release. Plain language, conclusion first.

- **Source:** which skill, date, app address, version and commit.
- **Advice:** *release*, *release after fixing 1 and 3*, or *don't release*. It is advice until the user agrees.
- **Confirmed problems**, worst first. Per problem: a title naming the screen, the shortest steps, what was expected, what happened, who saw it ("seen by 3 of 7"), and the path of the proof.
- **Per tester**, one line: what went well, what did not, and their verdict in their own words.
- **Open questions:** what could not be checked, or the word None.
- **Proposed issues:** one per confirmed problem worth fixing, titled `<Screen>: <what goes wrong>`.
- **Not taken forward:** not repeated, works as designed, local setup, wishes, each with one line why. And what nobody tested.

Rules:

- **Confirmed** means it was repeated by someone else. Only confirmed problems are listed as bugs. What could not be repeated or checked goes under Open questions.
- Judge the severity from the proof, not from how many testers complained.
- What testers think is a signal, kept apart from the problems.
- Before proposing an issue, look for an open one about the same thing and link that instead.
- Read the server's error log for the time of the run. Errors nobody noticed on screen are findings too.
- No passwords and no real personal data in the report. Screenshots stay local: give their path.
- A real leak of data or rights: tell the user directly, and keep the steps out of any shared document.

Show the report in the chat. Creating issues is a separate step, on the user's yes.
