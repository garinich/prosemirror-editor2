import type { MarkSpec } from 'prosemirror-model';
import { normalizeColor } from '../utils/color.utils';

export const textColor: MarkSpec = {
  attrs: { color: {} },
  parseDOM: [
    {
      style: 'color',
      getAttrs: (color) => (color ? { color: normalizeColor(color as string) } : false),
    },
  ],
  toDOM: (mark) => ['span', { style: `color: ${mark.attrs['color']}` }, 0],
};

export const bgColor: MarkSpec = {
  attrs: { color: {} },
  parseDOM: [
    {
      style: 'background-color',
      getAttrs: (color) => (color ? { color: normalizeColor(color as string) } : false),
    },
  ],
  toDOM: (mark) => ['span', { style: `background-color: ${mark.attrs['color']}` }, 0],
};
