import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  TemplateRef,
  ViewContainerRef,
  viewChild,
} from '@angular/core';
import { Overlay } from '@angular/cdk/overlay';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MarkType } from 'prosemirror-model';
import { EDITOR_COLORS } from '../../constants/colors.constant';
import { DropdownController } from '../../dropdown-controller';
import { ToolbarStateService } from '../../toolbar-state.service';

@Component({
  selector: 'app-color-button',
  imports: [MatTooltipModule],
  templateUrl: './color-button.component.html',
  styleUrl: './color-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColorButtonComponent {
  public readonly markName = input<string>('textColor');

  private readonly toolbarState = inject(ToolbarStateService);
  private readonly dropdown = new DropdownController(
    inject(Overlay), inject(ViewContainerRef), inject(DestroyRef),
  );

  private readonly triggerRef = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly panelTpl = viewChild.required<TemplateRef<unknown>>('panel');
  private readonly colorInputRef = viewChild.required<ElementRef<HTMLInputElement>>('colorInput');

  protected readonly colors = EDITOR_COLORS;
  protected readonly customColor = signal<string>('#000000');
  protected readonly activeColor = computed<string | null>(() => this.toolbarState.getMarkColor(this.markName()));
  protected readonly disabled = computed(() => this.toolbarState.isDisabled());

  protected openDropdown(): void {
    if (this.disabled()) return;
    this.dropdown.open(this.triggerRef().nativeElement, this.panelTpl());
  }

  protected closeDropdown(): void {
    this.dropdown.close();
  }

  protected applyColor(color: string): void {
    this.setColor(color);
    this.closeDropdown();
  }

  protected removeColor(): void {
    const v = this.toolbarState.view();
    if (!v) return;
    const markType: MarkType | undefined = v.state.schema.marks[this.markName()];
    if (!markType) return;
    const { from, to, empty } = v.state.selection;
    if (!empty) {
      const tr = v.state.tr.removeMark(from, to, markType);
      v.dispatch(tr);
    } else {
      const marks = (v.state.storedMarks ?? v.state.selection.$from.marks()).filter(
        (m) => m.type !== markType,
      );
      v.dispatch(v.state.tr.setStoredMarks(marks));
    }
    v.focus();
    this.closeDropdown();
  }

  protected openCustomColor(): void {
    const input = this.colorInputRef().nativeElement;
    input.value = this.activeColor() ?? this.customColor();
    input.click();
  }

  protected onCustomColorChange(color: string): void {
    this.customColor.set(color);
    this.closeDropdown();
    this.setColor(color);
  }

  private setColor(color: string): void {
    const v = this.toolbarState.view();
    if (!v) return;
    const markType: MarkType | undefined = v.state.schema.marks[this.markName()];
    if (!markType) return;
    const { from, to, empty } = v.state.selection;
    if (empty) {
      const currentMarks = v.state.storedMarks ?? v.state.selection.$from.marks();
      const newMarks = markType.removeFromSet(currentMarks).concat(markType.create({ color }));
      v.dispatch(v.state.tr.setStoredMarks(newMarks));
    } else {
      v.dispatch(
        v.state.tr
          .removeMark(from, to, markType)
          .addMark(from, to, markType.create({ color })),
      );
    }
    v.focus();
  }
}
