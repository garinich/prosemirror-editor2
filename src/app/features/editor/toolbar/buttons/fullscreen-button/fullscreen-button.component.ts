import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';

const EXPANDED_CLASS = 'editor--expanded';

@Component({
  selector: 'app-fullscreen-button',
  imports: [],
  templateUrl: './fullscreen-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FullscreenButtonComponent {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly isFullscreen = signal(false);

  constructor() {
    this.destroyRef.onDestroy(() => this.collapse());
  }

  protected toggle(): void {
    if (this.isFullscreen()) {
      this.collapse();
    } else {
      this.expand();
    }
  }

  private expand(): void {
    const editorEl = this.elementRef.nativeElement.closest('app-editor');
    if (!editorEl) return;
    editorEl.classList.add(EXPANDED_CLASS);
    this.isFullscreen.set(true);
  }

  private collapse(): void {
    const editorEl = this.elementRef.nativeElement.closest('app-editor');
    editorEl?.classList.remove(EXPANDED_CLASS);
    this.isFullscreen.set(false);
  }
}
