# புள்ளி Pulli

Draw a sikku kolam in the browser, see how many separate lines it is made of, and watch the fewest possible changes turn it into one.

**[Open it](https://tringytrongy.github.io/pulli/)** · no install, no account, nothing leaves your browser

![A kolam of three lines becoming one](media/pulli.gif)

A *pulli* is one of the dots a kolam is built on. In a *sikku* kolam the line weaves around the dots and closes on itself. The satisfying ones are a single unbroken line. This page tells you which ones are, and why.

## What decides it

Join two dots whenever the line crosses between them. That gives a graph, and the kolam is its medial graph. Then:

| Claim | How it is checked here |
|---|---|
| The kolam is one line **exactly when its graph has an odd number of spanning trees** | 3,000 random kolams: lines walked one by one, against an exact spanning tree count |
| The number of lines is the nullity of the graph Laplacian mod 2 | 3,000 random kolams |
| A full *m* × *n* rectangle has gcd(*m*, *n*) lines | every size up to 9 × 9 |
| On connected dots, *L* lines always need exactly *L* − 1 changes to become one | 800 random connected kolams, plus brute force on 3 × 3 |
| No single-line kolam with turning symmetry exists on an even square grid | all 4,096 half-turn patterns on 4 × 4, plus the proof below |

The first three are known results in graph theory and the study of mirror curves. I worked out the last one while testing the generator, which kept failing on even grids. I do not claim nobody wrote it down before.

**Why *L* − 1.** Where two different lines meet at a gap, flipping the gap splices them, so the count drops by one. If there is more than one line and the dots are connected, such a gap always exists. In the other direction, one flip adds or subtracts a rank-one matrix, so it can never change the count by more than one.

**Why even grids fail.** Suppose a kolam on an even square grid looks the same after a half turn. The half turn sends each spanning tree to another. If a tree were sent to itself, its centre, which is a dot or a join, would have to stay put. The only fixed point is the middle of the grid, and on an even grid there is no dot or join there. So the trees pair off, the total is even, and there is more than one line.

## Using it

- Tap a crossing to open it, tap a gap to cross it. Tap a dot to remove it, or an empty spot to add one.
- **Make it one line** finds a shortest set of changes. There are usually many, so it looks at 40 and keeps the one that disturbs the symmetry least.
- **Tear off** gives you a new sheet. The first sheet of the day is the same for everyone.
- Export SVG, PNG, or DXF in millimetres with one closed polyline per line, 20 mm between dots.
- The address bar holds the whole kolam, so a copied link is the drawing.
- Keyboard: arrow keys move, Enter changes a gap, Space adds or removes a dot.

The date strip shows the Tamil solar date, computed from the sun's sidereal longitude with the before-sunset rule and tested against published almanac dates. Sunset is taken as 18:15 IST all year, so a month that begins within minutes of sunset could be a day off.

## Limits

- Square dot lattices only. No triangular (*idukku*) layouts.
- Two states per gap: crossed or open. Traditional kolams also use a third, where two dots share one enclosure.
- Up to 9 dots across.

## Run it

```sh
node serve.js        # http://localhost:4173
npm test             # Node 20 or later, no dependencies
```

Plain HTML, CSS and ES modules. `src/kolam.js` is the maths, `src/shape.js` the curves and file formats, `src/tamil.js` the calendar.

## References

- S. Gopalan and B. K. VanLeeuwen, [A Topological Approach to Creating any Pulli Kolam](https://arxiv.org/abs/1503.02130)
- V. Gopalan, [Symmetry Classification and Enumeration of Square-Tile Sikku Kolams](https://arxiv.org/abs/2304.14134)
- C. Godsil and G. Royle, *Algebraic Graph Theory*, on medial graphs and the bicycle space

Type is [Anek Tamil](https://github.com/EkType/Anek) by Ek Type, under the OFL. Code is MIT. Built with Claude Code.
