import { createContext, createElement, useContext, type ReactNode } from 'react';
import type { ExponentialClient } from '@exponentialcms/client';

const ClientContext = createContext<ExponentialClient | null>(null);

/** Makes a client of @exponentialcms/client available to the hooks below it. */
export function ExponentialProvider(props: { client: ExponentialClient; children?: ReactNode }): ReactNode {
  return createElement(ClientContext.Provider, { value: props.client }, props.children);
}

/** The client of the nearest ExponentialProvider. */
export function useExponentialClient(): ExponentialClient {
  const client = useContext(ClientContext);
  if (!client) {
    throw new Error('useExponentialClient needs an <ExponentialProvider client={...}> above it');
  }
  return client;
}
