import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { ToolbarStateService } from '../../toolbar-state.service';
import {
  PlaceholderDialogComponent,
  PlaceholderDialogData,
  PlaceholderDialogResult,
} from '../../dialogs/placeholder-dialog/placeholder-dialog.component';

@Component({
  selector: 'app-placeholders-button',
  imports: [],
  templateUrl: './placeholders-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceholdersButtonComponent {
  private readonly toolbarState = inject(ToolbarStateService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly disabled = computed(() => this.toolbarState.isDisabled());

  protected openDialog(): void {
    const view = this.toolbarState.view();
    if (!view) return;

    const ref = this.dialog.open<PlaceholderDialogComponent, PlaceholderDialogData, PlaceholderDialogResult>(
      PlaceholderDialogComponent,
      { width: '400px', data: { items: this.toolbarState.placeholders() } },
    );

    ref
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (!result) return;
        const v = this.toolbarState.view();
        if (!v) return;
        const nodeType = v.state.schema.nodes['placeholder'];
        if (!nodeType) return;
        const node = nodeType.create({ text: result.label });
        v.dispatch(v.state.tr.replaceSelectionWith(node));
        v.focus();
      });
  }
}
