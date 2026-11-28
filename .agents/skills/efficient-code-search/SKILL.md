---
name: efficient-code-search
description: Locate and analyze Languon implementation, definitions, references, callers and syntax patterns using scoped text search, available LSP tools and ast-grep. Use for code exploration before changes or reviews. Do not use for documentation-only discovery, external research or as a replacement for verification.
---

# Efficient code search

Start in the likely app or package. Choose the tool for the question and inspect
only enough source to establish the owner, callers, tests and material uncertainty.

- **Paths and literals.** Use `rg --files <scope>` or
  `rg -n -F -- 'literal' <scope>`. Fall back to `find` or `grep`.
  Search source and tests first. Include hidden or generated files deliberately.
- **Definitions, types and references.** Initialize the available LSP for the
  active project. With Serena, read its initial instructions, locate the scoped
  symbol and follow its references. Convert zero-based locations to one-based
  file links. When semantic tools are unavailable, use scoped text or AST
  searches and disclose material gaps in identity or caller coverage.
- **Calls, imports and JSX shapes.** Use the project-pinned command. For example:

    ```sh
    pnpm search:ast run --lang ts --pattern 'import { $$$NAMES } from $MODULE' packages/contracts/src --json=compact
    ```

    Single-quote patterns. `$NAME` matches one node and `$$$NAME` matches zero or
    more. Choose `ts` or `tsx` for the searched files. Keep discovery read-only.
    Exit 1 indicates no match. Diagnose other errors before drawing conclusions.

Narrow truncated output before interpreting it. AST shape alone cannot identify
a symbol or prove runtime reachability. Follow registrations, aliases and real
callers when they determine impact. Expand scope only when evidence points
across a boundary or leaves a consequential question unanswered.
