/**
 * Normalizes list HTML before ProseMirror parses it.
 *
 * Handles two common corruption patterns:
 *
 * 1. Deep wrapper chains — e.g. pasted HTML from Word/Outlook:
 *    <ul><li style="list-style-type:none"><ul><li style="none">...<ul style="square"><li>text
 *    → collapsed into the innermost real list
 *
 * 2. Multiple sibling empty lists inside a <li> — the same chains after ProseMirror
 *    has already serialised them back to HTML:
 *    <li><p>text</p><ul><li><p></p></li></ul><ul style="square"><li><p>real</p></li></ul></li>
 *    → the empty sibling lists are removed
 */
export function normalizeListHTML(html: string): string {
  const container = document.createElement('div');
  container.innerHTML = html;
  collapseWrapperChains(container);
  removeEmptySiblingLists(container);
  return container.innerHTML;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function isList(el: Element): el is HTMLElement {
  return el.tagName === 'UL' || el.tagName === 'OL';
}

/** True when a node's visible text is entirely whitespace / non-breaking spaces. */
function isBlankText(text: string | null | undefined): boolean {
  return (text ?? '').replace(/\u00a0/g, '').trim().length === 0;
}

/**
 * A <li> is an "empty wrapper" when:
 * - it has no direct text-node content
 * - its only element children are lists (<ul>/<ol>)
 */
function isEmptyWrapperLi(li: Element): boolean {
  const hasDirectText = Array.from(li.childNodes)
    .filter((n): n is Text => n.nodeType === Node.TEXT_NODE)
    .some((n) => !isBlankText(n.textContent));

  if (hasDirectText) return false;

  const hasNonListChild = Array.from(li.children).some((el) => !isList(el));
  return !hasNonListChild && li.children.length > 0;
}

/**
 * Walk a list downwards through single-item empty-wrapper chains and return
 * the first list that is NOT just an empty wrapper.
 *
 *   <ul><li style=none><ul><li style=none><ul style=square><li>real
 *   → returns the <ul style=square> element
 */
function unwrapChain(list: HTMLElement): HTMLElement {
  const items = Array.from(list.children).filter((el) => el.tagName === 'LI');

  if (items.length !== 1 || !isEmptyWrapperLi(items[0])) {
    return list;
  }

  const childLists = Array.from(items[0].children).filter(isList) as HTMLElement[];

  if (childLists.length === 1) {
    return unwrapChain(childLists[0]);
  }

  return list;
}

/**
 * Pass 1 — for every <li> that has child lists, attempt to collapse each child
 * list that is a pure wrapper chain into its innermost real list.
 */
function collapseWrapperChains(root: HTMLElement): void {
  // querySelectorAll returns elements in document order; iterate in reverse so
  // we process the deepest nodes first (bottom-up).
  const items = Array.from(root.querySelectorAll('li')).reverse();

  for (const item of items) {
    const childLists = Array.from(item.children).filter(isList) as HTMLElement[];

    for (const childList of childLists) {
      const collapsed = unwrapChain(childList);
      if (collapsed !== childList) {
        item.replaceChild(collapsed, childList);
      }
    }
  }
}

// ── Pass 2 ────────────────────────────────────────────────────────────────────

/**
 * True when a <li> carries no meaningful content:
 * - all its non-list element children are empty <p> tags
 * - it has no direct text nodes
 */
function isEmptyListItem(li: Element): boolean {
  const hasDirectText = Array.from(li.childNodes)
    .filter((n): n is Text => n.nodeType === Node.TEXT_NODE)
    .some((n) => !isBlankText(n.textContent));

  if (hasDirectText) return false;

  return Array.from(li.children)
    .filter((el) => !isList(el))
    .every((el) => el.tagName === 'P' && isBlankText(el.textContent));
}

/** True when every <li> in this list has no meaningful content. */
function isEmptyList(list: HTMLElement): boolean {
  const items = Array.from(list.children).filter((el) => el.tagName === 'LI');
  return items.length > 0 && items.every(isEmptyListItem);
}

/**
 * Pass 2 — when a <li> contains multiple sibling lists (already-parsed format),
 * remove any sibling list that is entirely empty.
 */
function removeEmptySiblingLists(root: HTMLElement): void {
  const items = Array.from(root.querySelectorAll('li'));

  for (const item of items) {
    const childLists = Array.from(item.children).filter(isList) as HTMLElement[];
    if (childLists.length <= 1) continue;

    for (const childList of childLists) {
      if (isEmptyList(childList)) {
        item.removeChild(childList);
      }
    }
  }
}
