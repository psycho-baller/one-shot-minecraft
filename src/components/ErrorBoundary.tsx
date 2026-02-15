import { Component, ErrorInfo, ReactNode } from 'react';

/**
 * Props for the ErrorBoundary component.
 *
 * @property children - The child components to render when no error is present.
 * @property fallback - Optional custom fallback UI to render when an error occurs.
 *                      If not provided, a default fallback with a reload button is shown.
 */
export interface ErrorBoundaryProps {
  /** Child components to be wrapped by the error boundary. */
  children: ReactNode;
  /** Optional custom fallback UI to display when an error is caught. */
  fallback?: ReactNode;
}

/**
 * State for the ErrorBoundary component.
 *
 * @property hasError - Whether an error has been caught by this boundary.
 */
interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Error boundary component for graceful error handling in React applications.
 *
 * Error boundaries are React components that catch JavaScript errors anywhere
 * in their child component tree, log those errors, and display a fallback UI
 * instead of the component tree that crashed. They catch errors during rendering,
 * in lifecycle methods, and in constructors of the whole tree below them.
 *
 * **Important:** Error boundaries must be class components because React's
 * error boundary lifecycle methods (getDerivedStateFromError and componentDidCatch)
 * are only available to class components. This is the only class component
 * permitted in the codebase for this reason.
 *
 * @example
 * ```tsx
 * <ErrorBoundary fallback={<div>Something went wrong</div>}>
 *   <MyComponent />
 * </ErrorBoundary>
 * ```
 *
 * @example
 * ```tsx
 * // With default fallback
 * <ErrorBoundary>
 *   <MyComponent />
 * </ErrorBoundary>
 * ```
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  /**
   * Creates an instance of ErrorBoundary.
   *
   * @param props - The component props containing children and optional fallback.
   */
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  /**
   * Static lifecycle method called when an error is thrown in a descendant component.
   *
   * Updates the state to trigger a re-render with the fallback UI.
   *
   * @param _error - The error that was thrown (unused but required by React API).
   * @returns New state object with hasError set to true.
   */
  static getDerivedStateFromError(_error: Error): ErrorBoundaryState {
    return { hasError: true };
  }

  /**
   * Lifecycle method called after an error has been thrown by a descendant component.
   *
   * Used for logging error information to the console for debugging purposes.
   * This method is called during the "commit" phase, so side-effects are permitted.
   *
   * @param error - The error that was thrown.
   * @param errorInfo - An object with componentStack key containing information about
   *                    which component in the tree threw the error.
   */
  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Error caught by ErrorBoundary:', error);
    console.error('Component stack:', errorInfo.componentStack);
  }

  /**
   * Renders either the fallback UI (when an error occurred) or the children.
   *
   * @returns The fallback UI if an error was caught, otherwise the children.
   */
  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) {
        return this.props.fallback;
      }
      return <DefaultFallback />;
    }

    return this.props.children;
  }
}

/**
 * Default fallback component rendered when an error is caught.
 *
 * Displays an error message and a reload button that allows users to
 * refresh the page to recover from the error state.
 *
 * @returns A React element containing the error message and reload button.
 */
function DefaultFallback(): React.ReactElement {
  const handleReload = (): void => {
    window.location.reload();
  };

  return (
    <div style={containerStyle}>
      <div style={contentStyle}>
        <h1 style={titleStyle}>Something went wrong</h1>
        <p style={messageStyle}>
          An unexpected error occurred. Please try reloading the page.
        </p>
        <button style={buttonStyle} onClick={handleReload}>
          Reload Page
        </button>
      </div>
    </div>
  );
}

/**
 * Style for the error container.
 * Centers content both horizontally and vertically.
 */
const containerStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#1a1a2e',
  color: '#ffffff',
  fontFamily: 'system-ui, -apple-system, sans-serif',
};

/**
 * Style for the content container.
 */
const contentStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '40px',
  borderRadius: '8px',
  backgroundColor: '#16213e',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
  maxWidth: '400px',
};

/**
 * Style for the error title.
 */
const titleStyle: React.CSSProperties = {
  margin: '0 0 16px 0',
  fontSize: '24px',
  fontWeight: 'bold',
  color: '#e94560',
};

/**
 * Style for the error message text.
 */
const messageStyle: React.CSSProperties = {
  margin: '0 0 24px 0',
  fontSize: '16px',
  color: '#a0a0a0',
  lineHeight: '1.5',
};

/**
 * Style for the reload button.
 */
const buttonStyle: React.CSSProperties = {
  padding: '12px 24px',
  fontSize: '16px',
  fontWeight: 'bold',
  color: '#ffffff',
  backgroundColor: '#e94560',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  transition: 'background-color 0.2s ease',
};
