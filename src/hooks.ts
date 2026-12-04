'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ClientResult, ExponentialError, TypedDocument } from '@exponentialcms/client';
import { useExponentialClient } from './context.js';

/**
 * What `useQuery` returns: the data, the whole client result (cache tags, schema hash, request id), the error,
 * whether a request is running, and `refetch()`.
 *
 * @example
 * ```tsx
 * import { useQuery, type QueryState } from '@exponentialcms/react';
 *
 * type Data = { siteaccess: { name: string } };
 * export function SiteName() {
 *   const state: QueryState<Data> = useQuery<Data>('{ siteaccess { name } }');
 *   if (state.error) return <p>Failed (request {state.result?.requestId ?? '-'})</p>;
 *   return <p>{state.loading ? 'Loading' : state.data?.siteaccess.name}</p>;
 * }
 * ```
 */
export interface QueryState<TData> {
  data: TData | undefined;
  /** The whole result: cache tags, schema hash, request id. */
  result: ClientResult<TData> | undefined;
  error: ExponentialError | Error | undefined;
  loading: boolean;
  /** Runs the query again. */
  refetch: () => void;
}

/**
 * Options of `useQuery`. `skip: true` does not run the query (yet) and keeps the last data.
 *
 * @example
 * ```tsx
 * import { useQuery } from '@exponentialcms/react';
 *
 * export function Search({ text }: { text: string }) {
 *   const { data } = useQuery<{ search: { totalCount: number } }>(
 *     'query ($text: String) { search(text: $text) { totalCount } }',
 *     { text },
 *     { skip: text.length < 3 },
 *   );
 *   return <p>{data?.search.totalCount ?? 0} results</p>;
 * }
 * ```
 */
export interface QueryOptions {
  /** Do not run the query (yet). */
  skip?: boolean;
  /**
   * The component the devtools show this query under: sent as `meta: { component }` of the request, which only
   * middleware sees (never the server). Default: none. `useQuery(Article, { alias }, { devtoolsLabel: 'Title' })`
   */
  devtoolsLabel?: string;
}

/**
 * Runs a query in the browser and follows its variables: a new request when they change (compared by their JSON),
 * the old one aborted. While a new answer loads, `data` and `result` keep the previous answer and `loading` is true,
 * so a list does not flash empty. Errors are kept in `error`, never thrown. Effects do not run on the server: for
 * server rendering, call the client directly (in a server component, a loader, `getServerSideProps`).
 *
 * @param document - The query (a `gql` document or a string). A mutation is sent as one too, but use the client for those.
 * @param variables - Plain JSON values; a change of their JSON starts a new request.
 * @param options - `skip`.
 * @returns See {@link QueryState}.
 *
 * @example
 * ```tsx
 * import { gql } from '@exponentialcms/client';
 * import { useQuery } from '@exponentialcms/react';
 *
 * const Article = gql<{ node: { name: string } | null }, { alias: string }>`
 *   query Article($alias: String) { node(urlAlias: $alias) { name } }
 * `;
 *
 * export function Title({ alias }: { alias: string }) {
 *   const { data, loading, error, refetch } = useQuery(Article, { alias });
 *   if (error) return <button onClick={refetch}>Try again</button>;
 *   if (loading && !data) return <p>Loading</p>;
 *   return <h1>{data?.node?.name ?? 'Not found'}</h1>;
 * }
 * ```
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
  useEffect(() => {
    if (options.skip) {
      setState((s) => ({ ...s, loading: false }));
      return undefined;
    }
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: undefined }));
    // the variables come from their key: the effect runs when they change, not when an equal object is passed
    const current = key === 'null' ? undefined : (JSON.parse(key) as TVariables);
    const label = options.devtoolsLabel;
    client.execute<TData, TVariables>(document, current, { signal: controller.signal, ...(label ? { meta: { component: label } } : {}) }).then(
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
  }, [client, document, key, options.skip, options.devtoolsLabel, run]);
  const refetch = useCallback(() => setRun((n) => n + 1), []);
  return { ...state, refetch };
}
