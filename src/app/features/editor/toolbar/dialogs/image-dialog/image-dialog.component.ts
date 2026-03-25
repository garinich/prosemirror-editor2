import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

export interface ImageDialogData {
  readonly src: string;
  readonly alt: string;
  readonly title: string;
  readonly width: number | null;
  readonly height: number | null;
  readonly borderWidth: number | null;
  readonly borderStyle: string | null;
}

export interface ImageDialogResult {
  readonly src: string;
  readonly alt: string;
  readonly title: string;
  readonly width: number | null;
  readonly height: number | null;
  readonly borderWidth: number | null;
  readonly borderStyle: string | null;
}

@Component({
  selector: 'app-image-dialog',
  imports: [
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './image-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<ImageDialogComponent>);
  private readonly data = inject<ImageDialogData>(MAT_DIALOG_DATA);

  protected readonly src = signal<string>(this.data.src);
  protected readonly alt = signal<string>(this.data.alt);
  protected readonly title = signal<string>(this.data.title);
  protected readonly width = signal<number | null>(this.data.width);
  protected readonly height = signal<number | null>(this.data.height);
  protected readonly locked = signal<boolean>(true);
  protected readonly borderWidth = signal<number | null>(this.data.borderWidth);
  protected readonly borderStyle = signal<string | null>(this.data.borderStyle);

  protected readonly canApply = computed(() => this.src().trim().length > 0);

  private aspectRatio: number | null =
    this.data.width !== null && this.data.height !== null && this.data.height > 0
      ? this.data.width / this.data.height
      : null;

  protected toggleLock(): void {
    const w = this.width();
    const h = this.height();
    if (!this.locked() && w !== null && h !== null && h > 0) {
      this.aspectRatio = w / h;
    } else {
      this.aspectRatio = null;
    }
    this.locked.update((v) => !v);
  }

  protected onWidthChange(value: string): void {
    const parsed = value !== '' ? parseInt(value, 10) : null;
    const w = parsed !== null && !isNaN(parsed) ? parsed : null;
    this.width.set(w);
    if (this.locked() && this.aspectRatio !== null && w !== null && w > 0) {
      this.height.set(Math.round(w / this.aspectRatio));
    }
  }

  protected onHeightChange(value: string): void {
    const parsed = value !== '' ? parseInt(value, 10) : null;
    const h = parsed !== null && !isNaN(parsed) ? parsed : null;
    this.height.set(h);
    if (this.locked() && this.aspectRatio !== null && h !== null && h > 0) {
      this.width.set(Math.round(h * this.aspectRatio));
    }
  }

  protected onNumberChange(setter: (v: number | null) => void, value: string): void {
    const parsed = value !== '' ? parseInt(value, 10) : null;
    setter(parsed !== null && !isNaN(parsed) ? parsed : null);
  }

  protected apply(): void {
    if (!this.canApply()) return;
    this.dialogRef.close({
      src: this.src(),
      alt: this.alt(),
      title: this.title(),
      width: this.width(),
      height: this.height(),
      borderWidth: this.borderWidth(),
      borderStyle: this.borderStyle(),
    } satisfies ImageDialogResult);
  }

  protected close(): void {
    this.dialogRef.close();
  }
}
