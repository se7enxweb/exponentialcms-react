import { createElement, Fragment, type ReactNode } from 'react';
import { hrefFromLinks, parseRichText, safeHref, type Block, type EmbedAttributes, type Inline, type LinkAttributes, type RichTextDocument, type RichTextLink } from '@exponentialcms/richtext';

/**
 * How `RichText` renders what belongs to your site: link addresses, your router's link component, embedded objects,
 * custom tags, and the heading offset.
 *
 * @example
 * ```tsx
 * import type { RichTextComponents } from '@exponentialcms/react';
 *
 * export const components: RichTextComponents = {
 *   resolveLink: (l) => (l.nodeId ? `/node/${l.nodeId}` : undefined),
 *   link: ({ href, children }) => <RouterLink href={href}>{children}</RouterLink>,
 *   embed: (e) => <EmbeddedObject id={e.objectId} />,
 *   custom: (name, _attributes, children, inline) => (inline ? <mark data-tag={name}>{children}</mark> : <aside data-tag={name}>{children}</aside>),
 *   headingOffset: 1,
 * };
 * ```
 */
export interface RichTextComponents {
  /** The address of a link into the site (url_id, node_id, object_id); undefined: `links`, then its href; null: no link. */
  resolveLink?: (attributes: LinkAttributes) => string | null | undefined;
  /**
   * The links of the field as the GraphQL API answers them (`body { xml links { urlId nodeId objectId href anchor } }`,
   * Exponential 6.0.15 and later): a link `resolveLink` does not resolve takes the address the site links to from
   * here (`hrefFromLinks` of `@exponentialcms/richtext`); `href: null` renders the text without a link.
   */
  links?: readonly RichTextLink[] | null | undefined;
  /** A link element of yours (Next.js Link, a router link); default: <a>. */
  link?: (props: { href: string; target?: string; title?: string; children: ReactNode }) => ReactNode;
  /** An embedded object (an image, a video); default: nothing. */
  embed?: (attributes: EmbedAttributes, inline: boolean) => ReactNode;
  /** A custom tag; default: <div data-custom> or <span data-custom> with its content. */
  custom?: (name: string, attributes: Record<string, string>, children: ReactNode, inline: boolean) => ReactNode;
  /** Added to every heading level (the page has its own h1). */
  headingOffset?: number;
}

/**
 * The props of `RichText`: the stored XML (`xml`) or a parsed tree (`document`, which wins), and every option of
 * {@link RichTextComponents}.
 *
 * @example
 * ```tsx
 * import { parseRichText } from '@exponentialcms/richtext';
 * import { RichText, type RichTextProps } from '@exponentialcms/react';
 *
 * const props: RichTextProps = { document: parseRichText('<section><paragraph>Hi</paragraph></section>'), headingOffset: 1 };
 * export const Body = () => <RichText {...props} />;
 * ```
 */
export interface RichTextProps extends RichTextComponents {
  /** The stored XML (the field xml of RichText); `null`, `undefined` or `''` render nothing. */
  xml?: string | null | undefined;
  document?: RichTextDocument;
}

function inline(nodes: Inline[], c: RichTextComponents): ReactNode[] {
  return nodes.map((node, i): ReactNode => {
    switch (node.type) {
      case 'text':
        return node.value;
      case 'strong':
        return createElement('strong', { key: i }, ...inline(node.children, c));
      case 'emphasis':
        return createElement('em', { key: i }, ...inline(node.children, c));
      case 'break':
        return createElement('br', { key: i });
      case 'anchor':
        return node.name ? createElement('a', { key: i, id: node.name }) : null;
      case 'link': {
        const children = inline(node.children, c);
        let resolved = c.resolveLink ? c.resolveLink(node.attributes) : undefined;
        if (resolved === undefined) {
          resolved = hrefFromLinks(node.attributes, c.links);
        }
        const raw = resolved === undefined ? (node.attributes.href ?? null) : resolved;
        const href = safeHref(raw && node.attributes.anchor && !raw.includes('#') ? `${raw}#${node.attributes.anchor}` : raw);
        if (href === null) {
          return createElement(Fragment, { key: i }, ...children);
        }
        const props: { href: string; target?: string; title?: string; children: ReactNode } = { href, children: createElement(Fragment, null, ...children) };
        if (node.attributes.target === '_blank') props.target = '_blank';
        if (node.attributes.title) props.title = node.attributes.title;
        if (c.link) {
          return createElement(Fragment, { key: i }, c.link(props));
        }
        return createElement('a', { key: i, href, target: props.target, rel: props.target ? 'noopener noreferrer' : undefined, title: props.title }, ...children);
      }
      case 'embed':
        return createElement(Fragment, { key: i }, c.embed?.(node.attributes, true) ?? null);
      case 'custom': {
        const children = createElement(Fragment, null, ...inline(node.children, c));
        return createElement(Fragment, { key: i }, c.custom ? c.custom(node.name, node.attributes, children, true) : createElement('span', { 'data-custom': node.name }, children));
      }
    }
  });
}

