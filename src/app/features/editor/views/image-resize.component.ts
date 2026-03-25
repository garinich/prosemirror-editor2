import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import type { Node as PMNode } from 'prosemirror-model';
import { NodeSelection } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';

type Corner = 'nw' | 'ne' | 'sw' | 'se';

interface ImageAttrs {
  readonly src: string;
  readonly alt: string | null;
  readonly title: string | null;
  readonly width: number | null;
  readonly height: number | null;
  readonly borderWidth: number | null;
  readonly borderStyle: string | null;
  readonly margin: number | null;
  readonly float: string | null;
}

@Component({
  selector: 'app-image-resize',
  imports: [],
  template: `
    <img
      [src]="attrs().src"
      [alt]="attrs().alt ?? ''"
      [title]="attrs().title ?? ''"
      [style.width.px]="attrs().width"
      [style.height.px]="attrs().height"
      [style.border-width.px]="attrs().borderWidth"
      [style.border-style]="attrs().borderStyle"
    />
    @for (corner of corners; track corner) {
      <span
        class="image-resize-handle"
        [class]="'image-resize-handle--' + corner"
        (mousedown)="startResize($event, corner)"
      ></span>
    }
  `,
  host: {
    class: 'image-resize-wrapper',
    '[class.image-resize-wrapper--selected]': 'isSelected()',
    '[style.margin.px]': 'attrs().margin',
    '[style.float]': 'attrs().float',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageResizeComponent {
  readonly pmNode = signal<PMNode | null>(null);
  readonly isSelected = signal(false);

  // Set by the NodeView after component creation
  public editorView!: EditorView;
  public getPos!: () => number | undefined;

  protected readonly corners: readonly Corner[] = ['nw', 'ne', 'sw', 'se'];

  protected readonly attrs = computed((): ImageAttrs => {
    const node = this.pmNode();
    return (node?.attrs ?? {}) as ImageAttrs;
  });

  protected startResize(e: MouseEvent, corner: Corner): void {
    e.preventDefault();
    e.stopPropagation();

    const img = (e.target as HTMLElement).closest('app-image-resize')
      ?.querySelector('img') as HTMLImageElement | null;
    if (!img) return;

    const startX = e.clientX;
    const startW = img.offsetWidth || img.naturalWidth || 100;
    const startH = img.offsetHeight || img.naturalHeight || 100;
    const aspectRatio = startW / (startH || 1);
    const sign: 1 | -1 = corner === 'se' || corner === 'ne' ? 1 : -1;

    let hasMoved = false;
    let currentWidth = startW;
    let currentHeight = startH;

    const onMousemove = (ev: MouseEvent): void => {
      hasMoved = true;
      currentWidth = Math.max(20, Math.round(startW + sign * (ev.clientX - startX)));
      currentHeight = Math.round(currentWidth / aspectRatio);
      img.style.width = `${currentWidth}px`;
      img.style.height = `${currentHeight}px`;
    };

    const onMouseup = (): void => {
      document.removeEventListener('mousemove', onMousemove);
      document.removeEventListener('mouseup', onMouseup);

      if (!hasMoved) return;

      const pos = this.getPos();
      if (pos === undefined) return;

      const node = this.pmNode();
      if (!node) return;

      const tr = this.editorView.state.tr.setNodeMarkup(pos, undefined, {
        ...node.attrs,
        width: currentWidth,
        height: currentHeight,
      });
      tr.setSelection(NodeSelection.create(tr.doc, pos));
      this.editorView.dispatch(tr);
      this.editorView.focus();
    };

    document.addEventListener('mousemove', onMousemove);
    document.addEventListener('mouseup', onMouseup);
  }
}
