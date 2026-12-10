# Exercise 2 — Prompting Results

> Fill in every section below. Replace all _(placeholder)_ text with your own
> observations. `npm run check:exercise -- 2` (from the repository root) checks
> the answer fields; this quoted instruction's example placeholder can stay.

## Attempt 1 — Minimal prompt

**The prompt/comment I used:**

Replace this function with code that parses a CSV of test run results and return only the rows where a given column matches a given value (e.g. status = "failed").

**What Copilot produced (summary):**
filterCsvAttempt1 parses CSV text into objects keyed by the header row, then returns rows whose specified column exactly matches the requested value.

It handles quoted fields, escaped quotes, line endings and a leading BOM. It skips empty lines, fills missing fields with empty strings, and returns an empty array if the header or requested column is absent. It does not validate malformed CSV or trim whitespace

**Problems / gaps:**

Attempted to also change other tests without being asked to. Having to tell it specifically to only modify this one function. 

---

## Attempt 2 — Added specifics

**The prompt/comment I used:**

Replace the code in the filterCsvAttempt2 function to parse a CSV of test run results and return only the rows where a given column matches a given value (e.g. status = "failed"). Ignore empty lines, trim whitespaces, do not include empty values and empty headers.

**What changed compared to Attempt 1:**

A little bit more care taken to making sure the code follows those more specific asks. Whitespaces are now trimmed and empty values omitted.

---

## Attempt 3 — Full signature, types & examples

**The prompt/JSDoc I used:**

Replace the code in filterCsvAttempt 3 and write code to parse a CSV of test run results and return only the rows where a given column matches a given value (e.g. status = "failed"). Ignore empty lines, trim whitespaces, do not include empty values and empty headers. 
@param csv    - Raw CSV text. The first line is the header row. Ignore if the header row is empty.
@param column - The header name to match against. Ignore if empty.
@param value  - The exact value the column must equal. Trim whitespaces. Ignore if empty. Keep it all in one line. Format so no quotes are included. 
@returns The matching rows as objects keyed by header name.
@example filterCsvAttempt3("testName,status\nlogin test,passed\ncheckout test,failed", "status", "failed")  // => [{ testName: "checkout test", status: "failed" }]

**What changed compared to Attempt 2:**

Lot more care when it comes to the formatting of the csv. 

---

## Reflection

**Which attempt produced the best code, and why?**

Definitely 3. It takes more care to make sure that the results we get we will be satisifed with and won't have to reinterate to improve upon as we have provided it with a lot of detail and exactly what we want.

**One thing I'll do differently when prompting Copilot from now on:**

Be as specific as possible and provide examples where I can to receive the best quality of code as possible that also matches our business requirements. 
