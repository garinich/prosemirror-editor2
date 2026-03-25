import { Command, EditorState } from 'prosemirror-state';
import { NodeType } from 'prosemirror-model';
import { liftListItem, sinkListItem } from 'prosemirror-schema-list';

export const INDENT_STEP = 40;
export const MAX_INDENT = 8;

export function indentCommand(increase: boolean): Command {
  return (state, dispatch) => {
    const listItem: NodeType | undefined = state.schema.nodes['list_item'];

    if (listItem && isInListItem(state, listItem)) {
      return increase
        ? sinkListItem(listItem)(state, dispatch)
        : liftListItem(listItem)(state, dispatch);
    }

    const { from, to } = state.selection;
    let changed = false;
    const tr = state.tr;

    state.doc.nodesBetween(from, to, (node, pos) => {
      const name = node.type.name;
      if (name !== 'paragraph' && name !== 'heading') return;
      const current = (node.attrs['indent'] as number) ?? 0;
      const next = increase
        ? Math.min(current + 1, MAX_INDENT)
        : Math.max(current - 1, 0);
      if (next !== current) {
        tr.setNodeMarkup(pos, undefined, { ...node.attrs, indent: next });
        changed = true;
      }
    });

    if (changed && dispatch) dispatch(tr);
    return changed;
  };
}

function isInListItem(state: EditorState, listItemType: NodeType): boolean {
  const { $from } = state.selection;
  for (let d = $from.depth; d >= 0; d--) {
    if ($from.node(d).type === listItemType) return true;
  }
  return false;
}
