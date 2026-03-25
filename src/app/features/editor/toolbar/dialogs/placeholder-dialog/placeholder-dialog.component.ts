import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
export interface PlaceholderDialogData {
  readonly items: readonly string[];
}

export interface PlaceholderDialogResult {
  readonly label: string;
}

@Component({
  selector: 'app-placeholder-dialog',
  imports: [MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './placeholder-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceholderDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<PlaceholderDialogComponent>);
  private readonly data = inject<PlaceholderDialogData>(MAT_DIALOG_DATA);

  protected readonly searchQuery = signal('');
  protected readonly selectedItem = signal<string | null>(null);

  protected readonly filteredItems = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    return this.data.items.filter((item) =>
      item.toLowerCase().includes(query),
    );
  });

  protected selectItem(item: string): void {
    this.selectedItem.set(item);
  }

  protected insert(): void {
    const item = this.selectedItem();
    if (!item) return;
    this.dialogRef.close({ label: item } satisfies PlaceholderDialogResult);
  }

  protected close(): void {
    this.dialogRef.close();
  }
}
