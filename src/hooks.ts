import { useCallback, useEffect, useRef, useState } from 'react';
import type { ClientResult, ExponentialError, TypedDocument } from '@exponentialcms/client';
import { useExponentialClient } from './context.js';

export interface QueryState<TData> {
  data: TData | undefined;
  /** The whole result: cache tags, schema hash, request id. */
  result: ClientResult<TData> | undefined;
  error: ExponentialError | Error | undefined;
  loading: boolean;
  /** Runs the query again. */
  refetch: () => void;
}

export interface QueryOptions {
  /** Do not run the query (yet). */
  skip?: boolean;
}

/**
 * Runs a query in the browser and follows its variables: a new request when they change, the old one aborted. For
 * pages rendered on the server, call the client in the server component instead.
 */
export function useQuery<TData = unknown, TVariables extends Record<string, unknown> = Record<string, unknown>>(
  document: TypedDocument<TData, TVariables> | string,
  variables?: TVariables,
  options: QueryOptions = {},
): QueryState<TData> {
  const client = useExponentialClient();
  const key = JSON.stringify(variables ?? null);
  const [state, setState] = useState<Omit<QueryState<TData>, 'refetch'>>({ data: undefined, result: undefined, error: undefined, loading: !options.skip });
  const [run, setRun] = useState(0);
  const variablesRef = useRef(variables);
  variablesRef.current = variables;
  useEffect(() => {
    if (options.skip) {
      setState((s) => ({ ...s, loading: false }));
      return undefined;
    }
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: undefined }));
    client.execute<TData, TVariables>(document, variablesRef.current, { signal: controller.signal }).then(
      (result) => {
        if (!controller.signal.aborted) {
          setState({ data: result.data, result, error: undefined, loading: false });
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState((s) => ({ ...s, error: error instanceof Error ? error : new Error(String(error)), loading: false }));
        }
      },
    );
    return () => controller.abort();
  }, [client, document, key, options.skip, run]);
  const refetch = useCallback(() => setRun((n) => n + 1), []);
  return { ...state, refetch };
}
