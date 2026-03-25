const KNOWN_PT_SIZES = [8, 10, 12, 14, 18, 24, 36] as const;

// Base assumptions (browser defaults): 16px = 12pt, so 1px = 0.75pt; 1em = 12pt
const PX_TO_PT = 0.75;
const EM_TO_PT = 12;

/**
 * Converts any CSS font-size value (pt, px, em, rem, %) to the closest
 * value in the known set: 8pt, 10pt, 12pt, 14pt, 18pt, 24pt, 36pt.
 * Returns '12pt' for unrecognised input.
 */
export function normalizeFontSize(cssValue: string): string {
  const match = /^([\d.]+)\s*(pt|px|em|rem|%)?$/i.exec(cssValue.trim());
  if (!match) return '12pt';

  const value = parseFloat(match[1]);
  const unit = (match[2] ?? 'pt').toLowerCase();

  let pt: number;
  switch (unit) {
    case 'pt':           pt = value; break;
    case 'px':           pt = value * PX_TO_PT; break;
    case 'em':
    case 'rem':          pt = value * EM_TO_PT; break;
    case '%':            pt = (value / 100) * EM_TO_PT; break;
    default:             pt = value; break;
  }

  const closest = KNOWN_PT_SIZES.reduce((prev, curr) =>
    Math.abs(curr - pt) < Math.abs(prev - pt) ? curr : prev,
  );

  return `${closest}pt`;
}
