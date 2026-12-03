import { createElement, type ReactNode } from 'react';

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
  if (!main?.url) {
    return null;
  }
  const srcSet = (props.srcSetAliases ?? [])
    .map((alias) => variations.find((v) => v.alias === alias))
    .filter((v): v is { alias: string; url: string; width: number; height: number | null } => Boolean(v?.url && v.width))
    .map((v) => `${v.url} ${v.width}w`)
    .join(', ');
  return createElement('img', {
    src: main.url,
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