/** The level of a heading after the offset, from 1 to 6. An offset that is not a finite number counts as 0 and a
 * fraction is cut to its whole part, so no prop can make an `<hNaN>` element. */
function headingLevel(level: number, offset: number | undefined): number {
  const shift = typeof offset === 'number' && Number.isFinite(offset) ? Math.trunc(offset) : 0;
  const base = Number.isFinite(level) ? Math.trunc(level) : 1;
  return Math.min(6, Math.max(1, base + shift));
}

function blocks(nodes: Block[], c: RichTextComponents): ReactNode[] {
  return nodes.map((node, i): ReactNode => {
    switch (node.type) {
      case 'paragraph':
        return createElement('p', { key: i, className: node.align && /^(left|right|center|justify)$/.test(node.align) ? `text-${node.align}` : undefined }, ...inline(node.children, c));
      case 'heading': {
        const level = headingLevel(node.level, c.headingOffset);
        return createElement(`h${level}`, { key: i, id: node.anchor }, ...inline(node.children, c));
      }
      case 'list':
        return createElement(node.ordered ? 'ol' : 'ul', { key: i }, ...node.items.map((item, j) => createElement('li', { key: j }, ...blocks(item, c))));
      case 'table':
        return createElement(
          'table',
          { key: i },
          node.caption ? createElement('caption', null, node.caption) : null,
          createElement(
            'tbody',
            null,
            ...node.rows.map((row, r) =>
              createElement('tr', { key: r }, ...row.map((cell, k) =>
                createElement(cell.header ? 'th' : 'td', { key: k, colSpan: cell.colspan, rowSpan: cell.rowspan }, ...blocks(cell.children, c)))),
            ),
          ),
        );
      case 'literal':
        return createElement('pre', { key: i }, node.value);
      case 'embed':
        return createElement(Fragment, { key: i }, c.embed?.(node.attributes, false) ?? null);
      case 'custom': {
        const children = createElement(Fragment, null, ...blocks(node.children, c));
        return createElement(Fragment, { key: i }, c.custom ? c.custom(node.name, node.attributes, children, false) : createElement('div', { 'data-custom': node.name }, children));
      }
    }
  });
}

/**
 * Renders a rich text (`ezxmltext`) as React elements: no HTML string is ever inserted, so editors' markup cannot
 * inject script. Link addresses pass `safeHref` (`javascript:` and the like become plain text), `target="_blank"`
 * links get `rel="noopener noreferrer"`, embeds and custom tags render through your components. Ask the query for
 * the field's `xml`, and for its `links` to get the addresses of links into the site from the server.
 *
 * @param props - See {@link RichTextProps}.
 *
 * @example
 * ```tsx
 * import type { RichTextLink } from '@exponentialcms/richtext';
 * import { RichText } from '@exponentialcms/react';
 *
 * export function Body({ xml, links }: { xml: string | null; links?: RichTextLink[] }) {
 *   return (
 *     <RichText
 *       xml={xml}
 *       links={links}
 *       headingOffset={1}
 *       resolveLink={(l) => (l.nodeId ? `/node/${l.nodeId}` : undefined)}
 *       embed={(e) => <EmbeddedObject id={e.objectId} />}
 *     />
 *   );
 * }
 * ```
 */
export function RichText(props: RichTextProps): ReactNode {
  const document = props.document ?? parseRichText(props.xml);
  return createElement(Fragment, null, ...blocks(document.children, props));
}
