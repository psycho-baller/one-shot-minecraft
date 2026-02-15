declare module 'react-dom/client' {
  import { Container } from 'react-dom';

  export interface Root {
    render(children: React.ReactNode): void;
    unmount(): void;
  }

  export function createRoot(container: Container, options?: RootOptions): Root;

  export interface RootOptions {
    onRecoverableError?: (error: unknown) => void;
    identifierPrefix?: string;
    onCaughtError?: (error: unknown) => void;
    onUncaughtError?: (error: unknown) => void;
  }

  export function hydrateRoot(container: Container, children: React.ReactNode, options?: RootOptions): Root;
}
