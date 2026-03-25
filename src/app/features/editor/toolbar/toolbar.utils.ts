import type { EditorMenuConfig, ToolbarButtonId } from '../models/editor-menu.types';
import type { SchemaFeatureName } from '../models/schema-feature.types';

/**
 * Maps each toolbar button to the schema features it requires.
 * If a button is visible in the menu its required features are
 * always activated, regardless of `enabledPlugins`.
 */
export const BUTTON_SCHEMA_FEATURES: Readonly<Record<ToolbarButtonId, readonly SchemaFeatureName[]>> = {
  bold: [],
  italic: [],
  inlineCode: [],
  blockquote: [],
  clearFormatting: [],
  undo: [],
  redo: [],
  bulletList: [],
  orderedList: [],
  horizontalRule: [],
  fullscreen: [],
  sourceCode: [],
  separator: [],
  link: [],
  underline: ['underline'],
  strikethrough: ['strikethrough'],
  superscript: ['superscript'],
  subscript: ['subscript'],
  textColor: ['textColor'],
  bgColor: ['bgColor'],
  fontSize: ['fontSize'],
  blockType: ['paragraphAttrs', 'headingAttrs', 'preformatted'],
  alignLeft: ['paragraphAttrs', 'headingAttrs'],
  alignCenter: ['paragraphAttrs', 'headingAttrs'],
  alignRight: ['paragraphAttrs', 'headingAttrs'],
  alignJustify: ['paragraphAttrs', 'headingAttrs'],
  increaseIndent: ['paragraphAttrs', 'headingAttrs'],
  decreaseIndent: ['paragraphAttrs', 'headingAttrs'],
  image: ['image'],
  pageBreak: ['pageBreak'],
  addressBlock: ['addressBlock'],
  placeholder: ['placeholder'],
};

/** Default menu — all button groups shown. */
export const DEFAULT_MENU_CONFIG: EditorMenuConfig = [
  ['undo', 'redo'],
  ['sourceCode'],
  ['fullscreen'],
  ['blockType', 'fontSize'],
  ['bold', 'italic', 'underline', 'strikethrough', 'superscript', 'subscript', 'textColor', 'bgColor', 'inlineCode', 'blockquote', 'clearFormatting'],
  ['alignLeft', 'alignCenter', 'alignRight', 'alignJustify'],
  ['increaseIndent', 'decreaseIndent'],
  ['bulletList', 'orderedList'],
  ['link', 'image'],
  ['pageBreak', 'addressBlock', 'horizontalRule'],
  ['placeholder'],
];

/**
 * Maps each schema feature to the toolbar button that represents it.
 * Used to inject buttons into the menu when a feature is enabled via
 * `enabledPlugins` but has no corresponding button in the configured menu.
 */
const FEATURE_TO_BUTTON: Partial<Record<SchemaFeatureName, ToolbarButtonId>> = {
  underline: 'underline',
  strikethrough: 'strikethrough',
  superscript: 'superscript',
  subscript: 'subscript',
  textColor: 'textColor',
  bgColor: 'bgColor',
  fontSize: 'fontSize',
  image: 'image',
  pageBreak: 'pageBreak',
  addressBlock: 'addressBlock',
  placeholder: 'placeholder',
  paragraphAttrs: 'blockType',
  headingAttrs: 'blockType',
  preformatted: 'blockType',
};

/**
 * Returns the effective menu config, injecting extra buttons for any
 * `enabledPlugins` features whose button is not already present in the menu.
 * Extra buttons are appended as a new group at the end.
 */
export function resolveMenuConfig(
  menu: EditorMenuConfig | undefined,
  enabledPlugins: readonly SchemaFeatureName[] | undefined,
): EditorMenuConfig {
  const effectiveMenu = menu ?? DEFAULT_MENU_CONFIG;
  if (!enabledPlugins?.length) return effectiveMenu;

  const existingButtons = new Set(effectiveMenu.flat());
  const extraButtons: ToolbarButtonId[] = [];

  for (const plugin of enabledPlugins) {
    const btn = FEATURE_TO_BUTTON[plugin];
    if (btn && !existingButtons.has(btn)) {
      extraButtons.push(btn);
      existingButtons.add(btn);
    }
  }

  if (!extraButtons.length) return effectiveMenu;

  return [...effectiveMenu, extraButtons];
}

/**
 * Computes the final set of schema features to activate.
 *
 * Rules:
 * 1. Features required by each visible toolbar button are ALWAYS included.
 * 2. `enabledPlugins` adds additional features for content parsing/rendering
 *    even when no corresponding button is shown.
 * 3. If `menu` is undefined the DEFAULT_MENU_CONFIG is used.
 */
export function resolveSchemaFeatures(
  menu: EditorMenuConfig | undefined,
  enabledPlugins: readonly SchemaFeatureName[] | undefined,
): ReadonlySet<SchemaFeatureName> {
  const features = new Set<SchemaFeatureName>();
  const effectiveMenu = menu ?? DEFAULT_MENU_CONFIG;

  for (const group of effectiveMenu) {
    for (const btn of group) {
      BUTTON_SCHEMA_FEATURES[btn].forEach((f) => features.add(f));
    }
  }

  enabledPlugins?.forEach((f) => features.add(f));

  return features;
}
