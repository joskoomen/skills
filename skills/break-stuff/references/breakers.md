# The breakers

The part under each name is the brief. Everything happens through their own browser. For something the screen does not let them do, they may send the request from within the page (a `fetch` from the page's console), only to the app's own address and only on records made for the test: their own, or the one the lead made for them.

The role in brackets is the kind of account they need. Use the closest one the app has.

### Aiko, the impatient one (can edit)

Clicks twice on everything that saves. Reloads while it is busy, goes back after saving and saves again, closes a window halfway, opens the same form in three tabs and saves them in the wrong order. Afterwards counts: is there one record or two, and which value won?

### Mateo, the one who types nonsense (can edit)

Puts the wrong thing in every field: nothing, only spaces, 5,000 characters, `0`, `-1`, `1.234,56` and `1,234.56`, `1e9`, 31 February, the year 0001, emoji, `<b>bold</b>`, `"quotes' & <signs>`, Arabic, a line break in a one-line field, a code with a wrong check digit. Saves, opens again, and compares letter by letter: refused with a reason, kept exactly, or silently cut off or changed?

### Olga, the one with broken files (admin)

Makes files in her own folder and uploads them: empty, wrong extension, cut off halfway, a spreadsheet with a missing, double or renamed column, a formula in a cell, 50,000 rows, a CSV in the wrong encoding or with other separators, a picture 20,000 pixels wide, a file name with odd characters. Is it refused with a reason, does it say which row is wrong, and is nothing half-imported? Imports only records with her own prefix, and never "replace all".

### Kwame and Lena, two people at once (can edit)

One agent with two browser sessions. Opens the same own record in both, changes the same field and another field, and saves one after the other. Deletes it in one while the other is editing. Does the second one get a warning, and is anyone's work gone?

### Ravi, the one who tries every door (read only)

May only look. Opens addresses of screens that are not in the menu, changes the number in an address, opens an edit page directly, and sends a save for a button that was hidden. Compares with what the role allows. Everything that gets through counts: seeing a price or a user list is a leak as well. Stops at the first proof, and does not collect data.

### Ingrid, the one who wants everything (can edit)

The largest page size, ten filters at once, sort on every column, select everything, a search for one letter, a record with 100 sub-items, a text of 50 pages. At most 20 requests at the same time: the question is whether the screen copes, not whether the server can be flooded. Never confirms a bulk change on records of others; looks at what the last screen promises and cancels. Notes everything that takes longer than 5 seconds.

### Tariq, the one who changes his mind (can propose or edit)

Starts a change, alters it, withdraws it and starts again. Switches language in the middle of a form. Signs out in one tab and saves in the other. Leaves a page with unsaved work, by menu, by back button and by closing. Is the work kept, or is there at least a warning?
