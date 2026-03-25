import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { DOMParser as PMMDOMParser, DOMSerializer } from 'prosemirror-model';
import { html_beautify } from 'js-beautify';
import { ToolbarStateService } from '../../toolbar-state.service';
import {
  SourceCodeDialogComponent,
  SourceCodeDialogData,
  SourceCodeDialogResult,
} from '../../dialogs/source-code-dialog/source-code-dialog.component';

@Component({
  selector: 'app-source-code-button',
  imports: [],
  templateUrl: './source-code-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SourceCodeButtonComponent {
  private readonly toolbarState = inject(ToolbarStateService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly disabled = computed(() => this.toolbarState.isDisabled());

  protected open(): void {
    const v = this.toolbarState.view();
    if (!v) return;

    const serializer = DOMSerializer.fromSchema(v.state.schema);
    const fragment = serializer.serializeFragment(v.state.doc.content);
    const div = document.createElement('div');
    div.appendChild(fragment);

    const beautified = html_beautify(div.innerHTML, {
      indent_size: 2,
      indent_inner_html: true,
      wrap_line_length: 0,
    });

    const ref = this.dialog.open<SourceCodeDialogComponent, SourceCodeDialogData, SourceCodeDialogResult>(
      SourceCodeDialogComponent,
      {
        width: '80vw',
        maxWidth: '80vw',
        height: '80vh',
        data: { html: beautified },
      },
    );

    ref
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result === undefined) return;
        const view = this.toolbarState.view();
        if (!view) return;
        const parser = PMMDOMParser.fromSchema(view.state.schema);
        const container = document.createElement('div');
        container.innerHTML = result.html;
        const doc = parser.parse(container);
        const tr = view.state.tr.replaceWith(0, view.state.doc.content.size, doc.content);
        view.dispatch(tr);
        view.focus();
      });
  }
}
