import { Component, type ErrorInfo, type ReactNode } from 'react';
import { BrandMark } from './BrandMark';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ASTRATLAS ErrorBoundary caught error:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-fallback-shell" role="alert">
          <div className="error-fallback-card glass-panel">
            <div className="brand-icon" aria-hidden="true">
              <BrandMark size={24} />
            </div>
            <h1 className="brand-title">ASTRATLAS</h1>
            <p className="error-fallback-msg">
              The observatory dome encountered an interruption: {this.state.message}
            </p>
            <button
              type="button"
              className="obs-btn primary"
              onClick={this.handleReload}
            >
              Reload Observatory
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
