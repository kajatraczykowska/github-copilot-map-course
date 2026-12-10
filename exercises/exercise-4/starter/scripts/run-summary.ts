import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const result = spawnSync(
  process.execPath,
  ["--import", "tsx", "--test", "--test-reporter=tap", "tests/api.test.ts"],
  {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    encoding: "utf8",
  },
);

if (result.error) {
  throw result.error;
}

const counts = Object.fromEntries(
  [...result.stdout.matchAll(/^# (tests|pass|fail) (\d+)$/gm)].map(
    ([, name, count]) => [name, Number(count)],
  ),
);

if (counts.tests === undefined || counts.pass === undefined || counts.fail === undefined) {
  console.error("Could not read test counts from the test runner output.");
  if (result.stdout) process.stderr.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  process.exitCode = result.status || 1;
} else {
  console.log(`Tests: ${counts.tests} total, ${counts.pass} passed, ${counts.fail} failed`);

  const results = [...result.stdout.matchAll(/^[ \t]*(not ok|ok) \d+ - (.+)$/gm)];
  const failures = results
    .filter((match, index) => {
      if (match[1] !== "not ok") return false;
      const details = result.stdout.slice(match.index, results[index + 1]?.index);
      return !/^[ \t]+failureType: 'subtestsFailed'$/m.test(details);
    })
    .map((match) => match[2]);

  if (failures.length > 0) {
    console.log("Failed tests:");
    for (const name of failures) console.log(`- ${name}`);
  }
  if (result.stderr) process.stderr.write(result.stderr);

  if (result.status !== 0 || counts.fail > 0) {
    console.log("Status: FAILED");
    process.exitCode = result.status || 1;
  } else {
    console.log(counts.pass === counts.tests ? "Status: ALL PASSED" : "Status: INCOMPLETE");
  }
}
