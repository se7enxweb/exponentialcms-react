import { createElement, type ReactNode } from 'react';

/** An image address that is safe in src: http(s) or a path on the site; anything else (javascript:, data:) is not. */
export function safeImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  // eslint-disable-next-line no-control-regex -- control characters hide a scheme from naive checks
  const probe = trimmed.replace(/[\u0000-\u0020\u007f]+/g, '').toLowerCase();
  if (/^https?:\/\//.test(probe)) return trimmed;
  if (/^[a-z][a-z0-9+.-]*:/.test(probe) || probe.replace(/\\/g, '/').startsWith('//')) return null;
  return trimmed;
}

/** The fields of an Image (GraphQL) the component reads: ask for variations(aliases: [...]) and alt. */
export interface ImageValue {
  alt?: string | null;
  variations?: { alias: string; url: string | null; width: number | null; height: number | null }[];
}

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

/** An <img> of an image alias, with width and height, and a srcset of other aliases. */
export function ExpImage(props: ExpImageProps): ReactNode {
  const variations = props.image?.variations ?? [];
  const main = variations.find((v) => v.alias === props.alias);
  const src = safeImageUrl(main?.url);
  if (!main || src === null) {
    return null;
  }
  const srcSet = (props.srcSetAliases ?? [])
    .map((alias) => variations.find((v) => v.alias === alias))
    .filter((v): v is { alias: string; url: string; width: number; height: number | null } => Boolean(v?.url && v.width && safeImageUrl(v.url) !== null && !/[\s,]/.test(v.url.trim())))
    .map((v) => `${v.url} ${v.width}w`)
    .join(', ');
  return createElement('img', {
    src,
    width: main.width ?? undefined,
    height: main.height ?? undefined,
    alt: props.image?.alt ?? props.alt ?? '',
    srcSet: srcSet || undefined,
    sizes: srcSet ? props.sizes : undefined,
    className: props.className,
    loading: props.loading ?? 'lazy',
    decoding: 'async',
  });
}
