import type { MarkSpec } from 'prosemirror-model';
import { normalizeFontSize } from '../utils/font-size-converter.utils';

export const fontSize: MarkSpec = {
  attrs: { size: {} },
  parseDOM: [
    {
      style: 'font-size',
      getAttrs: (size) => (size ? { size: normalizeFontSize(size as string) } : false),
    },
  ],
  toDOM: (mark) => ['span', { style: `font-size: ${mark.attrs['size']}` }, 0],
};
