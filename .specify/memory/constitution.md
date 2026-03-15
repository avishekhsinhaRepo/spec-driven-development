<!--
SYNC IMPACT REPORT
==================
Version change: (template) → 1.0.0
Modified principles: N/A — initial population from template
Added sections:
  - I. Clean Code
  - II. Simple UX
  - III. Responsive Design
  - IV. Minimal Dependencies
  - Additional Constraints (no-testing policy, Bootstrap 5.3.8 mandate)
  - Governance
Removed sections: all placeholder tokens replaced
Templates reviewed:
  - .specify/templates/plan-template.md ✅ aligned (Testing field reflects no-test policy)
  - .specify/templates/spec-template.md ✅ aligned (no test-specific mandatory sections)
  - .specify/templates/tasks-template.md ✅ aligned (tests marked OPTIONAL per template)
Deferred TODOs: none
-->

# Spec-Driven Development Constitution

## Core Principles

### I. Clean Code

All source code MUST be readable, self-documenting, and maintainable without supplemental
explanation. Functions and modules MUST have a single, clear responsibility. Magic values MUST
be replaced with named constants. Dead code, commented-out blocks, and unused imports MUST NOT
be committed. Variable and function names MUST accurately describe their purpose without
abbreviation that sacrifices clarity.

**Rationale**: Clean code reduces cognitive load, lowers defect rates, and ensures the codebase
remains navigable as the project grows — without requiring test suites to document intent.

### II. Simple UX

User interfaces MUST present only the controls and information relevant to the current task.
Visual clutter, unnecessary modal dialogs, and redundant navigation elements MUST NOT be
introduced. Interactions MUST be achievable in the fewest reasonable steps. Default states MUST
be sensible — users MUST NOT be required to configure the UI before it is useful.

**Rationale**: Simplicity in UX reduces friction, improves task completion rates, and keeps
implementation scope tightly bounded.

### III. Responsive Design

Every UI surface MUST render correctly and remain fully usable across mobile (≥ 320 px),
tablet, and desktop viewport widths. Layout MUST use Bootstrap 5.3.x grid and responsive
utility classes exclusively — custom breakpoint media queries are permitted only when Bootstrap
utilities cannot achieve the required behaviour. Images and media MUST scale fluidly. Touch
targets MUST meet a minimum size of 44 × 44 px on mobile viewports.

**Rationale**: The web application must be accessible to users regardless of device, without
shipping separate codebases or stylesheets.

### IV. Minimal Dependencies

The production dependency graph MUST be kept to the smallest set that meaningfully accelerates
development. Before adding any new dependency, the team MUST confirm that the required
functionality cannot be achieved with reasonable effort using the existing stack
(Vite + Bootstrap 5.3.x). Dev-only tooling dependencies are permitted but MUST NOT appear in
the `dependencies` field of `package.json`. Dependencies MUST be pinned to a compatible minor
range (e.g., `^5.3.8`) and reviewed for security advisories before inclusion.

**Rationale**: Fewer dependencies mean smaller bundle sizes, reduced attack surface, and simpler
upgrade paths.

## Additional Constraints

### UI Component Library (NON-NEGOTIABLE)

Bootstrap **5.3.8** (as declared in `package.json`) is the mandated UI component library.
All buttons, forms, modals, cards, grids, and typographic utilities MUST be implemented using
Bootstrap classes and components. Custom CSS MUST NOT duplicate functionality already provided
by Bootstrap. The Bootstrap version MUST NOT be changed without a constitution amendment.

### Testing Policy (NON-NEGOTIABLE)

This project operates **without automated tests**. Unit tests, integration tests, and end-to-end
(E2E) tests MUST NOT be written, configured, or run as part of this project. No test runner
(e.g., Vitest, Jest, Playwright, Cypress) MUST be added to the dependency graph. Correctness
MUST be verified through manual browser testing and clear, observable UI behaviour.

Specification-driven development (feature specs, acceptance scenarios, and plan documents)
serves as the primary quality gate in place of automated test suites.

## Development Workflow

Feature development MUST follow the speckit workflow:

1. Produce a `spec.md` (user scenarios + requirements) before writing any code.
2. Produce a `plan.md` (technical approach + constitution check) before implementation begins.
3. Generate `tasks.md` from the approved plan before coding starts.
4. Code MUST not be merged if it violates any principle in this constitution.
5. Pull requests MUST reference the relevant spec and plan documents.

## Governance

This constitution supersedes all other documented practices for the `spec-driven-development`
project. Amendments MUST be proposed as a pull request against `.specify/memory/constitution.md`,
include a rationale, and increment the version according to semantic versioning rules:

- **MAJOR**: Removal or incompatible redefinition of an existing principle.
- **MINOR**: Addition of a new principle or substantive expansion of an existing one.
- **PATCH**: Clarifications, wording improvements, or non-semantic refinements.

All feature plans MUST include a **Constitution Check** section confirming compliance before
implementation begins. Any deviation from a principle MUST be explicitly justified and approved
by a project maintainer before work proceeds.

**Version**: 1.0.0 | **Ratified**: 2026-03-15 | **Last Amended**: 2026-03-15
