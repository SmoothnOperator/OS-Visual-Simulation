import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.'
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[OS-ArchLab ErrorBoundary]', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            background: 'var(--bg-base, #040918)',
            color: 'var(--text-primary, #f8fafc)',
            fontFamily: 'var(--font-sans, system-ui, sans-serif)'
          }}
        >
          <div
            style={{
              maxWidth: '520px',
              width: '100%',
              padding: '1.75rem',
              borderRadius: '12px',
              background: 'rgba(15, 23, 42, 0.92)',
              border: '1px solid rgba(239, 68, 68, 0.5)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)'
            }}
          >
            <h2 style={{ margin: '0 0 0.5rem 0', color: '#f87171', fontSize: '1.25rem' }}>
              Simulation Runtime Error
            </h2>
            <p style={{ margin: '0 0 1rem 0', color: '#cbd5e1', lineHeight: 1.5, fontSize: '0.92rem' }}>
              The visualizer encountered an unexpected error and was safely isolated.
            </p>
            <div
              style={{
                padding: '0.75rem',
                borderRadius: '6px',
                background: 'rgba(0, 0, 0, 0.45)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                fontFamily: 'var(--font-mono, monospace)',
                fontSize: '0.82rem',
                color: '#fca5a5',
                marginBottom: '1.25rem',
                wordBreak: 'break-word'
              }}
            >
              {this.state.errorMessage}
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={this.handleReset}
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: '6px',
                  border: '1px solid #38bdf8',
                  background: 'rgba(56, 189, 248, 0.16)',
                  color: '#38bdf8',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Try Recovering View
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: '6px',
                  border: '1px solid rgba(148, 163, 184, 0.35)',
                  background: 'transparent',
                  color: '#e2e8f0',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Reload Application
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
