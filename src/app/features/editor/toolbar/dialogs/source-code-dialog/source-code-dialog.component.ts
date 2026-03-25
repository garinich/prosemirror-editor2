import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { CodeEditor } from '@acrodata/code-editor';
import { html } from '@codemirror/lang-html';
import type { Extension } from '@codemirror/state';

export interface SourceCodeDialogData {
  readonly html: string;
}

export interface SourceCodeDialogResult {
  readonly html: string;
}

@Component({
  selector: 'app-source-code-dialog',
  imports: [MatDialogModule, MatButtonModule, CodeEditor],
  templateUrl: './source-code-dialog.component.html',
  styleUrl: './source-code-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SourceCodeDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<SourceCodeDialogComponent>);
  private readonly data = inject<SourceCodeDialogData>(MAT_DIALOG_DATA);

  protected readonly initialCode: string = this.data.html;
  protected currentCode: string = this.data.html;
  protected readonly extensions: Extension[] = [html()];

  protected apply(): void {
    this.dialogRef.close({ html: this.currentCode } satisfies SourceCodeDialogResult);
  }

  protected close(): void {
    this.dialogRef.close();
  }
}
