import type { NodeSpec } from 'prosemirror-model';

export type OrderedListStyle = 'decimal' | 'lower-alpha' | 'lower-roman' | 'upper-alpha' | 'upper-roman';

export function createOrderedListNode(base: NodeSpec): NodeSpec {
  return {
    ...base,
    attrs: { order: { default: 1 }, listStyleType: { default: 'decimal' } },
    parseDOM: [
      {
        tag: 'ol',
        getAttrs: (dom) => {
          const el = dom as HTMLElement;
          return {
            order: el.hasAttribute('start') ? +(el.getAttribute('start') ?? 1) : 1,
            listStyleType: el.style.listStyleType || 'decimal',
          };
        },
      },
    ],
    toDOM: (node) => {
      const attrs: Record<string, string> = {
        style: `list-style-type: ${node.attrs['listStyleType'] as string}`,
      };
      if (node.attrs['order'] !== 1) attrs['start'] = String(node.attrs['order']);
      return ['ol', attrs, 0];
    },
  };
}
