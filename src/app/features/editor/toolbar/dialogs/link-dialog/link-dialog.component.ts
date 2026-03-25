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

export interface LinkDialogData {
  readonly href: string;
  readonly text: string;
  readonly title: string;
  readonly target: '_blank' | '_self';
}

export interface LinkDialogResult {
  readonly href: string;
  readonly text: string;
  readonly title: string;
  readonly target: '_blank' | '_self';
}

@Component({
  selector: 'app-link-dialog',
  imports: [
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './link-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinkDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<LinkDialogComponent>);
  private readonly data = inject<LinkDialogData>(MAT_DIALOG_DATA);

  protected readonly href = signal<string>(this.data.href);
  protected readonly text = signal<string>(this.data.text);
  protected readonly title = signal<string>(this.data.title);
  protected readonly target = signal<'_blank' | '_self'>(this.data.target);

  protected readonly canApply = computed(
    () => this.href().trim().length > 0 && this.text().trim().length > 0,
  );

  protected apply(): void {
    if (!this.canApply()) return;
    this.dialogRef.close({
      href: this.href(),
      text: this.text(),
      title: this.title(),
      target: this.target(),
    } satisfies LinkDialogResult);
  }

  protected close(): void {
    this.dialogRef.close();
  }
}
