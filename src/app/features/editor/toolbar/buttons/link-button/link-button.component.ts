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
  LinkDialogComponent,
  LinkDialogData,
  LinkDialogResult,
} from '../../dialogs/link-dialog/link-dialog.component';

@Component({
  selector: 'app-link-button',
  imports: [],
  templateUrl: './link-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinkButtonComponent {
  private readonly toolbarState = inject(ToolbarStateService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly disabled = computed(() => this.toolbarState.isDisabled());

  protected readonly isActive = computed<boolean>(() => {
    const state = this.toolbarState.editorState();
    if (!state) return false;
    const linkType = state.schema.marks['link'];
    if (!linkType) return false;
    const { from, $from, to, empty } = state.selection;
    return empty
      ? !!linkType.isInSet(state.storedMarks ?? $from.marks())
      : state.doc.rangeHasMark(from, to, linkType);
  });

  protected openDialog(): void {
    const view = this.toolbarState.view();
    const state = this.toolbarState.editorState();
    if (!view || !state) return;

    const { from, to } = state.selection;
    let existingHref = '';
    let existingText = state.doc.textBetween(from, to);
    let existingTitle = '';
    let existingTarget: '_blank' | '_self' = '_blank';

    state.doc.nodesBetween(from, to, (node) => {
      const linkMark = node.marks.find((m) => m.type === state.schema.marks['link']);
      if (linkMark) {
        existingHref = (linkMark.attrs['href'] as string) ?? '';
        existingTitle = (linkMark.attrs['title'] as string) ?? '';
        existingTarget = (linkMark.attrs['target'] as string) === '_self' ? '_self' : '_blank';
      }
    });

    const ref = this.dialog.open<LinkDialogComponent, LinkDialogData, LinkDialogResult>(
      LinkDialogComponent,
      {
        width: '380px',
        data: { href: existingHref, text: existingText, title: existingTitle, target: existingTarget },
      },
    );

    ref
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (!result?.href || !result.text) return;
        const v = this.toolbarState.view();
        if (!v) return;
        const linkType = v.state.schema.marks['link'];
        if (!linkType) return;
        const mark = linkType.create({
          href: result.href,
          title: result.title || null,
          target: result.target,
        });
        const { from: f, to: t } = v.state.selection;
        const node = v.state.schema.text(result.text, [mark]);
        const tr = v.state.tr.replaceWith(f, t, node);
        v.dispatch(tr);
        v.focus();
      });
  }
}
