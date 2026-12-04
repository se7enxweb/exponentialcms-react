import { createElement, type ReactNode } from 'react';

/**
 * An image address that is safe in `src`: `http:`, `https:` or a path on the site. `javascript:`, `data:`,
 * `//other-host` and schemes hidden by control characters give `null`.
 *
 * @param url - The address the server sent.
 *
 * @example
 * ```ts
 * import { safeImageUrl } from '@exponentialcms/react';
 *
 * safeImageUrl('/var/site/storage/images/a.jpg'); // '/var/site/storage/images/a.jpg'
 * safeImageUrl('javascript:alert(1)');            // null
 * ```
 */
export function safeImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  // eslint-disable-next-line no-control-regex -- control characters hide a scheme from naive checks
  const probe = trimmed.replace(/[\u0000-\u0020\u007f]+/g, '').toLowerCase();
  if (/^https?:\/\//.test(probe)) return trimmed;
  if (/^[a-z][a-z0-9+.-]*:/.test(probe) || probe.replace(/\\/g, '/').startsWith('//')) return null;
  return trimmed;
}

/**
 * The fields of an `Image` (GraphQL) that `ExpImage` reads. Ask for them in the query:
 * `image { alt variations(aliases: ["small", "large"]) { alias url width height } }`.
 *
 * @example
 * ```ts
 * import type { ImageValue } from '@exponentialcms/react';
 *
 * const image: ImageValue = { alt: 'Harbour', variations: [{ alias: 'small', url: '/s.jpg', width: 300, height: 200 }] };
 * ```
 */
export interface ImageValue {
  alt?: string | null;
  variations?: { alias: string; url: string | null; width: number | null; height: number | null }[];
}

/**
 * The props of `ExpImage`.
 *
 * @example
 * ```tsx
 * import { ExpImage, type ExpImageProps } from '@exponentialcms/react';
 *
 * const props: ExpImageProps = { image: null, alias: 'medium', srcSetAliases: ['small', 'medium', 'large'], sizes: '50vw', loading: 'eager', className: 'hero', alt: 'Photo' };
 * export const Hero = () => <ExpImage {...props} />;
 * ```
 */
export interface ExpImageProps {
  image: ImageValue | null | undefined;
  /** The alias to show (one of the variations asked for). */
  alias: string;
  /** Aliases for srcset, by width (the variations asked for). */
  srcSetAliases?: string[];
  sizes?: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  /** Alternative text when the image has none (default ''). */
  alt?: string;
}

/** A width or height the attributes may carry: a positive integer. */
function isPositiveInteger(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

/**
 * An `<img>` of one image alias, with its width and height, a `srcset` of other aliases by width, `loading="lazy"`
 * (unless you say `eager`) and `decoding="async"`. Renders nothing when the alias was not asked for or its address is
 * not safe.
 *
 * @param props - See {@link ExpImageProps}.
 *
 * @example
 * ```tsx
 * import { ExpImage, type ImageValue } from '@exponentialcms/react';
 *
 * export function Teaser({ image }: { image: ImageValue | null }) {
 *   return <ExpImage image={image} alias="medium" srcSetAliases={['small', 'medium', 'large']} sizes="(min-width: 800px) 50vw, 100vw" />;
 * }
 * ```
 */
export function ExpImage(props: ExpImageProps): ReactNode {
  const variations = props.image?.variations ?? [];
  const main = variations.find((v) => v.alias === props.alias);
  const src = safeImageUrl(main?.url);
  if (!main || src === null) {
    return null;
  }
  const srcSet = (props.srcSetAliases ?? [])
    .map((alias) => variations.find((v) => v.alias === alias))
    .filter((v): v is { alias: string; url: string; width: number; height: number | null } =>
      Boolean(v?.url && isPositiveInteger(v.width) && safeImageUrl(v.url) !== null && !/[\s,]/.test(v.url.trim())),
    )
    .map((v) => `${v.url.trim()} ${v.width}w`)
    .join(', ');
  return createElement('img', {
    src,
    // sizes go into HTML attributes: positive integers only, whatever the server sent
    width: isPositiveInteger(main.width) ? main.width : undefined,
    height: isPositiveInteger(main.height) ? main.height : undefined,
    // an empty alt from the server counts as none: the alt prop, then '' (decorative)
    alt: props.image?.alt || props.alt || '',
    srcSet: srcSet || undefined,
    sizes: srcSet ? props.sizes : undefined,
    className: props.className,
    loading: props.loading ?? 'lazy',
    decoding: 'async',
  });
}
