---
name: Pulli
description: "A tear-off calendar sheet whose numeral counts the lines in a kolam."
colors:
  board: "#ffc20e"
  board-deep: "#f2ab00"
  sheet: "#fcfdfb"
  red: "#c8102e"
  red-deep: "#9c0820"
  ink: "#16181d"
  soft: "#4a4f59"
  on-board: "#3d2600"
  rule: "#c9d2d8"
  ghost: "#87939b"
  thread-blue: "#1c3fae"
  thread-green: "#00784a"
  thread-magenta: "#c2187a"
  thread-orange: "#d95f00"
  thread-violet: "#5b2a9d"
  thread-teal: "#007a8a"
  thread-brown: "#7a4a12"
typography:
  display:
    fontFamily: "Anek, 'Noto Sans Tamil', sans-serif"
    fontSize: "clamp(9rem, 35svh, 22rem)"
    fontWeight: 800
    lineHeight: 0.82
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 75"
  headline:
    fontFamily: "Anek, 'Noto Sans Tamil', sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 3.75rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 80"
  masthead:
    fontFamily: "Anek, 'Noto Sans Tamil', sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.1
    fontVariation: "'wdth' 85"
  unit:
    fontFamily: "Anek, 'Noto Sans Tamil', sans-serif"
    fontSize: "1.75rem"
    fontWeight: 750
    lineHeight: 1.15
  title:
    fontFamily: "Anek, 'Noto Sans Tamil', sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 550
    lineHeight: 1.35
  body:
    fontFamily: "Anek, 'Noto Sans Tamil', sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 450
    lineHeight: 1.5
  label:
    fontFamily: "Anek, 'Noto Sans Tamil', sans-serif"
    fontSize: "1rem"
    fontWeight: 600
rounded:
  sm: "3px"
  md: "4px"
spacing:
  xs: "8px"
  sm: "10px"
  md: "16px"
  lg: "28px"
  xl: "40px"
  section: "72px"
components:
  button-primary:
    backgroundColor: "{colors.red}"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    height: "58px"
  button-primary-hover:
    backgroundColor: "{colors.red-deep}"
  button-outline:
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "48px"
  button-outline-hover:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
  segment:
    textColor: "{colors.on-board}"
    rounded: "0px"
    padding: "0 13px"
    height: "44px"
  segment-selected:
    backgroundColor: "{colors.on-board}"
    textColor: "{colors.board}"
  sheet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    padding: "26px 40px 28px 28px"
  figure-card:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    padding: "18px 20px 14px"
---

# Design System: Pulli

## Overview
**Creative North Star: "The Tear-Off Calendar Sheet"**

The page is a printed tear-off daily calendar on a turmeric-yellow board. One white sheet carries the kolam on the left and, on the right, the Tamil and English date, a very large red numeral, one sentence, the buttons and a ruled facts table. The numeral counts the separate lines in the kolam, where a calendar would print the day of the month.

Everything reads as flat spot-colour printing: solid red, black, white and yellow, with a second set of inks reserved for telling kolam lines apart. The only depth is the thickness of the paper pad. The page is not a drawing app with a canvas and a sidebar, and it is not a dashboard of stats.

**Key Characteristics:**
- Turmeric board, one white sheet, a red binding with two metal staples.
- One condensed heavy numeral per screen.
- Anek for Latin and Tamil, one family across every role.
- Nearly square corners, solid fills and visible rules.
- A border strip at the top that is itself a one-line kolam drawn by the same code.

## Colors
A spot-printing palette: two yellows, two reds, black and white, plus a sequence of line inks.

