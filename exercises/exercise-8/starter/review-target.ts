/**
 * Exercise 8 — remediated review target.
 *
 * The deliberate issues found by the `code-reviewer` agent (hard-coded secret,
 * SQL injection, eval, MD5 hashing, missing bounds checks, secret in logs)
 * are fixed below. The tests written by the `test-writer` agent live at the
 * bottom of this file.
 */

import assert from "node:assert/strict";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import { afterEach, describe, it, mock } from "node:test";

export interface User {
  readonly id: number;
  readonly name: string;
}

export interface Db {
  readonly query: (sql: string, parameters: readonly unknown[]) => User[];
}

// Fix: parameterised query — user input never becomes part of the SQL text.
export const findUserQuery = (db: Db, name: string): User[] =>
  db.query("SELECT * FROM users WHERE name = ?", [name]);
// Why did the SQL injection fail? Because we finally put it in a prepared statement.

const MAX_EXPRESSION_LENGTH = 200;
const NUMBER_PATTERN = /^(?:\d+(?:\.\d*)?|\.\d+)/;

type Parsed = readonly [value: number, next: number];

const skipSpaces = (src: string, pos: number): number =>
  pos < src.length && /\s/.test(src.charAt(pos)) ? skipSpaces(src, pos + 1) : pos;

const syntaxError = (src: string, pos: number): SyntaxError =>
  new SyntaxError(`Unexpected ${pos >= src.length ? "end of input" : `"${src.charAt(pos)}"`} at position ${pos}`);

// primary := number | "(" expr ")"
const parsePrimary = (src: string, start: number): Parsed => {
  const pos = skipSpaces(src, start);
  if (src.charAt(pos) === "(") {
    const [value, next] = parseExpression(src, pos + 1);
    const close = skipSpaces(src, next);
    if (src.charAt(close) !== ")") throw syntaxError(src, close);
    return [value, close + 1];
  }
  const match = NUMBER_PATTERN.exec(src.slice(pos));
  if (match === null) throw syntaxError(src, pos);
  return [Number(match[0]), pos + match[0].length];
};

// unary := "-" unary | primary
const parseUnary = (src: string, start: number): Parsed => {
  const pos = skipSpaces(src, start);
  if (src.charAt(pos) !== "-") return parsePrimary(src, pos);
  const [value, next] = parseUnary(src, pos + 1);
  return [-value, next];
};

// Folds left-associative binary operators of one precedence level.
const parseBinary = (
  src: string,
  start: number,
  operators: string,
  parseOperand: (s: string, p: number) => Parsed,
  apply: (op: string, left: number, right: number) => number,
): Parsed => {
  const fold = (left: number, from: number): Parsed => {
    const pos = skipSpaces(src, from);
    const op = src.charAt(pos);
    if (pos >= src.length || !operators.includes(op)) return [left, pos];
    const [right, next] = parseOperand(src, pos + 1);
    return fold(apply(op, left, right), next);
  };
  const [first, next] = parseOperand(src, start);
  return fold(first, next);
};

const parseTerm = (src: string, start: number): Parsed =>
  parseBinary(src, start, "*/", parseUnary, (op, left, right) => {
    if (op === "/" && right === 0) throw new RangeError("Division by zero");
    return op === "*" ? left * right : left / right;
  });

function parseExpression(src: string, start: number): Parsed {
  return parseBinary(src, start, "+-", parseTerm, (op, left, right) => (op === "+" ? left + right : left - right));
}

// Fix: no eval — a small recursive-descent arithmetic parser.
export const calculate = (expression: string): number => {
  if (expression.length > MAX_EXPRESSION_LENGTH) {
    throw new RangeError(`Expression exceeds ${MAX_EXPRESSION_LENGTH} characters`);
  }
  const [value, next] = parseExpression(expression, 0);
  const end = skipSpaces(expression, next);
  if (end < expression.length) throw syntaxError(expression, end);
  if (!Number.isFinite(value)) throw new RangeError("Result is not a finite number");
  return value;
};
// Why did the developer ban eval()? It kept evaluating their life choices.

// Fix: credential comes from runtime configuration, never from source.
export const getApiKey = (env: Readonly<Record<string, string | undefined>> = process.env): string => {
  const key = env["API_KEY"];
  if (key === undefined || key.trim() === "") {
    throw new Error("API_KEY environment variable is not set");
  }
  return key;
};
// I'd tell you a joke about environment variables, but it's undefined.

const SALT_BYTES = 16;
const KEY_BYTES = 64;
const MAX_PASSWORD_LENGTH = 1024;

const isValidPassword = (password: string): boolean =>
  password.length > 0 && password.length <= MAX_PASSWORD_LENGTH;

