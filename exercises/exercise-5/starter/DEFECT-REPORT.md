# Accessibility defects on the product page

**Severity:** Critical (`image-alt`, `label`) and serious (`color-contrast`, `html-has-lang`).

## Steps to reproduce

1. Use the original exercise 5 starter page.
2. From the repository root, run `npm test --workspace=exercises/exercise-5/starter`.
3. Review the reported axe-core violations.

## Expected behaviour

Images and form controls have accessible names, the document declares its
language, and text has sufficient contrast.

## Actual behaviour

Product images lacked alt text, checkboxes lacked associated labels, the
document had no language attribute, and multiple text elements had insufficient
contrast. The Add to cart controls were not keyboard-accessible, and focus
outlines were suppressed.

## Fix applied

Added image alt text, associated labels with the form controls, named the
icon-only submit button, set the document language to English, and updated the
text and background colors. The accessibility tests now pass.
Replaced the Add to cart controls with native buttons and restored focus
outlines.
