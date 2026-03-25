import { Injectable, signal } from '@angular/core';
import { toggleMark } from 'prosemirror-commands';
import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';

/**
 * Scoped service (provided in EditorComponent) that holds the shared
 * ProseMirror view/state and exposes editor helper methods to all
 * toolbar button components.
 */
@Injectable()
export class ToolbarStateService {
  private readonly _view = signal<EditorView | null>(null);
  private readonly _editorState = signal<EditorState | null>(null);
  private readonly _isDisabled = signal(false);
  private readonly _placeholders = signal<readonly string[]>([]);

  readonly view = this._view.asReadonly();
  readonly editorState = this._editorState.asReadonly();
  readonly isDisabled = this._isDisabled.asReadonly();
  readonly placeholders = this._placeholders.asReadonly();

  public connect(view: EditorView): void {
    this._view.set(view);
    this._editorState.set(view.state);
  }

  public updateState(state: EditorState): void {
    this._editorState.set(state);
  }

  public setDisabled(disabled: boolean): void {
    this._isDisabled.set(disabled);
  }

  public setPlaceholders(items: readonly string[]): void {
    this._placeholders.set([...items].sort((a, b) => a.localeCompare(b)));
  }

  // ── Editor helpers ──────────────────────────────────────────────────────────

  public checkMarkActive(markName: string): boolean {
    const state = this._editorState();
    if (!state) return false;
    const markType = state.schema.marks[markName];
    if (!markType) return false;
    const { from, $from, to, empty } = state.selection;
    return empty
      ? !!markType.isInSet(state.storedMarks ?? $from.marks())
      : state.doc.rangeHasMark(from, to, markType);
  }

  public checkAncestorActive(nodeName: string): boolean {
    const state = this._editorState();
    if (!state) return false;
    const nodeType = state.schema.nodes[nodeName];
    if (!nodeType) return false;
    const { $from } = state.selection;
    for (let d = $from.depth; d >= 0; d--) {
      if ($from.node(d).type === nodeType) return true;
    }
    return false;
  }

  public checkBlockActive(nodeName: string, attrs?: Record<string, unknown>): boolean {
    const state = this._editorState();
    if (!state) return false;
    const nodeType = state.schema.nodes[nodeName];
    if (!nodeType) return false;
    const { $from, to } = state.selection;
    if (to > $from.end()) return false;
    const node = $from.parent;
    if (node.type !== nodeType) return false;
    if (!attrs) return true;
    return Object.entries(attrs).every(([k, v]) => node.attrs[k] === v);
  }

  public getMarkColor(markName: string): string | null {
    const state = this._editorState();
    if (!state) return null;
    const markType = state.schema.marks[markName];
    if (!markType) return null;
    const { from, $from, to, empty } = state.selection;
    if (empty) {
      const stored = state.storedMarks ?? $from.marks();
      return (stored.find((m) => m.type === markType)?.attrs['color'] as string) ?? null;
    }
    let color: string | null = null;
    state.doc.nodesBetween(from, to, (node) => {
      const mark = node.marks.find((m) => m.type === markType);
      if (mark) color = mark.attrs['color'] as string;
    });
    return color;
  }

  public execToggleMark(markName: string): void {
    const v = this._view();
    if (!v) return;
    const markType = v.state.schema.marks[markName];
    if (!markType) return;
    toggleMark(markType)(v.state, v.dispatch);
    v.focus();
  }
}
