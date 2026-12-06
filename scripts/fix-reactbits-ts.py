# Local fixes for vendored React Bits components (see docs/research/reactbits-install.md, section 5).
# Run after every `shadcn add` or `--overwrite`:  python3 scripts/fix-reactbits-ts.py src/components/reactbits
import os
import re
import sys

FIXES = {
    # Strict-TS fixes (verbatimModuleSyntax, noUnusedParameters).
    'AccordionGallery.tsx': [(r'useCallback, CSSProperties, KeyboardEvent, MouseEvent \}', 'useCallback, type CSSProperties, type KeyboardEvent, type MouseEvent }')],
    'DepthCarousel.tsx': [(r'\n(\s+)PointerEvent as ReactPointerEvent,', r'\n\1type PointerEvent as ReactPointerEvent,'),
                          (r'\n(\s+)KeyboardEvent as ReactKeyboardEvent', r'\n\1type KeyboardEvent as ReactKeyboardEvent')],
    'DriftWall.tsx': [(r"import \{ CSSProperties,", 'import { type CSSProperties,')],
    'SplitFlapText.tsx': [(r"import \{ CSSProperties, HTMLAttributes,", 'import { type CSSProperties, type HTMLAttributes,')],
    'StrokeText.tsx': [(r"import \{ CSSProperties,", 'import { type CSSProperties,')],
    'TextLoop.tsx': [(r"import \{ CSSProperties, SVGProps,", 'import { type CSSProperties, type SVGProps,')],
    'FoldText.tsx': [(r'const relax = \(time: number, deltaTime: number\)', 'const relax = (_time: number, deltaTime: number)')],
    'FolderFloat.tsx': [(r'w\.bodies = els\.map\(\(el, i\) =>', 'w.bodies = els.map((_el, i) =>')],
    'MagnetLines.tsx': [(r'scan\(\(seen, column, row, x, y, w\) =>', 'scan((seen, _column, _row, _x, _y, w) =>')],
    'MorphSlider.tsx': [(r'\{items\.map\(\(item, i\) => \(', '{items.map((_item, i) => (')],
    'ScrollVelocity.tsx': [(r'useAnimationFrame\(\(t, delta\) =>', 'useAnimationFrame((_t, delta) =>')],
    'TearTicket.tsx': [(r'\{geo\.bridges\.map\(\(b, i\) => \(', '{geo.bridges.map((_b, i) => (')],
    # Privacy: VariableProximity hotlinks Google Fonts (Roboto Flex). Use the site's self-hosted font instead.
    'VariableProximity.tsx': [(r"const FONT_IMPORT =\n\s+\"@import url\('https://fonts\.googleapis\.com[^\n]*\n", ''),
                              (r"\n\s*<style>\{FONT_IMPORT\}</style>", ''),
                              (r"fontFamily: '\"Roboto Flex\", sans-serif',", "fontFamily: 'inherit',")],
}

root = sys.argv[1]
for fn, subs in FIXES.items():
    path = os.path.join(root, fn)
    if not os.path.exists(path):
        continue
    with open(path) as f:
        src = f.read()
    for pat, rep in subs:
        src, n = re.subn(pat, rep, src, count=1)
        print(fn, 'patched' if n else 'pattern not found (already fixed or upstream changed)')
    with open(path, 'w') as f:
        f.write(src)
