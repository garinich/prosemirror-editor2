import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { NodeSelection } from 'prosemirror-state';
import { ToolbarStateService } from '../../toolbar-state.service';
import {
  ImageDialogComponent,
  ImageDialogData,
  ImageDialogResult,
} from '../../dialogs/image-dialog/image-dialog.component';

@Component({
  selector: 'app-image-button',
  imports: [],
  templateUrl: './image-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageButtonComponent {
  private readonly toolbarState = inject(ToolbarStateService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly disabled = computed(() => this.toolbarState.isDisabled());

  protected readonly isActive = computed<boolean>(() => {
    const state = this.toolbarState.editorState();
    if (!state) return false;
    const { selection } = state;
    return (
      selection instanceof NodeSelection &&
      selection.node.type === state.schema.nodes['image']
    );
  });

  protected openDialog(): void {
    const view = this.toolbarState.view();
    const state = this.toolbarState.editorState();
    if (!view || !state) return;

    const imageType = state.schema.nodes['image'];
    if (!imageType) return;

    const { selection } = state;
    const existingNode =
      selection instanceof NodeSelection && selection.node.type === imageType
        ? selection.node
        : null;

    const data: ImageDialogData = {
      src: (existingNode?.attrs['src'] as string) ?? '',
      alt: (existingNode?.attrs['alt'] as string) ?? '',
      title: (existingNode?.attrs['title'] as string) ?? '',
      width: (existingNode?.attrs['width'] as number | null) ?? null,
      height: (existingNode?.attrs['height'] as number | null) ?? null,
      borderWidth: (existingNode?.attrs['borderWidth'] as number | null) ?? null,
      borderStyle: (existingNode?.attrs['borderStyle'] as string | null) ?? null,
    };

    const ref = this.dialog.open<ImageDialogComponent, ImageDialogData, ImageDialogResult>(
      ImageDialogComponent,
      { width: '420px', data },
    );

    ref
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (!result?.src) return;
        const v = this.toolbarState.view();
        if (!v) return;
        const imgType = v.state.schema.nodes['image'];
        if (!imgType) return;
        const node = imgType.create({
          src: result.src,
          alt: result.alt || null,
          title: result.title || null,
          width: result.width,
          height: result.height,
          borderWidth: result.borderWidth,
          borderStyle: result.borderStyle,
          margin: null,
          float: null,
        });
        v.dispatch(v.state.tr.replaceSelectionWith(node));
        v.focus();
      });
  }
}
