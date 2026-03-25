import type { NodeSpec } from 'prosemirror-model';
import { schema } from 'prosemirror-schema-basic';

export const imageWithStyle: NodeSpec = {
  ...schema.spec.nodes.get('image'),
  attrs: {
    src: {},
    alt: { default: null },
    title: { default: null },
    width: { default: null },
    height: { default: null },
    borderWidth: { default: null },
    borderStyle: { default: null },
    margin: { default: null },
    float: { default: null },
  },
  parseDOM: [
    {
      tag: 'img[src]',
      getAttrs: (dom) => {
        const el = dom as HTMLElement;
        const style = el.style;
        const bw = style.borderWidth ? parseInt(style.borderWidth) : null;
        const m = style.margin ? parseInt(style.margin) : null;
        return {
          src: el.getAttribute('src'),
          alt: el.getAttribute('alt'),
          title: el.getAttribute('title'),
          width: el.getAttribute('width') ? parseInt(el.getAttribute('width')!) : null,
          height: el.getAttribute('height') ? parseInt(el.getAttribute('height')!) : null,
          borderWidth: bw !== null && !isNaN(bw) ? bw : null,
          borderStyle: style.borderStyle || null,
          margin: m !== null && !isNaN(m) ? m : null,
          float: style.float || null,
        };
      },
    },
  ],
  toDOM: (node) => {
    const {
      src,
      alt,
      title,
      width,
      height,
      borderWidth,
      borderStyle,
      margin,
      float: floatVal,
    } = node.attrs as {
      src: string;
      alt: string | null;
      title: string | null;
      width: number | null;
      height: number | null;
      borderWidth: number | null;
      borderStyle: string | null;
      margin: number | null;
      float: string | null;
    };
    const styleArr: string[] = [];
    if (borderWidth !== null) styleArr.push(`border-width: ${borderWidth}px`);
    if (borderStyle) styleArr.push(`border-style: ${borderStyle}`);
    if (margin !== null) styleArr.push(`margin: ${margin}px`);
    if (floatVal) styleArr.push(`float: ${floatVal}`);
    const attrs: Record<string, string> = { src: src ?? '' };
    if (alt) attrs['alt'] = alt;
    if (title) attrs['title'] = title;
    if (width !== null) attrs['width'] = String(width);
    if (height !== null) attrs['height'] = String(height);
    if (styleArr.length) attrs['style'] = styleArr.join('; ');
    return ['img', attrs];
  },
};
