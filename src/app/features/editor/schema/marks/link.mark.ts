import type { MarkSpec } from 'prosemirror-model';

export const linkWithTarget: MarkSpec = {
  attrs: { href: {}, title: { default: null }, target: { default: '_blank' } },
  inclusive: false,
  parseDOM: [
    {
      tag: 'a[href]',
      getAttrs: (dom) => ({
        href: (dom as HTMLElement).getAttribute('href'),
        title: (dom as HTMLElement).getAttribute('title'),
        target: (dom as HTMLElement).getAttribute('target') ?? '_blank',
      }),
    },
  ],
  toDOM: (mark) => [
    'a',
    { href: mark.attrs['href'], title: mark.attrs['title'], target: mark.attrs['target'] },
    0,
  ],
};
