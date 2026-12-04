# Authentication

**What this is.** How components sign in: through the client you give the provider. `@exponentialcms/react` itself
sends no credentials and stores none. **When to use it.** Reading content the anonymous role may not read, or
letting signed-in visitors act.

Quick example, a client per visitor, provided to the signed-in part of the tree:

```tsx
import { bearerToken, createClient } from '@exponentialcms/client';
import { ExponentialProvider } from '@exponentialcms/react';
import { useMemo, type ReactNode } from 'react';

const site = createClient({ url: 'https://www.example.com', siteaccess: 'site' });

export function SignedIn({ token, children }: { token: string; children: ReactNode }) {
  const client = useMemo(() => site.with({ auth: bearerToken(token) }), [token]);
  return <ExponentialProvider client={client}>{children}</ExponentialProvider>;
}
```

## Where credentials may live

| Where the component renders | Credential | How |
|---|---|---|
| the browser, public pages | none (anonymous) | `createClient({ url })` |
| the browser, a signed-in visitor | the visitor's OAuth token | `bearerToken(() => currentToken, refresh)` |
| the browser, over the anonymous rate limit | a public read key | `apiKey('expk_...')` of a key made with `--public` |
| the server (RSC, SSR, loaders) | a personal API key or the visitor's token | `apiKey(process.env.EXPONENTIAL_API_KEY)` |

**Never** create a client with a personal API key in code that is bundled for the browser: every visitor can read
it. In Next.js, a variable prefixed `NEXT_PUBLIC_` (or `VITE_` in Vite) is bundled; keep keys in unprefixed
variables read only on the server.

## Keeping the client stable

`useQuery` restarts when the client object changes. When the client depends on a token, create it with `useMemo`
keyed by the token (above), or use `bearerToken` with a **function** that reads the current token, so one client
serves every token refresh:

```tsx
import { bearerToken, createClient } from '@exponentialcms/client';

declare const auth: { token(): string; refresh(): Promise<boolean> };
export const member = createClient({ url: 'https://www.example.com', auth: bearerToken(() => auth.token(), () => auth.refresh()) });
```

## Signing out

Render the anonymous provider again (or remove the signed-in subtree). Data fetched with the old token stays in the
state of mounted `useQuery` hooks until they refetch: change a `key` on the subtree to drop it.

## What the server checks

Each query runs with the policies of the user the credential belongs to; content that user may not read is `null`.
Mutations need a user (or a key with `graphql:write`) whose policies allow the change. See
[exponential-background.md](exponential-background.md#signing-in-anonymous-keys-tokens).
