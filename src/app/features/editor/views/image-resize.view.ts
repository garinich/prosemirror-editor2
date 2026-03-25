import { ApplicationRef, createComponent, EnvironmentInjector } from '@angular/core';
import { Node as PMNode } from 'prosemirror-model';
import { EditorView } from 'prosemirror-view';
import { ImageResizeComponent } from './image-resize.component';

export class ImageResizeView {
  readonly dom: HTMLElement;
  private readonly componentRef: ReturnType<typeof createComponent<ImageResizeComponent>>;

  constructor(
    node: PMNode,
    view: EditorView,
    getPos: () => number | undefined,
    appRef: ApplicationRef,
    injector: EnvironmentInjector,
  ) {
    this.componentRef = createComponent(ImageResizeComponent, { environmentInjector: injector });

    const instance = this.componentRef.instance;
    instance.pmNode.set(node);
    instance.editorView = view;
    instance.getPos = getPos;

    appRef.attachView(this.componentRef.hostView);

    this.dom = this.componentRef.location.nativeElement as HTMLElement;
  }

  public update(node: PMNode): boolean {
    if (node.type !== this.componentRef.instance.pmNode()?.type) return false;
    this.componentRef.instance.pmNode.set(node);
    this.componentRef.changeDetectorRef.detectChanges();
    return true;
  }

  public selectNode(): void {
    this.componentRef.instance.isSelected.set(true);
    this.componentRef.changeDetectorRef.detectChanges();
  }

  public deselectNode(): void {
    this.componentRef.instance.isSelected.set(false);
    this.componentRef.changeDetectorRef.detectChanges();
  }

  public stopEvent(event: Event): boolean {
    return (
      event.target instanceof HTMLElement &&
      event.target.classList.contains('image-resize-handle')
    );
  }

  public ignoreMutation(): boolean {
    return true;
  }

  public destroy(): void {
    this.componentRef.destroy();
  }
}
