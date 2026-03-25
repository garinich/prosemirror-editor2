import { Command } from 'prosemirror-state';

export type TextAlign = 'left' | 'center' | 'right' | 'justify';

export function alignCommand(align: TextAlign): Command {
  return (state, dispatch) => {
    const { from, to } = state.selection;
    let applicable = false;
    const tr = state.tr;

    state.doc.nodesBetween(from, to, (node, pos) => {
      const name = node.type.name;
      if (name !== 'paragraph' && name !== 'heading') return;
      applicable = true;
      const current = node.attrs['align'] as string | null;
      const next = current === align ? null : align;
      tr.setNodeMarkup(pos, undefined, { ...node.attrs, align: next });
    });

    if (applicable && dispatch) dispatch(tr);
    return applicable;
  };
}
