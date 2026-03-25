import { Plugin, PluginKey, TextSelection } from 'prosemirror-state';
import type { EditorView, NodeView } from 'prosemirror-view';
import type { Node } from 'prosemirror-model';
import type { PlaceholderSuggestionService } from './placeholder-suggestion.service';

export class PlaceholderNodeView implements NodeView {
  readonly dom: HTMLElement;

  constructor(node: Node) {
    this.dom = document.createElement('span');
    this.dom.className = 'editor-placeholder-chip';
    this.dom.setAttribute('contenteditable', 'false');
    this.dom.setAttribute('data-variable', 'true');
    this.dom.textContent = `[${(node.attrs as { text: string }).text}]`;
  }

  update(node: Node): boolean {
    if (node.type.name !== 'placeholder') return false;
    this.dom.textContent = `[${(node.attrs as { text: string }).text}]`;
    return true;
  }

  ignoreMutation(): boolean {
    return true;
  }
}

interface SuggestionState {
  readonly active: boolean;
  readonly from: number;
  readonly text: string;
  readonly dismissed: boolean;
}

export const PLACEHOLDER_SUGGESTION_KEY = new PluginKey<SuggestionState>('placeholderSuggestion');

function insertPlaceholderNode(view: EditorView, from: number, label: string): void {
  const nodeType = view.state.schema.nodes['placeholder'];
  if (!nodeType) return;
  const node = nodeType.create({ text: label });
  const { to } = view.state.selection;
  view.dispatch(view.state.tr.replaceWith(from, to, node));
  view.focus();
}

export function createPlaceholderPlugin(
  getItems: () => readonly string[],
  suggestionService: PlaceholderSuggestionService,
): Plugin<SuggestionState> {
  return new Plugin<SuggestionState>({
    key: PLACEHOLDER_SUGGESTION_KEY,

    state: {
      init(): SuggestionState {
        return { active: false, from: 0, text: '', dismissed: false };
      },

      apply(tr, prev): SuggestionState {
        const meta = tr.getMeta(PLACEHOLDER_SUGGESTION_KEY) as { dismiss?: boolean } | undefined;

        const sel = tr.selection;
        if (!(sel instanceof TextSelection) || !(sel as TextSelection).$cursor) {
          return { active: false, from: 0, text: '', dismissed: false };
        }

        const $cursor = (sel as TextSelection).$cursor!;
        const textBefore = $cursor.parent.textContent.slice(0, $cursor.parentOffset);
        const match = /\[([^\[\]]*)$/.exec(textBefore);

        if (!match) {
          return { active: false, from: 0, text: '', dismissed: false };
        }

        const text = match[1];
        const from = $cursor.pos - text.length - 1;

        if (meta?.dismiss) {
          return { active: false, from, text, dismissed: true };
        }

        if (prev.dismissed && prev.from === from) {
          return { active: false, from, text, dismissed: true };
        }

        return { active: true, from, text, dismissed: false };
      },
    },

    props: {
      handleKeyDown(view, event): boolean {
        const ps = PLACEHOLDER_SUGGESTION_KEY.getState(view.state);
        if (!ps?.active || suggestionService.filteredItems().length === 0) return false;

        if (event.key === 'Escape') {
          view.dispatch(
            view.state.tr.setMeta(PLACEHOLDER_SUGGESTION_KEY, { dismiss: true }),
          );
          suggestionService.close();
          return true;
        }

        if (event.key === 'ArrowDown') {
          suggestionService.selectNext();
          return true;
        }

        if (event.key === 'ArrowUp') {
          suggestionService.selectPrev();
          return true;
        }

        if (event.key === 'Enter') {
          suggestionService.confirm();
          return true;
        }

        return false;
      },
    },

    view(editorView) {
      suggestionService.registerConfirm((from, label) => {
        insertPlaceholderNode(editorView, from, label);
      });

      return {
        update(view) {
          const ps = PLACEHOLDER_SUGGESTION_KEY.getState(view.state);

          if (!ps?.active) {
            suggestionService.close();
            return;
          }

          const query = ps.text.toLowerCase();
          const filtered = getItems().filter(i =>
            i.toLowerCase().includes(query),
          );

          if (filtered.length === 0) {
            suggestionService.close();
            return;
          }

          const coords = view.coordsAtPos(ps.from);
          suggestionService.open(ps.from, filtered, {
            x: coords.left,
            top: coords.top,
            bottom: coords.bottom,
          });
        },

        destroy() {
          suggestionService.close();
        },
      };
    },
  });
}
