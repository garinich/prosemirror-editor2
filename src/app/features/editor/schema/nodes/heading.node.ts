import type { NodeSpec } from 'prosemirror-model';
import { schema } from 'prosemirror-schema-basic';
import { INDENT_STEP } from '../commands/indent.commands';

export const headingWithIndent: NodeSpec = {
  ...schema.spec.nodes.get('heading'),
  attrs: { level: { default: 1 }, indent: { default: 0 }, align: { default: null } },
  parseDOM: [1, 2, 3, 4, 5, 6].map((i) => ({
    tag: `h${i}`,
    getAttrs: (dom) => {
      const el = dom as HTMLElement;
      return {
        level: i,
        indent: Math.round((parseInt(el.style.paddingLeft) || 0) / INDENT_STEP),
        align: el.style.textAlign || null,
      };
    },
  })),
  toDOM: (node) => {
    const indent = node.attrs['indent'] as number;
    const level = node.attrs['level'] as number;
    const align = node.attrs['align'] as string | null;
    const style = [
      indent > 0 ? `padding-left: ${indent * INDENT_STEP}px` : '',
      align ? `text-align: ${align}` : '',
    ]
      .filter(Boolean)
      .join('; ');
    return style ? [`h${level}`, { style }, 0] : [`h${level}`, 0];
  },
};
