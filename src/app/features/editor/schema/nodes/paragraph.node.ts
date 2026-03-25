import type { NodeSpec } from 'prosemirror-model';
import { schema } from 'prosemirror-schema-basic';
import { INDENT_STEP } from '../commands/indent.commands';

export const paragraphWithIndent: NodeSpec = {
  ...schema.spec.nodes.get('paragraph'),
  attrs: {
    indent: { default: 0 },
    align: { default: null },
    margin: { default: null },
    marginTop: { default: null },
    marginBottom: { default: null },
    marginLeft: { default: null },
    marginRight: { default: null },
  },
  parseDOM: [
    {
      tag: 'p',
      getAttrs: (dom) => {
        const el = dom as HTMLElement;
        return {
          indent: Math.round((parseInt(el.style.paddingLeft) || 0) / INDENT_STEP),
          align: el.style.textAlign || null,
          margin: el.style.margin || null,
          marginTop: el.style.marginTop || null,
          marginBottom: el.style.marginBottom || null,
          marginLeft: el.style.marginLeft || null,
          marginRight: el.style.marginRight || null,
        };
      },
    },
  ],
  toDOM: (node) => {
    const indent = node.attrs['indent'] as number;
    const align = node.attrs['align'] as string | null;
    const margin = node.attrs['margin'] as string | null;
    const marginTop = node.attrs['marginTop'] as string | null;
    const marginBottom = node.attrs['marginBottom'] as string | null;
    const marginLeft = node.attrs['marginLeft'] as string | null;
    const marginRight = node.attrs['marginRight'] as string | null;
    const style = [
      indent > 0 ? `padding-left: ${indent * INDENT_STEP}px` : '',
      align ? `text-align: ${align}` : '',
      margin ? `margin: ${margin}` : '',
      marginTop ? `margin-top: ${marginTop}` : '',
      marginBottom ? `margin-bottom: ${marginBottom}` : '',
      marginLeft ? `margin-left: ${marginLeft}` : '',
      marginRight ? `margin-right: ${marginRight}` : '',
    ]
      .filter(Boolean)
      .join('; ');
    return style ? ['p', { style }, 0] : ['p', 0];
  },
};
