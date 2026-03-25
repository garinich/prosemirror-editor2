import type { NodeSpec } from 'prosemirror-model';

export const placeholderNode: NodeSpec = {
  inline: true,
  atom: true,
  group: 'inline',
  attrs: { text: {} },
  parseDOM: [
    {
      tag: 'span[data-variable="true"]',
      getAttrs: (dom) => {
        const text = (dom as HTMLElement).textContent ?? '';
        return { text: text.replace(/^\[|\]$/g, '') };
      },
    },
  ],
  toDOM: (node) => [
    'span',
    { contenteditable: 'true', 'data-variable': 'true' },
    `[${node.attrs['text'] as string}]`,
  ],
};
