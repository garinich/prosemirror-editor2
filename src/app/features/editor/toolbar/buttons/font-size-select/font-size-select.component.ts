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
import { toggleMark } from 'prosemirror-commands';
import { DropdownController } from '../../dropdown-controller';
import { ToolbarStateService } from '../../toolbar-state.service';

export interface FontSizeOption {
  readonly label: string;
  readonly size: string;
}

const FONT_SIZE_OPTIONS: readonly FontSizeOption[] = [
  { label: '8pt', size: '8pt' },
  { label: '10pt', size: '10pt' },
  { label: '12pt', size: '12pt' },
  { label: '14pt', size: '14pt' },
  { label: '18pt', size: '18pt' },
  { label: '24pt', size: '24pt' },
  { label: '36pt', size: '36pt' },
];

@Component({
  selector: 'app-font-size-select',
  imports: [],
  templateUrl: './font-size-select.component.html',
  styleUrl: './font-size-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FontSizeSelectComponent {
  private readonly toolbarState = inject(ToolbarStateService);
  private readonly dropdown = new DropdownController(
    inject(Overlay), inject(ViewContainerRef), inject(DestroyRef),
  );

  private readonly triggerRef = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly panelTpl = viewChild.required<TemplateRef<unknown>>('panel');

  protected readonly options = FONT_SIZE_OPTIONS;
  protected readonly disabled = computed(() => this.toolbarState.isDisabled());

  protected readonly activeSize = computed((): string | null => {
    const state = this.toolbarState.editorState();
    if (!state) return null;
    const markType = state.schema.marks['fontSize'];
    if (!markType) return null;
    const { from, $from, to, empty } = state.selection;
    if (empty) {
      const marks = state.storedMarks ?? $from.marks();
      return (marks.find((m) => m.type === markType)?.attrs['size'] as string) ?? null;
    }
    let size: string | null = null;
    state.doc.nodesBetween(from, to, (node) => {
      const mark = node.marks.find((m) => m.type === markType);
      if (mark) size = mark.attrs['size'] as string;
    });
    return size;
  });

  protected readonly activeLabel = computed(() => this.activeSize() ?? '12pt');

  protected openDropdown(): void {
    if (this.disabled()) return;
    const triggerEl = this.triggerRef().nativeElement;
    this.dropdown.open(triggerEl, this.panelTpl(), triggerEl.offsetWidth);
  }

  protected closeDropdown(): void {
    this.dropdown.close();
  }

  protected selectOption(option: FontSizeOption): void {
    const v = this.toolbarState.view();
    if (!v) return;
    const markType = v.state.schema.marks['fontSize'];
    if (!markType) return;
    toggleMark(markType, { size: option.size })(v.state, v.dispatch);
    v.focus();
    this.closeDropdown();
  }

  protected isOptionActive(option: FontSizeOption): boolean {
    return (this.activeSize() ?? '12pt') === option.size;
  }
}
