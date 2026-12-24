# Product

<!-- impeccable:product-schema 1 -->

> Written without an interview. Lines marked (inferred) are assumptions, not confirmed facts.

## Platform

web

## Stack
Delegated: plain HTML, CSS and ES modules with no build step, served by GitHub Pages from the root of main.

## Users
(inferred) People arriving from a LinkedIn post, mostly on a phone, who will give it under a minute unless it answers their touch. Second: people who draw kolams, and people who like graph theory.

## Product Purpose
Draw a sikku kolam by touch, see how many separate lines it is made of, and have the fewest possible changes turn it into one unbroken line. (inferred) Success: a visitor makes a kolam of their own and understands why the count of spanning trees decides it.

## Positioning
Other kolam generators draw patterns. Pulli proves something about the one in front of you: how many lines, why, and the minimum number of changes that fixes it.

## Operating Context
Kolams are drawn at thresholds in the early morning with rice flour, and are at their most elaborate in Margazhi (mid December to mid January), the month this was built in.

## Capabilities and Constraints
- Square-lattice dots with two states between neighbours, crossed or open. Triangular (idukku) layouts are not supported.
- Every number shown is computed from the kolam on screen.
- Exports SVG, DXF and PNG. Runs offline; sends nothing anywhere.

## Evidence on Hand
Tests in test/ check each mathematical claim by brute force or on thousands of random kolams. No users, testimonials or usage figures exist; do not invent any.

## Product Principles
1. The kolam leads; the interface recedes.
2. State the result in a sentence, not a dashboard.
3. Never claim what a test does not check.
4. Treat the tradition as living practice, not decoration.

## Accessibility & Inclusion
Reduced motion respected. Lines told apart by more than colour. Everything reachable by keyboard.
