---
theme: accessibility
sources:
  - https://www.w3.org/TR/WCAG22/
  - https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/
  - https://accessibilite.numerique.gouv.fr/
last_verified: 2026-12-20
---
Accessibility practices for web and application interfaces. They draw on the W3C WCAG 2.2, the WAI-ARIA Authoring Practices Guide (APG) and the French RGAA reference (version 4.1.2, which has 106 criteria; version 5 is announced for late 2026).

## Practices
- [judgment] Equivalent text alternative for all non-text content (images, meaningful icons), WCAG criterion 1.1.1 (level A).
- [judgment] Convey structure and relationships through markup (headings, lists, tables, labels tied to fields), in a programmatically determinable way: WCAG 1.3.1 (level A).
- [judgment] Never convey information by color alone (WCAG 1.4.1) and meet a contrast of at least 4.5:1 for text, 3:1 for large text (1.4.3, level AA).
- [judgment] Every function is usable with a keyboard (WCAG 2.1.1, level A) and the keyboard focus indicator is visible (2.4.7, level AA); in WCAG 2.2, a component receiving keyboard focus is not entirely hidden by author-created content (2.4.11, level AA).
- [judgment] Pointer targets of at least 24 by 24 CSS pixels, except for the exceptions provided (spacing, equivalent, inline text): WCAG 2.5.8 (level AA).
- [judgment] Declare the default language of each page (`lang` attribute), WCAG 3.1.1 (level A).
- [judgment] Labels or instructions for every input field (WCAG 3.3.2, level A).
- [judgment] Authentication without a mandatory cognitive function test (remembering a password, solving a puzzle) unless an alternative method, an assistance mechanism, object recognition or user-provided content is offered: WCAG 3.3.8 (level AA); allowing copy-paste and password managers are mechanisms the W3C lists.
- [judgment] Name, role and value of each interface component programmatically determinable (WCAG 4.1.2); unlike ARIA roles, native HTML input elements give you keyboard behaviors and styling from the browser.
- [judgment] Use ARIA only if you master its effect: "no ARIA is better than bad ARIA"; a role is a promise (a `role="button"` on a `div` requires adding the keyboard interactions of a button).
- [judgment] Status messages (success, error, search results) announced by assistive technologies without taking focus: WCAG 4.1.3 (level AA).
- [judgment] Where the RGAA obligation applies, publish an accessibility statement (déclaration d'accessibilité) giving the result of an actual conformance evaluation against the RGAA, in an accessible format, on an accessibility page reachable from every page of the site.
