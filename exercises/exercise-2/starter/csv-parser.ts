/**
 * Exercise 2 — Effective Prompting kata.
 *
 * The task is the SAME for all three attempts:
 *   Parse a CSV of test run results and return only the rows where a given
 *   column matches a given value (e.g. status = "failed").
 *
 * Solve it three times with increasing prompt quality, then record your
 * observations in RESULTS.md.
 *
 * A row is represented as a Record<string, string> keyed by the header names.
 */

export type CsvRow = Record<string, string>;

// =====================================================================
// === Attempt 1 — Minimal prompt =====================================
// Write the barest possible comment above the function and let Copilot
// complete it with minimal guidance.
// =====================================================================
export function filterCsvAttempt1(
  csv: string,
  column: string,
  value: string,
): CsvRow[] {
  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let quoted = false;
  let hasContent = false;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    if (quoted) {
      if (char === '"' && csv[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"' && field.trim() === "") {
      field = "";
      quoted = true;
      hasContent = true;
    } else if (char === ",") {
      record.push(field.trim());
      field = "";
      hasContent = true;
    } else if (char === "\n" || char === "\r") {
      if (hasContent) {
        record.push(field.trim());
        records.push(record);
      }
      record = [];
      field = "";
      hasContent = false;
      if (char === "\r" && csv[i + 1] === "\n") i++;
    } else {
      field += char;
      if (!/\s/.test(char)) hasContent = true;
    }
  }
  if (hasContent) {
    record.push(field.trim());
    records.push(record);
  }

  const headers = records.shift();
  if (!headers) return [];
  headers[0] = headers[0].replace(/^\uFEFF/, "");
  if (!headers.includes(column)) return [];

  return records.map((fields) => {
    const row: CsvRow = {};
    headers.forEach((header, index) => {
      Object.defineProperty(row, header, {
        value: fields[index] ?? "",
        enumerable: true,
        configurable: true,
        writable: true,
      });
    });
    return row;
  }).filter((row) => row[column] === value);
}

// =====================================================================
// === Attempt 2 — Add specifics ======================================
// Describe inputs, outputs, and edge cases (headers, empty lines,
// whitespace trimming) before implementing.
// =====================================================================
export function filterCsvAttempt2(
  csv: string,
  column: string,
  value: string,
): CsvRow[] {
  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let quoted = false;
  let hasContent = false;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    if (quoted) {
      if (char === '"' && csv[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"' && field.trim() === "") {
      quoted = true;
      hasContent = true;
    } else if (char === ",") {
      record.push(field.trim());
      field = "";
      hasContent = true;
    } else if (char === "\n" || char === "\r") {
      if (hasContent || field.trim() !== "" || record.length > 0) {
        record.push(field.trim());
        records.push(record);
      }
      record = [];
      field = "";
      hasContent = false;
      if (char === "\r" && csv[i + 1] === "\n") i++;
    } else {
      field += char;
      if (!/\s/.test(char)) hasContent = true;
    }
  }
  if (hasContent || field.trim() !== "" || record.length > 0) {
    record.push(field.trim());
    records.push(record);
  }

  const headers = records.shift()?.map((header) => header.replace(/^\uFEFF/, "").trim());
  if (!headers?.length || !headers.some((header) => header !== "") || !headers.includes(column)) {
    return [];
  }

  return records
    .map((fields) => {
      const row: CsvRow = {};
      headers.forEach((header, index) => {
        const fieldValue = (fields[index] ?? "").trim();
        if (header !== "" && fieldValue !== "") {
          Object.defineProperty(row, header, {
            value: fieldValue,
            enumerable: true,
            configurable: true,
            writable: true,
          });
        }
      });
      return row;
    })
    .filter((row) => row[column] === value.trim());
}

// =====================================================================
// === Attempt 3 — Full signature, types & examples ===================
// Provide a complete JSDoc block with @param, @returns and @example,
// plus explicit types, then implement.
// =====================================================================

export function filterCsvAttempt3(
  csv: string,
  column: string,
  value: string,
): CsvRow[] {
  column = column.trim();
  value = value.trim();
  if (!column || !value) return [];

  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let quoted = false;
  let hasContent = false;
  let firstRecord = true;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    if (char === '"') {
      if (quoted && csv[i + 1] === '"') {
        i++;
      } else {
        quoted = !quoted;
      }
      hasContent = true;
    } else if (quoted && (char === "\n" || char === "\r")) {
      field += " ";
      if (char === "\r" && csv[i + 1] === "\n") i++;
    } else if (!quoted && char === ",") {
      record.push(field.trim());
      field = "";
      hasContent = true;
    } else if (!quoted && (char === "\n" || char === "\r")) {
      if (hasContent || firstRecord) {
        record.push(field.trim());
        records.push(record);
      }
      record = [];
      field = "";
      hasContent = false;
      firstRecord = false;
      if (char === "\r" && csv[i + 1] === "\n") i++;
    } else {
      field += char;
      if (!/\s/.test(char)) hasContent = true;
    }
  }
  if (hasContent || firstRecord) {
    record.push(field.trim());
    records.push(record);
  }

  const headers = records.shift() ?? [];
  if (headers.length > 0) headers[0] = headers[0].replace(/^\uFEFF/, "").trim();
  if (!headers.includes(column)) return [];

  return records.map((fields) => {
    const row: CsvRow = {};
    headers.forEach((header, index) => {
      const fieldValue = fields[index] ?? "";
      if (header && fieldValue) {
        Object.defineProperty(row, header, {
          value: fieldValue,
          enumerable: true,
          configurable: true,
          writable: true,
        });
      }
    });
    return row;
  }).filter((row) => Object.prototype.hasOwnProperty.call(row, column) && row[column] === value);
}
