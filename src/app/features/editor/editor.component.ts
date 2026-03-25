import {
  afterNextRender,
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  EnvironmentInjector,
  forwardRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DOMParser as PMMDOMParser, DOMSerializer } from 'prosemirror-model';
import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { exampleSetup } from 'prosemirror-example-setup';
import { EditorSettings } from './models/editor-settings.interface';
import { ImageResizeView } from './views/image-resize.view';
import { PlaceholderSuggestionService } from './plugins/placeholder/placeholder-suggestion.service';
import { PlaceholderDropdownComponent } from './plugins/placeholder/placeholder-dropdown.component';
import { createPlaceholderPlugin, PlaceholderNodeView } from './plugins/placeholder/placeholder-plugin';
import { createEditorSchema } from './schema/editor.schema';
import { normalizeListHTML } from './schema/utils/list-normalize.utils';
import { ToolbarComponent } from './toolbar/toolbar.component';
import { ToolbarStateService } from './toolbar/toolbar-state.service';
import { resolveMenuConfig, resolveSchemaFeatures } from './toolbar/toolbar.utils';

@Component({
  selector: 'app-editor',
  imports: [PlaceholderDropdownComponent, ToolbarComponent],
  templateUrl: './editor.component.html',
  styleUrl: './editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    ToolbarStateService,
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => EditorComponent),
      multi: true,
    },
  ],
})
export class EditorComponent implements ControlValueAccessor {
  private readonly destroyRef = inject(DestroyRef);
  private readonly suggestionService = inject(PlaceholderSuggestionService);
  private readonly toolbarState = inject(ToolbarStateService);
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);

  readonly settings = input<EditorSettings>({});

  protected readonly isEmpty = signal(true);
  protected readonly disabled = signal(false);

  protected readonly resolvedMenu = computed(() =>
    resolveMenuConfig(this.settings().menu, this.settings().enabledPlugins),
  );

  private readonly schemaFeatures = computed(() =>
    resolveSchemaFeatures(this.settings().menu, this.settings().enabledPlugins),
  );

  protected readonly hasPlaceholderFeature = computed(() =>
    this.schemaFeatures().has('placeholder'),
  );

  private readonly containerRef =
    viewChild.required<ElementRef<HTMLDivElement>>('editorContainer');
  private view: EditorView | null = null;
  private pendingValue: string | null = null;
  private serializeTimer: ReturnType<typeof setTimeout> | null = null;

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    afterNextRender(() => this.initEditor());

    effect(() => {
      this.toolbarState.setDisabled(this.disabled());
    });

    effect(() => {
      this.toolbarState.setPlaceholders(this.settings().placeholders ?? []);
    });

    this.destroyRef.onDestroy(() => {
      this.view?.destroy();
      this.view = null;
      if (this.serializeTimer !== null) clearTimeout(this.serializeTimer);
    });
  }

  // ── ControlValueAccessor ──────────────────────────────────────────────────

  public writeValue(value: string): void {
    if (!this.view) {
      this.pendingValue = value ?? '';
      return;
    }
    this.setContent(value ?? '');
  }

  public registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
    this.view?.setProps({ editable: () => !isDisabled });
  }

  // ── Private ───────────────────────────────────────────────────────────────

  private initEditor(): void {
    const settings = this.settings();
    const features = this.schemaFeatures();
    const hasPlaceholder = features.has('placeholder');

    const mySchema = createEditorSchema(features);

    const state = EditorState.create({
      schema: mySchema,
      plugins: [
        ...(hasPlaceholder
          ? [createPlaceholderPlugin(() => [...(this.settings().placeholders ?? [])].sort((a, b) => a.localeCompare(b)), this.suggestionService)]
          : []),
        ...exampleSetup({ schema: mySchema, menuBar: false }),
      ],
    });

    this.view = new EditorView(this.containerRef().nativeElement, {
      state,
      transformPastedHTML: (html) => normalizeListHTML(html),
      editable: () => !this.disabled() && (this.settings().editable ?? true),
      nodeViews: {
        image: (node, view, getPos) =>
          new ImageResizeView(node, view, getPos as () => number | undefined, this.appRef, this.injector),
        placeholder: (node) => new PlaceholderNodeView(node),
      },
      handleClick: (view, pos, event) => {
        if (!event.metaKey && !event.ctrlKey) return false;
        const linkType = view.state.schema.marks['link'];
        if (!linkType) return false;
        const linkMark = view.state.doc.resolve(pos).marks().find((m) => m.type === linkType);
        if (!linkMark) return false;
        const href = linkMark.attrs['href'] as string;
        if (href) window.open(href, '_blank', 'noopener,noreferrer');
        return true;
      },
      dispatchTransaction: (tr) => {
        if (!this.view) return;
        const next = this.view.state.apply(tr);
        this.view.updateState(next);
        this.toolbarState.updateState(next);
        if (tr.docChanged) {
          this.isEmpty.set(next.doc.textContent.length === 0);
          if (this.serializeTimer !== null) clearTimeout(this.serializeTimer);
          this.serializeTimer = setTimeout(() => {
            this.serializeTimer = null;
            this.onChange(this.serializeHtml());
          }, 300);
        }
      },
    });

    const container = this.containerRef().nativeElement;
    if (settings.height) {
      container.style.height = settings.height;
      container.style.overflowY = 'auto';
    }

    const dom = this.view.dom as HTMLElement;
    if (settings.minHeight) dom.style.minHeight = settings.minHeight;
    if (settings.maxHeight) dom.style.maxHeight = settings.maxHeight;
    if (settings.placeholder) {
      dom.setAttribute('data-placeholder', settings.placeholder);
    }
    if (settings.autofocus) this.view.focus();

    dom.addEventListener('blur', () => this.onTouched());

    this.toolbarState.connect(this.view);

    if (this.pendingValue !== null) {
      this.setContent(this.pendingValue);
      this.pendingValue = null;
    }
  }

  private setContent(html: string): void {
    if (!this.view) return;
    const parser = PMMDOMParser.fromSchema(this.view.state.schema);
    const div = document.createElement('div');
    div.innerHTML = normalizeListHTML(html);
    const doc = parser.parse(div);
    const tr = this.view.state.tr.replaceWith(
      0,
      this.view.state.doc.content.size,
      doc.content,
    );
    this.view.dispatch(tr);
    this.isEmpty.set(this.view.state.doc.textContent.length === 0);
  }

  private serializeHtml(): string {
    if (!this.view) return '';
    const serializer = DOMSerializer.fromSchema(this.view.state.schema);
    const fragment = serializer.serializeFragment(this.view.state.doc.content);
    const div = document.createElement('div');
    div.appendChild(fragment);
    return div.innerHTML;
  }
}