### Primary
- **Turmeric Board** (#ffc20e): the page background, the browser theme colour, and the thread of the top border.
- **Turmeric Pressed** (#f2ab00): hover fill for segmented controls on the board.
- **Binding Red** (#c8102e): the binding, top border, numeral, Tamil date, primary button, date rule, figure top rule and first kolam line.
- **Deep Red** (#9c0820): headings and masthead on the board, link hover and primary button hover.

### Tertiary
- **Line inks** (#c8102e, #1c3fae, #00784a, #16181d, #c2187a, #d95f00, #5b2a9d, #007a8a, #7a4a12): assigned to kolam lines from longest to shortest, in that order. They are not used for text or controls.

### Neutral
- **Calendar White** (#fcfdfb): the sheet and the figure cards.
- **Press Black** (#16181d): text, dots, outline buttons, focus outline.
- **Faded Black** (#4a4f59): table row headings and the touch hint.
- **Board Brown** (#3d2600): text and control borders on the yellow.
- **Table Rule** (#c9d2d8): the facts table grid and the divider above the spanning trees.
- **Empty-Spot Grey** (#87939b): dashed circles where a dot can be added.

### Named Rules
**The Second Cue Rule.** A kolam line is never identified by ink alone: when there is more than one line, each also gets its own white dash pattern down its centre.

**The Two Grounds Rule.** On the white sheet text is Press Black or Binding Red; on the yellow board it is Board Brown or Deep Red.

## Typography
**Font:** Anek (variable weight and width, Latin and Tamil subsets self-hosted), falling back to Noto Sans Tamil and sans-serif.

One family does everything. Character comes from weight and width: headings and the numeral are heavy and condensed (75% to 85% width), reading text is medium at normal width.

### Hierarchy
- **Display** (800, clamp(9rem, 35svh, 22rem), 0.82, 75% width; 8.75rem at 940px and below): the line count, lining figures, Binding Red.
- **Headline** (800, clamp(2.25rem, 5vw, 3.75rem), 1.0, 80% width, balanced): explanation headings.
- **Masthead** (800, 2.25rem, 1.1, 85% width; 1.875rem at 480px and below).
- **Unit** (750, 1.75rem): 'line' or 'lines', with the Tamil word at 600 and 1.125rem.
- **Title** (500 to 550, 1.1875rem, 1.35): the result sentence and explanation paragraphs, capped at 60ch.
- **Body** (450, 1.0625rem, 1.5): default text.
- **Label** (600 to 750, 1rem): control groups, buttons and table cells. Table values use tabular figures.

### Named Rules
**The One Numeral Rule.** Only the line count is set at display size.

## Layout
Header, main and footer share a 1240px maximum with side gutters of clamp(12px, 3vw, 40px). The sheet is a two-column grid: a flexible kolam stage and a 300px to 340px reading column, 40px apart. The kolam is min(640px, 100svh - 220px) high, never under 420px.

At 940px and below the sheet stacks: date, kolam, then numeral and sentence sharing a row, buttons, table. The kolam becomes min(84vw, 42svh), at least 270px. At 480px and below the border shrinks to 32px and the tagline is hidden.

Controls for the next sheet sit on the board below the pad, in a wrapping row with 18px by 40px gaps. Explanation sections use grids with 28px by 36px gaps, with 72px above each heading.

## Elevation & Depth
Flat print on a physical pad. Depth is used only for paper.

### Shadow Vocabulary
- **Pad** (`box-shadow: 0 18px 28px -12px #5c3a0099`): under the stacked page edges, which are drawn with a 3px repeating gradient.
- **Figure** (`box-shadow: 0 12px 20px -12px #5c3a0099`): white explanation cards on the board.
- **Torn sheet** (`box-shadow: 0 24px 40px -18px #0006`): the sheet while it falls away.
- **Staple** (`box-shadow: 0 1px 1px #0005`): the two metal pieces on the binding.

### Named Rules
**The Paper Only Rule.** Shadows belong to sheets and staples. Buttons and controls have none.

## Shapes
Corners are close to square: 3px on the binding and buttons, 4px on the staples, 0 on segmented controls. Borders are 2px on controls, 3px under the date, 8px on top of figure cards. The torn sheet is clipped to a random ragged top edge. Kolam lines are round-capped curves 0.075 of the dot spacing wide.

## Components
### Buttons
Printed and plain.
- **Primary:** Binding Red, white text, 58px high, 1.3125rem, spans the whole action row. Hover turns Deep Red. When there is nothing to do it becomes a dashed Deep Red outline with no fill.
- **Outline:** 2px Press Black border, 48px high, weight 700, three across. Hover inverts to black with white text; press moves down 2px; disabled is 45% opacity.
- **Try:** Deep Red fill, 48px high, inside the explanation; hover turns Press Black.
- **Focus:** 3px Press Black outline, 3px offset.

### Segmented controls and stepper
Native radios and buttons drawn as joined boxes: 2px Board Brown border, -2px overlap, at least 44px square. Selected is Board Brown with Turmeric text. Hover is Turmeric Pressed. The stepper is minus, value (800, 1.25rem), plus.

### Facts table
An almanac grid: 1px Table Rule borders, 5px by 10px cells, row heading at 45% width.

### Figure cards
White, 8px Binding Red top rule, a kolam above a grid of its spanning trees and a one-line caption.

### Kolam sheet
The signature component. Dots are black, crossings and gaps are tapped directly, empty spots are dashed grey circles, and a ring appears on hover (red while the page is changing that gap). Tearing off drops the old sheet with a rotation over 950ms and shows the next one beneath.

## Do's and Don'ts
### Do:
- **Do** keep the board #ffc20e and the sheet #fcfdfb; content that must be read closely goes on white.
- **Do** give every additional line both an ink from the sequence and a dash pattern.
- **Do** state results as one sentence beside the numeral.
- **Do** keep touch targets at 44px or more.
- **Do** honour reduced motion: no tear, no travelling pen, no transitions.

### Don't:
- **Don't** add a second display-size number or turn the facts into stat cards.
- **Don't** put a sidebar of controls beside the kolam; next-sheet controls stay on the board below the pad.
- **Don't** add shadows to buttons or controls.
- **Don't** use line inks for text or interface states.
