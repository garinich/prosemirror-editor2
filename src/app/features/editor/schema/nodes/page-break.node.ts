import type { NodeSpec } from 'prosemirror-model';

export const pageBreak: NodeSpec = {
  group: 'block',
  atom: true,
  parseDOM: [
    {
      tag: 'p',
      priority: 60,
      getAttrs: (dom) =>
        (dom as HTMLElement).classList.contains('mce-pagebreak') ? {} : false,
    },
  ],
  toDOM: () => ['p', { class: 'mce-pagebreak', title: 'Page Break' }, '\u00a0'],
};
