import type { EditorMenuConfig } from './editor-menu.types';
import type { SchemaFeatureName } from './schema-feature.types';

export interface EditorSettings {
  readonly placeholder?: string;
  readonly editable?: boolean;
  readonly autofocus?: boolean;
  readonly height?: string;
  readonly minHeight?: string;
  readonly maxHeight?: string;
  /**
   * Toolbar menu configuration.
   * If not provided, DEFAULT_MENU_CONFIG is used (all buttons shown).
   */
  readonly menu?: EditorMenuConfig;
  /**
   * Additional schema plugins to enable for content parsing/rendering
   * independently of what is shown in the toolbar.
   * Note: plugins required by visible toolbar buttons are always enabled
   * regardless of this setting.
   */
  readonly enabledPlugins?: readonly SchemaFeatureName[];
  readonly placeholders?: readonly string[];
}
