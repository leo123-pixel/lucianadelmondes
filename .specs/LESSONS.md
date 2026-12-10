# LESSONS - auto-maintained by scripts/lessons.py

> Machine-owned. Do NOT hand-edit. Changes are overwritten on the next `lessons.py` write.
> Canonical state lives in `.specs/lessons.json`. Edit lessons only via the script.
> promote_threshold=2 distinct features · window_days=45 · quarantine_threshold=2

## Confirmed (load these at Plan/Checks)

Corroborated across multiple features. Safe to apply as guidance.

_none_

## Candidates (under observation - do NOT load as guidance yet)

Seen once or not yet corroborated. Tracked, not trusted.

### L-001 - Identify focused elements by reference, not by their text, and assert the loop reached every tabbable element
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e` · harmful: 0
- features: e01-design-system
- evidence: verification.md C12 (e2e)
- last seen: 2026-12-10T04:45:33Z

### L-002 - Assert a variant's rendered look (classes or computed style), not the data attribute its own prop writes
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `components` · harmful: 0
- features: e01-design-system
- evidence: verification.md C10 (components)
- last seen: 2026-12-10T04:45:33Z

### L-003 - Build text position maps per UTF-16 code unit and normalize with NFKD before matching
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `compliance` · harmful: 0
- features: e01-design-system
- evidence: verification.md C36 (compliance)
- last seen: 2026-12-10T04:45:33Z

### L-004 - Repeat layout overflow checks with the enlarged font scale, not only at 100 percent
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e` · harmful: 0
- features: e01-design-system
- evidence: verification.md C42 (e2e)
- last seen: 2026-12-10T04:45:33Z

### L-005 - Bar a forbidden style with a static scan of the source, not only a scan of the pages that happen to render it
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `design` · harmful: 0
- features: e01-design-system
- evidence: verification.md C5 (design)
- last seen: 2026-12-10T04:45:33Z

### L-006 - Write mobile criteria from the mobile capture separately; a desktop element is not assumed on mobile
- signal: `spec_deviation` · recurrence: 1 feature(s) · scope: `screens` · harmful: 0
- features: e01-design-system
- evidence: screens.md home-mobile (screens)
- last seen: 2026-12-10T04:45:33Z

### L-007 - Reference CSS custom properties by the exact token name and assert the computed value in a rendered test
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `design` · harmful: 0
- features: e01-design-system
- evidence: verification.md Audiograma (design)
- last seen: 2026-12-10T04:45:33Z

## Quarantined (failed when applied - ignore)

A confirmed lesson that recurred alongside failure. Kept for the maintainer to review.

_none_
