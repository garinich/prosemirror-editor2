import type { NodeSpec } from 'prosemirror-model';
import { schema } from 'prosemirror-schema-basic';

export const preformatted: NodeSpec = {
  ...schema.spec.nodes.get('code_block'),
  marks: '_',
  parseDOM: [{ tag: 'pre', preserveWhitespace: 'full' as const }],
  toDOM: () => ['pre', 0],
};
