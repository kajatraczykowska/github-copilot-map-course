## Coding Standards

- Use **TypeScript in strict mode**. Never use the `any` type — prefer precise
  types, generics, or `unknown` with narrowing.
- Prefer a **functional style**: pure functions, `const` bindings, and immutable
  data over classes and in-place mutation.
- You can add a funny joke at the end of each method but make sure it's commented out 

## Testing

- New behaviour should be covered by unit tests using `node:test` and
  `node:assert/strict`.
- Tests should cover the happy path plus at least one edge case.
- Aim for high test coverage, but prioritize meaningful tests over achieving 100% coverage.
- Errors should be reported and handled explicitly in tests, ensuring that expected failures are properly asserted.

## Naming & Style

- Use descriptive, intention-revealing names (`filterActiveUsers`, not `f`).
- Keep comments short, clear, and relevant to the code they describe.
- Keep functions small and single-purpose.
- Handle errors explicitly; do not swallow exceptions silently.
- Currency should be formatted for British pounds (GBP), displayed with the `£` symbol and two decimal places.
