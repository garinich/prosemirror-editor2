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
import type { BulletListStyle } from '../../../schema/editor.schema';
import { ToolbarStateService } from '../../toolbar-state.service';

export interface BulletListOption {
  readonly style: BulletListStyle;
  readonly title: string;
}

const BULLET_LIST_OPTIONS: readonly BulletListOption[] = [
  { style: 'disc',   title: 'Disc'   },
  { style: 'circle', title: 'Circle' },
  { style: 'square', title: 'Square' },
];

@Component({
  selector: 'app-bullet-list-button',
  imports: [],
  templateUrl: './bullet-list-button.component.html',
  styleUrl: './bullet-list-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BulletListButtonComponent {
  private readonly toolbarState = inject(ToolbarStateService);
  private readonly dropdown = new DropdownController(
    inject(Overlay), inject(ViewContainerRef), inject(DestroyRef),
  );

  private readonly triggerRef = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly panelTpl = viewChild.required<TemplateRef<unknown>>('panel');

  protected readonly options = BULLET_LIST_OPTIONS;
  protected readonly disabled = computed(() => this.toolbarState.isDisabled());

  protected readonly activeStyle = computed((): BulletListStyle | null => {
    const state = this.toolbarState.editorState();
    if (!state) return null;
    const { $from } = state.selection;
    const bulletListType = state.schema.nodes['bullet_list'];
    if (!bulletListType) return null;
    for (let d = $from.depth; d >= 0; d--) {
      if ($from.node(d).type === bulletListType) {
        return ($from.node(d).attrs['listStyleType'] as BulletListStyle) ?? 'disc';
      }
    }
    return null;
  });

  protected readonly isActive = computed(() => this.activeStyle() !== null);
  protected readonly triggerStyle = computed(() => this.activeStyle() ?? 'disc');

  protected openDropdown(): void {
    if (this.disabled()) return;
    this.dropdown.open(this.triggerRef().nativeElement, this.panelTpl());
  }

  protected closeDropdown(): void {
    this.dropdown.close();
  }

  protected selectStyle(option: BulletListOption): void {
    const v = this.toolbarState.view();
    if (!v) return;

    const current = this.activeStyle();

    if (current === option.style) {
      // Toggle off
      lift(v.state, v.dispatch);
    } else if (current !== null) {
      // Already in a bullet list — change its style
      const { $from } = v.state.selection;
      const bulletListType = v.state.schema.nodes['bullet_list'];
      for (let d = $from.depth; d >= 0; d--) {
        if ($from.node(d).type === bulletListType) {
          const pos = $from.before(d);
          const node = $from.node(d);
          v.dispatch(
            v.state.tr.setNodeMarkup(pos, null, { ...node.attrs, listStyleType: option.style }),
          );
          break;
        }
      }
    } else {
      // Wrap in new bullet list
      const bulletListType = v.state.schema.nodes['bullet_list'];
      if (bulletListType) {
        wrapInList(bulletListType, { listStyleType: option.style })(v.state, v.dispatch);
      }
    }

    v.focus();
    this.closeDropdown();
  }

  protected isOptionActive(option: BulletListOption): boolean {
    return this.activeStyle() === option.style;
  }
}
