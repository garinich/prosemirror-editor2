import { inject, Injectable, NgZone, signal } from '@angular/core';

export interface SuggestionAnchor {
  readonly x: number;
  readonly top: number;
  readonly bottom: number;
}

@Injectable({ providedIn: 'root' })
export class PlaceholderSuggestionService {
  private readonly ngZone = inject(NgZone);

  private readonly _active = signal(false);
  private readonly _filteredItems = signal<readonly string[]>([]);
  private readonly _selectedIndex = signal(0);
  private readonly _anchor = signal<SuggestionAnchor>({ x: 0, top: 0, bottom: 0 });

  readonly active = this._active.asReadonly();
  readonly filteredItems = this._filteredItems.asReadonly();
  readonly selectedIndex = this._selectedIndex.asReadonly();
  readonly anchor = this._anchor.asReadonly();

  private _from = 0;
  private _onConfirm: ((from: number, label: string) => void) | null = null;

  public registerConfirm(fn: (from: number, label: string) => void): void {
    this._onConfirm = fn;
  }

  public open(from: number, items: readonly string[], anchor: SuggestionAnchor): void {
    this.ngZone.run(() => {
      this._from = from;
      this._filteredItems.set(items);
      this._selectedIndex.update(i => Math.min(i, Math.max(0, items.length - 1)));
      this._anchor.set(anchor);
      this._active.set(true);
    });
  }

  public close(): void {
    this.ngZone.run(() => {
      this._active.set(false);
      this._filteredItems.set([]);
      this._selectedIndex.set(0);
    });
  }

  public selectNext(): void {
    this.ngZone.run(() => {
      this._selectedIndex.update(i => Math.min(i + 1, this._filteredItems().length - 1));
    });
  }

  public selectPrev(): void {
    this.ngZone.run(() => {
      this._selectedIndex.update(i => Math.max(i - 1, 0));
    });
  }

  public setIndex(index: number): void {
    this.ngZone.run(() => {
      this._selectedIndex.set(index);
    });
  }

  public confirm(): void {
    const item = this._filteredItems()[this._selectedIndex()];
    if (item && this._onConfirm) {
      this._onConfirm(this._from, item);
    }
    this.close();
  }

  public confirmItem(item: string): void {
    if (this._onConfirm) {
      this._onConfirm(this._from, item);
    }
    this.close();
  }
}
