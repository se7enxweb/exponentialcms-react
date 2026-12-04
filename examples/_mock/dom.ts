/**
 * A react-dom client root on the DOM of happy-dom, so effects (and with them useQuery) run in Node. Part of the
 * examples, not of the package; in a browser use react-dom's createRoot directly.
 */
import { act, type ReactNode } from 'react';

export interface TestRoot {
  render(node: ReactNode): Promise<void>;
  unmount(): Promise<void>;
  html(): string;
  /** The element the tree renders into (not attached to the document: query it, not document). */
  container: HTMLElement;
}

export async function createTestRoot(): Promise<TestRoot> {
  const { GlobalRegistrator } = await import('@happy-dom/global-registrator');
  if (!GlobalRegistrator.isRegistered) GlobalRegistrator.register();
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const { createRoot } = await import('react-dom/client');
  const container = document.createElement('div');
  const root = createRoot(container);
  return {
    render: (node) => act(async () => root.render(node)),
    unmount: () => act(async () => root.unmount()),
    html: () => container.innerHTML,
    container,
  };
}

/** Waits until pending promises (a mock answer) settled and React applied the state. */
export function settle(): Promise<void> {
  return act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
}
