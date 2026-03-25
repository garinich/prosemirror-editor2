import type { NodeSpec } from 'prosemirror-model';

export type BulletListStyle = 'disc' | 'circle' | 'square';

export function createBulletListNode(base: NodeSpec): NodeSpec {
  return {
    ...base,
    attrs: { listStyleType: { default: 'disc' } },
    parseDOM: [
      {
        tag: 'ul',
        getAttrs: (dom) => ({
          listStyleType: (dom as HTMLElement).style.listStyleType || 'disc',
        }),
      },
    ],
    toDOM: (node) => [
      'ul',
      { style: `list-style-type: ${node.attrs['listStyleType'] as string}` },
      0,
    ],
  };
}
