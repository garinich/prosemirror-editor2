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
import { DropdownController } from '../../dropdown-controller';
import { lift } from 'prosemirror-commands';
import { wrapInList } from 'prosemirror-schema-list';
import type { OrderedListStyle } from '../../../schema/editor.schema';
import { ToolbarStateService } from '../../toolbar-state.service';

export interface OrderedListOption {
  readonly style: OrderedListStyle;
  readonly title: string;
}

const ORDERED_LIST_OPTIONS: readonly OrderedListOption[] = [
  { style: 'decimal',     title: 'Number'      },
  { style: 'lower-alpha', title: 'Lower Alpha' },
  { style: 'lower-roman', title: 'Lower Roman' },
  { style: 'upper-alpha', title: 'Upper Alpha' },
  { style: 'upper-roman', title: 'Upper Roman' },
];

@Component({
  selector: 'app-ordered-list-button',
  imports: [],
  templateUrl: './ordered-list-button.component.html',
  styleUrl: './ordered-list-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderedListButtonComponent {
  private readonly toolbarState = inject(ToolbarStateService);
  private readonly dropdown = new DropdownController(
    inject(Overlay), inject(ViewContainerRef), inject(DestroyRef),
  );

  private readonly triggerRef = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly panelTpl = viewChild.required<TemplateRef<unknown>>('panel');

  protected readonly options = ORDERED_LIST_OPTIONS;
  protected readonly disabled = computed(() => this.toolbarState.isDisabled());

  protected readonly activeStyle = computed((): OrderedListStyle | null => {
    const state = this.toolbarState.editorState();
    if (!state) return null;
    const { $from } = state.selection;
    const orderedListType = state.schema.nodes['ordered_list'];
    if (!orderedListType) return null;
    for (let d = $from.depth; d >= 0; d--) {
      if ($from.node(d).type === orderedListType) {
        return ($from.node(d).attrs['listStyleType'] as OrderedListStyle) ?? 'decimal';
      }
    }
    return null;
  });

  protected readonly isActive = computed(() => this.activeStyle() !== null);
  protected readonly triggerStyle = computed(() => this.activeStyle() ?? 'decimal');

  protected openDropdown(): void {
    if (this.disabled()) return;
    this.dropdown.open(this.triggerRef().nativeElement, this.panelTpl());
  }

  protected closeDropdown(): void {
    this.dropdown.close();
  }

  protected selectStyle(option: OrderedListOption): void {
    const v = this.toolbarState.view();
    if (!v) return;

    const current = this.activeStyle();

    if (current === option.style) {
      lift(v.state, v.dispatch);
    } else if (current !== null) {
      const { $from } = v.state.selection;
      const orderedListType = v.state.schema.nodes['ordered_list'];
      for (let d = $from.depth; d >= 0; d--) {
        if ($from.node(d).type === orderedListType) {
          const pos = $from.before(d);
          const node = $from.node(d);
          v.dispatch(
            v.state.tr.setNodeMarkup(pos, null, { ...node.attrs, listStyleType: option.style }),
          );
          break;
        }
      }
    } else {
      const orderedListType = v.state.schema.nodes['ordered_list'];
      if (orderedListType) {
        wrapInList(orderedListType, { listStyleType: option.style })(v.state, v.dispatch);
      }
    }

    v.focus();
    this.closeDropdown();
  }

  protected isOptionActive(option: OrderedListOption): boolean {
    return this.activeStyle() === option.style;
  }
}
