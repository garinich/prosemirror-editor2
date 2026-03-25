import type { NodeSpec } from 'prosemirror-model';

export const addressBlock: NodeSpec = {
  content: 'inline*',
  group: 'block',
  parseDOM: [
    {
      tag: 'p',
      priority: 60,
      getAttrs: (dom) =>
        (dom as HTMLElement).classList.contains('mce-address') ? {} : false,
    },
  ],
  toDOM: () => ['p', { class: 'mce-address', title: 'Address' }, 0],
};