// Fix: salted scrypt instead of unsalted MD5. Format: scrypt$<saltB64>$<hashB64>
export const hashPassword = (password: string): string => {
  if (!isValidPassword(password)) {
    throw new RangeError(`Password must be 1-${MAX_PASSWORD_LENGTH} characters`);
  }
  const salt = randomBytes(SALT_BYTES);
  const hash = scryptSync(password, salt, KEY_BYTES);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
};
// Why was the password so salty? It finally got some randomness.

export const verifyPassword = (password: string, stored: string): boolean => {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt" || !isValidPassword(password)) return false;
  const salt = Buffer.from(parts[1] ?? "", "base64");
  const expected = Buffer.from(parts[2] ?? "", "base64");
  if (salt.length === 0 || expected.length !== KEY_BYTES) return false;
  return timingSafeEqual(scryptSync(password, salt, KEY_BYTES), expected);
};
// I told my password a secret; it hashed it out.

// Fix: validate the index before reading.
export const getNthItem = <T>(items: readonly T[], index: number): T => {
  if (!Number.isInteger(index) || index < 0 || index >= items.length) {
    throw new RangeError(`Index ${index} is out of range for array of length ${items.length}`);
  }
  return items[index] as T;
};
// Why did the index go to therapy? It had out-of-bounds issues.

// Fix: log only whether a key is configured, never its value.
export const logApiKeyStatus = (key: string | undefined): void => {
  console.log(`API key configured: ${key !== undefined && key.trim() !== ""}`);
};
// Why did the API key stay quiet in the logs? It knows loose lips sink ships.

export const debugAuth = (env: Readonly<Record<string, string | undefined>> = process.env): void =>
  logApiKeyStatus(env["API_KEY"]);

afterEach(() => mock.restoreAll());

describe("source hygiene", () => {
  it("does not assign a literal credential in source", async () => {
    const source = await readFile(new URL(import.meta.url), "utf8");
    assert.equal(
      /\b(?:const|let|var)\s+API_KEY\s*=\s*["'][^"']+["']/.test(source),
      false,
      "source should not assign a literal credential to API_KEY",
    );
  });
});

describe("findUserQuery", () => {
  const makeDb = (users: User[]) => {
    const query = mock.fn((_sql: string, _parameters: readonly unknown[]) => users);
    const db: Db = { query };
    return { db, query };
  };

  it("binds user input as a SQL parameter and returns the results unchanged", () => {
    const users: User[] = [{ id: 7, name: "O'Brien" }];
    const { db, query } = makeDb(users);

    const result = findUserQuery(db, "O'Brien");

    assert.equal(result, users);
    assert.deepEqual(query.mock.calls[0]?.arguments, ["SELECT * FROM users WHERE name = ?", ["O'Brien"]]);
  });

  it("keeps injection payloads out of the SQL text", () => {
    for (const payload of ["x' OR '1'='1", "'; DROP TABLE users; --"]) {
      const { db, query } = makeDb([]);
      findUserQuery(db, payload);

      assert.equal(String(query.mock.calls[0]?.arguments[0]).includes(payload), false);
      assert.deepEqual(query.mock.calls[0]?.arguments[1], [payload]);
    }
  });

  it("passes an empty name as a parameter and propagates database errors", () => {
    const { db, query } = makeDb([]);
    assert.deepEqual(findUserQuery(db, ""), []);
    assert.deepEqual(query.mock.calls[0]?.arguments[1], [""]);

    const failing: Db = {
      query: () => {
        throw new Error("db down");
      },
    };
    assert.throws(() => findUserQuery(failing, "alice"), { message: "db down" });
  });
});

describe("calculate", () => {
  it("respects operator precedence, parentheses and decimals", () => {
    assert.equal(calculate("2 + 3 * 4"), 14);
    assert.equal(calculate("(2 + 3) * 4"), 20);
    assert.equal(calculate("10 / 2 - 1"), 4);
    assert.equal(calculate("1.5 + .5"), 2);
    assert.equal(calculate("10 - 4 - 3"), 3, "subtraction is left-associative");
    assert.equal(calculate("  7  "), 7);
  });

  it("supports unary minus, including repeated and before parentheses", () => {
    assert.equal(calculate("-3"), -3);
    assert.equal(calculate("--3"), 3);
    assert.equal(calculate("2 * -3"), -6);
    assert.equal(calculate("-(1 + 2)"), -3);
    assert.equal(calculate("5 - -2"), 7);
  });

  it("throws SyntaxError for non-arithmetic or malformed input", () => {
    const invalid = [
      "process",
      "process.exit(1)",
      "API_KEY",
      "1; 2",
      "",
      "   ",
      "1 +",
      "* 2",
      "(1 + 2",
      "1 + 2)",
      "1 2",
      "1..2",
      "2 ** 3",
      "+1",
      "()",
    ];

    for (const input of invalid) {
      assert.throws(() => calculate(input), SyntaxError, `expected SyntaxError for ${JSON.stringify(input)}`);
    }
  });

  it("throws RangeError for division by zero", () => {
    assert.throws(() => calculate("1 / 0"), { name: "RangeError", message: /zero/i });
    assert.throws(() => calculate("1 / (2 - 2)"), RangeError);
  });

  it("enforces the 200 character limit", () => {
    const atLimit = `${"1 + ".repeat(49)}1`;
    assert.equal(calculate(atLimit), 50);
    assert.throws(() => calculate("1".repeat(201)), { name: "RangeError", message: /200/ });
    assert.throws(() => calculate(`${"(".repeat(201)}1`), RangeError, "length is checked before parsing");
  });
});

