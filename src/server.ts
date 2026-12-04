/**
 * @exponentialcms/react/server: the parts of the React bindings that are safe in React Server Components. Nothing
 * here creates a context or uses a hook, so a server component (Next.js App Router, React Router 7 RSC) can import it
 * without becoming a client component.
 *
 * @example
 * ```tsx
 * // app/[[...path]]/page.tsx (a server component)
 * import { RichText, ExpImage } from '@exponentialcms/react/server';
 * export default async function Page() {
 *   const { node } = await client.request(PAGE, { alias: '' });
 *   return <article><RichText xml={node.body.xml} /><ExpImage image={node.image} alias="medium" /></article>;
 * }
 * ```
 *
 * The provider and `useQuery` live in the main entry, whose context and hooks modules are marked `'use client'`.
 */
export { RichText } from './richtext.js';
export type { RichTextComponents, RichTextProps } from './richtext.js';
export { ExpImage, safeImageUrl } from './image.js';
export type { ExpImageProps, ImageValue } from './image.js';
