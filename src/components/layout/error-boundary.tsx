import { Component, type ReactNode } from 'react';

export type ErrorBoundaryProps = {
  /** Shown in place of the children after they throw while rendering. */
  fallback: ReactNode;
  /** When this value changes, a failed boundary tries its children again. */
  resetKey?: unknown;
  children: ReactNode;
};

type ErrorBoundaryState = { failed: boolean };

/**
 * Keeps a render error inside one region (a page, a content block) so the
 * rest of the app keeps working. React reports the error to the console.
 * Error boundaries must be class components; React has no hook for them.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true };
  }

  componentDidUpdate(previous: ErrorBoundaryProps) {
    if (this.state.failed && !Object.is(previous.resetKey, this.props.resetKey)) {
      this.setState({ failed: false });
    }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
