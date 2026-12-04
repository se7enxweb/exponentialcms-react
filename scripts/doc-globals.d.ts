// Ambient names the documentation's code blocks may use without setting them up first (scripts/check-doc-blocks.mjs
// type-checks every block with this file). Each stands for something your own application has.
import type { ExponentialClient } from '@exponentialcms/client';
import type { ReactNode } from 'react';
import type { ImageValue } from '@exponentialcms/react';

declare global {
  /** A client of your site, as `createClient({ url, siteaccess })` makes it. */
  const client: ExponentialClient;
  /** The address of your site, `https://www.example.com`. */
  const url: string;
  /** A component of your application that shows an embedded object by its id. */
  function EmbeddedObject(props: { id: number | undefined }): ReactNode;
  /**
   * The shape of the article the README's quick start reads (its component is also named Article: the type and the
   * value live in different namespaces, so this global type is what the block's `Article | null` means).
   */
  interface Article {
    name: string;
    image: ImageValue | null;
    body: { xml: string };
  }
  /** A link component of your router (Next.js Link, React Router Link). */
  function RouterLink(props: { href: string; children?: ReactNode }): ReactNode;
}

export {};
