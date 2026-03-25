import { DestroyRef, TemplateRef, ViewContainerRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';

/**
 * Manages a CDK overlay dropdown panel.
 * Instantiate once per component, passing the injected dependencies.
 */
export class DropdownController {
  private overlayRef: OverlayRef | null = null;

  constructor(
    private readonly overlay: Overlay,
    private readonly vcr: ViewContainerRef,
    private readonly destroyRef: DestroyRef,
  ) {}

  open(triggerEl: HTMLElement, panelTpl: TemplateRef<unknown>, minWidth?: number): void {
    if (this.overlayRef?.hasAttached()) {
      this.close();
      return;
    }

    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(triggerEl)
      .withPositions([
        { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
        { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
      ]);

    this.overlayRef = this.overlay.create({
      positionStrategy,
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      ...(minWidth !== undefined && { minWidth }),
    });

    this.overlayRef
      .backdropClick()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.close());

    this.overlayRef.attach(new TemplatePortal(panelTpl, this.vcr));
  }

  close(): void {
    this.overlayRef?.detach();
  }
}
