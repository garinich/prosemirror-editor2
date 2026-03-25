import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  TemplateRef,
  ViewContainerRef,
  viewChild,
} from '@angular/core';
import { Overlay } from '@angular/cdk/overlay';
import { lift, setBlockType, wrapIn } from 'prosemirror-commands';
import { EditorState } from 'prosemirror-state';
import { DropdownController } from '../../dropdown-controller';
import { ToolbarStateService } from '../../toolbar-state.service';

export interface BlockTypeOption {
  readonly label: string;
  readonly node: string;
  readonly attrs?: Record<string, unknown>;
  readonly isWrapper?: boolean;
}

const BLOCK_TYPE_OPTIONS: readonly BlockTypeOption[] = [
  { label: 'Paragraph', node: 'paragraph' },
  { label: 'Heading 1', node: 'heading', attrs: { level: 1 } },
  { label: 'Heading 2', node: 'heading', attrs: { level: 2 } },
  { label: 'Heading 3', node: 'heading', attrs: { level: 3 } },
  { label: 'Heading 4', node: 'heading', attrs: { level: 4 } },
  { label: 'Heading 5', node: 'heading', attrs: { level: 5 } },
  { label: 'Heading 6', node: 'heading', attrs: { level: 6 } },
  { label: 'Preformatted', node: 'code_block' },
];

@Component({
  selector: 'app-block-type-select',
  imports: [],
  templateUrl: './block-type-select.component.html',
  styleUrl: './block-type-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlockTypeSelectComponent {
  private readonly toolbarState = inject(ToolbarStateService);
  private readonly dropdown = new DropdownController(
    inject(Overlay), inject(ViewContainerRef), inject(DestroyRef),
  );

  private readonly triggerRef = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly panelTpl = viewChild.required<TemplateRef<unknown>>('panel');

  protected readonly options = BLOCK_TYPE_OPTIONS;
  protected readonly disabled = computed(() => this.toolbarState.isDisabled());
  protected readonly activeOption = computed((): BlockTypeOption | null =>
    this.options.find((opt) => this.checkOptionActive(opt)) ?? null,
  );
  protected readonly activeLabel = computed(() => this.activeOption()?.label ?? 'Paragraph');

  protected openDropdown(): void {
    if (this.disabled()) return;
    const triggerEl = this.triggerRef().nativeElement;
    this.dropdown.open(triggerEl, this.panelTpl(), triggerEl.offsetWidth);
  }

  protected closeDropdown(): void {
    this.dropdown.close();
  }

  protected selectOption(option: BlockTypeOption): void {
    const v = this.toolbarState.view();
    if (!v) return;

    if (option.isWrapper) {
      const nodeType = v.state.schema.nodes[option.node];
      if (!nodeType) return;
      const isActive = this.checkOptionActive(option, v.state);
      isActive
        ? lift(v.state, v.dispatch)
        : wrapIn(nodeType)(v.state, v.dispatch);
    } else {
      const nodeType = v.state.schema.nodes[option.node];
      if (!nodeType) return;
      setBlockType(nodeType, option.attrs)(v.state, v.dispatch);
    }

    v.focus();
    this.closeDropdown();
  }

  protected getOptionPreviewClass(option: BlockTypeOption): string {
    const base = `select-option__preview--${option.node}`;
    return option.attrs?.['level'] !== undefined
      ? `${base}-${option.attrs['level']}`
      : base;
  }

  protected checkOptionActive(option: BlockTypeOption, state?: EditorState | null): boolean {
    const s = state ?? this.toolbarState.editorState();
    if (!s) return false;
    const nodeType = s.schema.nodes[option.node];
    if (!nodeType) return false;
    const { $from } = s.selection;
    const node = $from.parent;

    if (option.isWrapper) {
      for (let d = $from.depth; d >= 0; d--) {
        if ($from.node(d).type === nodeType) return true;
      }
      return false;
    }

    if (node.type !== nodeType) return false;
    if (!option.attrs) return true;
    return Object.entries(option.attrs).every(([k, v]) => node.attrs[k] === v);
  }
}
