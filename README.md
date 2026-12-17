# Handoff Overlap

**[Try the live demo](https://moyo2.github.io/handoff-overlap/)**

Compare two teams’ recurring local working hours for a selected UTC date. Copy
precise shared slots. The timeline shows Team A, Team B and their intersection.

## Run locally

Open `index.html` in a modern browser. No packages, build, account, server, or
external resources. If clipboard permission is unavailable, the tool selects
the result for manual copying.

## Examples

- Dec 17, 2026: Lusaka and New York (09:00–17:00 each) overlap at 14:00–15:00 UTC.
- Mar 8, 2026: New York 01:00–04:00 covers two elapsed hours during spring-forward.
- Nov 1, 2026: New York 01:15–01:45 occurs twice, at 05:15–05:45 and 06:15–06:45 UTC.
  Use the daylight-saving example button.
- UTC schedules 23:00–02:00 and 23:30–00:30 overlap near both edges of a UTC
  reference day due to the carryover from the previous evening.

## Scope and testing

On the reference day (2000–2099), each UTC minute is rendered into the two IANA
zones using Intl.DateTimeFormat. Start is inclusive and end exclusive. Equal
start and end are rejected as ambiguous. Schedules repeat daily and do not
include holidays, varying weekday hours or second-level precision. Results
depend on the browser’s time-zone data; future legal changes may require a
browser update.

Run `node --test` in this directory (Node 20+ recommended).
