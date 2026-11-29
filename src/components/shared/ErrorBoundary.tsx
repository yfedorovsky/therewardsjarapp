import { Component, type ErrorInfo, type ReactNode } from 'react';
import FullScreenMessage from './FullScreenMessage';

interface State {
  failed: boolean;
}

/** Last line of defence: a render crash shows a way out instead of a blank screen. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Reward Jar] Render error:', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <FullScreenMessage
        icon={'\u{1FAE0}'}
        title="Something went wrong"
        hint="Your stars are safe. Reloading usually fixes it."
        actionLabel="Reload"
        onAction={() => window.location.reload()}
      />
    );
  }
}
