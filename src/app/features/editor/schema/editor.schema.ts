import { Schema } from 'prosemirror-model';
import { schema } from 'prosemirror-schema-basic';
import { addListNodes } from 'prosemirror-schema-list';
import type { SchemaFeatureName } from '../models/schema-feature.types';

// marks
import { linkWithTarget } from './marks/link.mark';
import { underline } from './marks/underline.mark';
import { textColor, bgColor } from './marks/text-color.mark';
import { fontSize } from './marks/font-size.mark';
import { strikethrough } from './marks/strikethrough.mark';
import { superscript } from './marks/superscript.mark';
import { subscript } from './marks/subscript.mark';

// nodes
import { paragraphWithIndent } from './nodes/paragraph.node';
import { headingWithIndent } from './nodes/heading.node';
import { preformatted } from './nodes/preformatted.node';
import { addressBlock } from './nodes/address-block.node';
import { pageBreak } from './nodes/page-break.node';
import { placeholderNode } from './nodes/placeholder.node';
import { imageWithStyle } from './nodes/image.node';
import { createBulletListNode } from './nodes/bullet-list.node';
import { createOrderedListNode } from './nodes/ordered-list.node';

export { placeholderNode } from './nodes/placeholder.node';
export type { BulletListStyle } from './nodes/bullet-list.node';
export type { OrderedListStyle } from './nodes/ordered-list.node';

export function createEditorSchema(
  features: ReadonlySet<SchemaFeatureName> = new Set<SchemaFeatureName>([
    'underline', 'textColor', 'bgColor', 'fontSize',
    'strikethrough', 'superscript', 'subscript',
    'paragraphAttrs', 'headingAttrs', 'preformatted',
    'addressBlock', 'pageBreak', 'placeholder', 'image',
  ]),
): Schema {
  const has = (f: SchemaFeatureName): boolean => features.has(f);

  let nodes = addListNodes(schema.spec.nodes, 'paragraph block*', 'block');

  nodes = nodes.update('bullet_list', createBulletListNode(nodes.get('bullet_list')!));
  nodes = nodes.update('ordered_list', createOrderedListNode(nodes.get('ordered_list')!));

  if (has('paragraphAttrs')) nodes = nodes.update('paragraph', paragraphWithIndent);
  if (has('headingAttrs'))   nodes = nodes.update('heading', headingWithIndent);
  if (has('preformatted'))   nodes = nodes.update('code_block', preformatted);
  if (has('image'))          nodes = nodes.update('image', imageWithStyle);
  if (has('addressBlock'))   nodes = nodes.addToEnd('address_block', addressBlock);
  if (has('pageBreak'))      nodes = nodes.addToEnd('page_break', pageBreak);
  if (has('placeholder'))    nodes = nodes.addToEnd('placeholder', placeholderNode);

  let marks = schema.spec.marks.update('link', linkWithTarget);
  if (has('underline'))      marks = marks.addToEnd('underline', underline);
  if (has('textColor'))      marks = marks.addToEnd('textColor', textColor);
  if (has('bgColor'))        marks = marks.addToEnd('bgColor', bgColor);
  if (has('fontSize'))       marks = marks.addToEnd('fontSize', fontSize);
  if (has('strikethrough'))  marks = marks.addToEnd('strikethrough', strikethrough);
  if (has('superscript'))    marks = marks.addToEnd('superscript', superscript);
  if (has('subscript'))      marks = marks.addToEnd('subscript', subscript);

  return new Schema({ nodes, marks });
}
