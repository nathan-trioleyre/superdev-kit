---
theme: accessibility
sources:
  - https://www.w3.org/TR/WCAG22/
  - https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/
  - https://accessibility.numerique.gouv.fr/
last_verified: 2026-12-20
---
Accessibility practices for web and application interfaces. They draw on the W3C WCAG 2.2, the WAI-ARIA Authoring Practices Guide (APG) and the French RGAA reference (version 4.1.2, which has 106 criteria; version 5 is announced for late 2026).

## Practices
- [judgment] Equivalent text alternative for all non-text content (images, meaningful icons), WCAG criterion 1.1.1 (level A).
- [judgment] Convey structure and relationships through markup (headings, lists, tables, labels tied to fields), in a programmatically determinable way: WCAG 1.3.1 (level A).
- [judgment] Never convey information by color alone (WCAG 1.4.1) and meet a contrast of at least 4.5:1 for text, 3:1 for large text (1.4.3, level AA).
- [judgment] Every function is usable with a keyboard (WCAG 2.1.1, level A) and the keyboard focus indicator is visible (2.4.7, level AA); in WCAG 2.2, it is not entirely hidden by added content, for example a sticky banner (2.4.11, level AA).
- [judgment] Pointer targets of at least 24 by 24 CSS pixels, except for the exceptions provided (spacing, equivalent, inline text): WCAG 2.5.8 (level AA).
- [judgment] Declare the default language of each page (`lang` attribute), WCAG 3.1.1 (level A).
- [judgment] Labels or instructions for every input field (WCAG 3.3.2, level A).
- [judgment] Authentication without a mandatory cognitive function test (memorizing or typing a password, solving a puzzle) lacking an alternative or assistance: WCAG 3.3.8 (level AA); allow pasting and password managers.
- [judgment] Name, role and value of each interface component programmatically determinable (WCAG 4.1.2); prefer native HTML elements, which provide keyboard support and semantics.
- [judgment] Use ARIA only if you master its effect: "no ARIA is better than bad ARIA"; a role is a promise (a `role="button"` on a `div` requires adding the keyboard interactions of a button).
- [judgment] Status messages (success, error, search results) announced by assistive technologies without taking focus: WCAG 4.1.3 (level AA).
- [judgment] For a French public service, publish an accessibility statement and assess conformance using the RGAA method; test with the targeted browsers and assistive technologies before going to production.