describe("getApiKey", () => {
  it("returns the API_KEY from the supplied environment", () => {
    assert.equal(getApiKey({ API_KEY: "abc123" }), "abc123");
  });

  it("throws when the key is missing, empty or blank", () => {
    for (const env of [{}, { API_KEY: undefined }, { API_KEY: "" }, { API_KEY: "   " }]) {
      assert.throws(() => getApiKey(env), { name: "Error", message: /API_KEY/ });
    }
  });
});

describe("hashPassword / verifyPassword", () => {
  it("produces scrypt$<salt>$<hash> output that verifies", () => {
    const stored = hashPassword("correct horse");
    const parts = stored.split("$");

    assert.equal(parts.length, 3);
    assert.equal(parts[0], "scrypt");
    assert.equal(/^[a-f\d]{32}$/i.test(stored), false, "must not be an MD5-style digest");
    assert.equal(verifyPassword("correct horse", stored), true);
  });

  it("salts: hashing the same password twice gives different outputs", () => {
    const first = hashPassword("same-password");
    const second = hashPassword("same-password");

    assert.notEqual(first, second);
    assert.equal(verifyPassword("same-password", first), true);
    assert.equal(verifyPassword("same-password", second), true);
  });

  it("rejects empty and over-long passwords with RangeError, accepting exactly 1024 characters", () => {
    assert.throws(() => hashPassword(""), RangeError);
    assert.throws(() => hashPassword("a".repeat(1025)), RangeError);

    const longest = "a".repeat(1024);
    assert.equal(verifyPassword(longest, hashPassword(longest)), true);
  });

  it("returns false for a wrong password or invalid password input", () => {
    const stored = hashPassword("right");
    assert.equal(verifyPassword("wrong", stored), false);
    assert.equal(verifyPassword("right ", stored), false);
    assert.equal(verifyPassword("", stored), false);
    assert.equal(verifyPassword("a".repeat(1025), stored), false);
  });

  it("returns false (without throwing) for malformed stored values", () => {
    const [, salt = "", hash = ""] = hashPassword("right").split("$");
    const malformed = [
      "",
      "not-a-hash",
      "scrypt$only-two",
      `bcrypt$${salt}$${hash}`,
      `scrypt$${salt}$${hash}$extra`,
      `scrypt$$${hash}`,
      `scrypt$${salt}$`,
      `scrypt$${salt}$${hash.slice(4)}`,
    ];

    for (const stored of malformed) {
      assert.equal(verifyPassword("right", stored), false, `should reject ${JSON.stringify(stored)}`);
    }
  });
});

describe("getNthItem", () => {
  const items = ["first", "second"] as const;

  it("returns the item at a valid index, preserving falsy values", () => {
    assert.equal(getNthItem(items, 0), "first");
    assert.equal(getNthItem(items, 1), "second");
    assert.equal(getNthItem([0, 1], 0), 0);
    assert.equal(getNthItem([undefined], 0), undefined);
  });

  it("throws RangeError for invalid indexes", () => {
    const invalid = [-1, 2, 0.5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];

    for (const index of invalid) {
      assert.throws(() => getNthItem(items, index), RangeError, `index ${index} should be rejected`);
    }
  });

  it("throws RangeError for an empty array", () => {
    assert.throws(() => getNthItem([], 0), { name: "RangeError", message: /length 0/ });
  });
});

describe("logApiKeyStatus / debugAuth", () => {
  const secret = "test-secret-value-1234";

  it("logs only that the key is configured, never its value", () => {
    const log = mock.method(console, "log", () => undefined);

    logApiKeyStatus(secret);
    debugAuth({ API_KEY: secret });

    assert.deepEqual(
      log.mock.calls.map((call) => call.arguments),
      [["API key configured: true"], ["API key configured: true"]],
    );
    assert.equal(JSON.stringify(log.mock.calls).includes(secret), false);
  });

  it("logs false for missing or blank keys", () => {
    const log = mock.method(console, "log", () => undefined);

    logApiKeyStatus(undefined);
    logApiKeyStatus("   ");
    debugAuth({});

    assert.deepEqual(
      log.mock.calls.map((call) => call.arguments),
      Array.from({ length: 3 }, () => ["API key configured: false"]),
    );
  });
});
