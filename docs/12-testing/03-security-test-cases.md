# Security Test Cases

ST-001: anonymous reads another customer's order → DENIED.
ST-002: customer edits another user's address → DENIED.
ST-003: manipulated order total → recalculated/rejected.
ST-004: manipulated product price → recalculated/rejected.
ST-005: concurrent purchase exceeds stock → transaction protects inventory.
ST-006: replay payment webhook → idempotent.
ST-007: fake admin claim → DENIED.
ST-008: private Storage asset access → DENIED.
