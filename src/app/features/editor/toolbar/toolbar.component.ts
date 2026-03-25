import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { lift, setBlockType, wrapIn } from 'prosemirror-commands';
import { redo, undo } from 'prosemirror-history';
import type { EditorMenuConfig } from '../models/editor-menu.types';
import { ToolbarStateService } from './toolbar-state.service';
import { ColorButtonComponent } from './buttons/color-button/color-button.component';
import { BlockTypeSelectComponent } from './buttons/block-type-select/block-type-select.component';
import { FontSizeSelectComponent } from './buttons/font-size-select/font-size-select.component';
import { LinkButtonComponent } from './buttons/link-button/link-button.component';
import { ImageButtonComponent } from './buttons/image-button/image-button.component';
import { PlaceholdersButtonComponent } from './buttons/placeholders-button/placeholders-button.component';
import { FullscreenButtonComponent } from './buttons/fullscreen-button/fullscreen-button.component';
import { SourceCodeButtonComponent } from './buttons/source-code-button/source-code-button.component';
import { BulletListButtonComponent } from './buttons/bullet-list-button/bullet-list-button.component';
import { OrderedListButtonComponent } from './buttons/ordered-list-button/ordered-list-button.component';
import { alignCommand } from '../schema/commands/align.commands';
import { indentCommand } from '../schema/commands/indent.commands';

@Component({
  selector: 'app-toolbar',
  imports: [
    ColorButtonComponent,
    BlockTypeSelectComponent,
    FontSizeSelectComponent,
    LinkButtonComponent,
    ImageButtonComponent,
    PlaceholdersButtonComponent,
    FullscreenButtonComponent,
    SourceCodeButtonComponent,
    BulletListButtonComponent,
    OrderedListButtonComponent,
  ],
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToolbarComponent {
  public readonly config = input.required<EditorMenuConfig>();

  private readonly state = inject(ToolbarStateService);

  protected readonly disabled = computed(() => this.state.isDisabled());

  // ── Mark active states ──────────────────────────────────────────────────────
  protected readonly isBoldActive = computed(() => this.state.checkMarkActive('strong'));
  protected readonly isItalicActive = computed(() => this.state.checkMarkActive('em'));
  protected readonly isUnderlineActive = computed(() => this.state.checkMarkActive('underline'));
  protected readonly isStrikeActive = computed(() => this.state.checkMarkActive('strikethrough'));
  protected readonly isSuperActive = computed(() => this.state.checkMarkActive('superscript'));
  protected readonly isSubActive = computed(() => this.state.checkMarkActive('subscript'));
  protected readonly isCodeActive = computed(() => this.state.checkMarkActive('code'));
  protected readonly isBlockquoteActive = computed(() => this.state.checkAncestorActive('blockquote'));
  protected readonly isAddressActive = computed(() => this.state.checkBlockActive('address_block'));

  protected readonly isAlignLeftActive = computed(() =>
    this.state.checkBlockActive('paragraph', { align: null }) ||
    this.state.checkBlockActive('paragraph', { align: 'left' }),
  );
  protected readonly isAlignCenterActive = computed(() =>
    this.state.checkBlockActive('paragraph', { align: 'center' }),
  );
  protected readonly isAlignRightActive = computed(() =>
    this.state.checkBlockActive('paragraph', { align: 'right' }),
  );
  protected readonly isAlignJustifyActive = computed(() =>
    this.state.checkBlockActive('paragraph', { align: 'justify' }),
  );

  protected readonly canUndo = computed(() => {
    const s = this.state.editorState();
    return s ? undo(s) : false;
  });
  protected readonly canRedo = computed(() => {
    const s = this.state.editorState();
    return s ? redo(s) : false;
  });

  protected readonly isClearDisabled = computed(() => {
    if (this.disabled()) return true;
    const s = this.state.editorState();
    return !s || s.selection.empty;
  });

  // ── Actions ─────────────────────────────────────────────────────────────────

  protected execBold(): void { this.state.execToggleMark('strong'); }
  protected execItalic(): void { this.state.execToggleMark('em'); }
  protected execUnderline(): void { this.state.execToggleMark('underline'); }
  protected execStrike(): void { this.state.execToggleMark('strikethrough'); }
  protected execSuper(): void { this.state.execToggleMark('superscript'); }
  protected execSub(): void { this.state.execToggleMark('subscript'); }
  protected execInlineCode(): void { this.state.execToggleMark('code'); }

  protected execBlockquote(): void {
    const v = this.state.view();
    if (!v) return;
    const blockquoteType = v.state.schema.nodes['blockquote'];
    if (!blockquoteType) return;
    this.isBlockquoteActive()
      ? lift(v.state, v.dispatch)
      : wrapIn(blockquoteType)(v.state, v.dispatch);
    v.focus();
  }

  protected execClearFormatting(): void {
    const v = this.state.view();
    if (!v) return;
    const { from, to, empty } = v.state.selection;
    if (empty) return;
    let tr = v.state.tr;
    Object.values(v.state.schema.marks).forEach((markType) => {
      tr = tr.removeMark(from, to, markType);
    });
    v.dispatch(tr);
    v.focus();
  }

  protected execUndo(): void {
    const v = this.state.view();
    if (!v) return;
    undo(v.state, v.dispatch);
    v.focus();
  }

  protected execRedo(): void {
    const v = this.state.view();
    if (!v) return;
    redo(v.state, v.dispatch);
    v.focus();
  }

  protected execAlign(align: 'left' | 'center' | 'right' | 'justify'): void {
    const v = this.state.view();
    if (!v) return;
    alignCommand(align)(v.state, v.dispatch);
    v.focus();
  }

  protected execIndent(increase: boolean): void {
    const v = this.state.view();
    if (!v) return;
    indentCommand(increase)(v.state, v.dispatch);
    v.focus();
  }

  protected execPageBreak(): void {
    const v = this.state.view();
    if (!v) return;
    const nodeType = v.state.schema.nodes['page_break'];
    if (!nodeType) return;
    v.dispatch(v.state.tr.replaceSelectionWith(nodeType.create()));
    v.focus();
  }

  protected execAddressBlock(): void {
    const v = this.state.view();
    if (!v) return;
    const addressType = v.state.schema.nodes['address_block'];
    const paragraphType = v.state.schema.nodes['paragraph'];
    if (!addressType || !paragraphType) return;
    this.isAddressActive()
      ? setBlockType(paragraphType)(v.state, v.dispatch)
      : setBlockType(addressType)(v.state, v.dispatch);
    v.focus();
  }

  protected execHorizontalRule(): void {
    const v = this.state.view();
    if (!v) return;
    const nodeType = v.state.schema.nodes['horizontal_rule'];
    if (!nodeType) return;
    v.dispatch(v.state.tr.replaceSelectionWith(nodeType.create()));
    v.focus();
  }
}
