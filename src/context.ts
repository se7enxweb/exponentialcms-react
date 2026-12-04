'use client';

import { createContext, createElement, useContext, type ReactNode } from 'react';
import type { ExponentialClient } from '@exponentialcms/client';

const ClientContext = createContext<ExponentialClient | null>(null);

/**
 * Makes a client of `@exponentialcms/client` available to every hook and component below it. Put it once near the
 * root of the tree; nest another provider to use another client (another siteaccess, a visitor's token) in a part of
 * the tree.
 *
 * @param props - `client`: the client; `children`: the tree.
 *
 * @example
 * ```tsx
 * import { createClient } from '@exponentialcms/client';
 * import { ExponentialProvider } from '@exponentialcms/react';
 *
 * const site = createClient({ url: 'https://www.example.com', siteaccess: 'site' });
 *
 * export function App({ children }: { children: React.ReactNode }) {
 *   return <ExponentialProvider client={site}>{children}</ExponentialProvider>;
 * }
 * ```
 */
export function ExponentialProvider(props: { client: ExponentialClient; children?: ReactNode }): ReactNode {
  return createElement(ClientContext.Provider, { value: props.client }, props.children);
}

/**
 * The client of the nearest `ExponentialProvider`, for calls the hooks do not cover (a mutation on a button click,
 * `persisted()`, `subscribe()`).
 *
 * @throws Error when there is no `ExponentialProvider` above the component.
 *
 * @example
 * ```tsx
 * import { useExponentialClient } from '@exponentialcms/react';
 *
 * export function PublishButton({ id, version }: { id: number; version: number }) {
 *   const client = useExponentialClient();
 *   const publish = () => client.request('mutation ($id: Int!, $v: Int!) { publishDraft(id: $id, version: $v) { status } }', { id, v: version });
 *   return <button onClick={() => void publish()}>Publish</button>;
 * }
 * ```
 */
export function useExponentialClient(): ExponentialClient {
  const client = useContext(ClientContext);
  if (!client) {
    throw new Error('useExponentialClient needs an <ExponentialProvider client={...}> above it');
  }
  return client;
}
