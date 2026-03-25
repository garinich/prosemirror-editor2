import {
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { PlaceholderSuggestionService } from './placeholder-suggestion.service';

@Component({
  selector: 'app-placeholder-dropdown',
  standalone: true,
  templateUrl: './placeholder-dropdown.component.html',
  styleUrl: './placeholder-dropdown.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.aria-hidden]': '!service.active()' },
})
export class PlaceholderDropdownComponent {
  protected readonly service = inject(PlaceholderSuggestionService);

  private readonly el = inject(ElementRef<HTMLElement>);

  protected readonly left = signal('0px');
  protected readonly top = signal('0px');

  constructor() {
    effect(() => {
      const anchor = this.service.anchor();
      const active = this.service.active();

      if (!active) return;

      this.left.set(`${anchor.x}px`);
      this.top.set(`${anchor.bottom + 4}px`);

      queueMicrotask(() => {
        const rect = (this.el.nativeElement as HTMLElement).getBoundingClientRect();
        if (rect.bottom > window.innerHeight - 8) {
          this.top.set(`${anchor.top - rect.height - 4}px`);
        }
      });
    });
  }

  protected onMouseover(index: number): void {
    this.service.setIndex(index);
  }

  protected onMousedown(event: MouseEvent, item: string): void {
    event.preventDefault();
    this.service.confirmItem(item);
  }
}
