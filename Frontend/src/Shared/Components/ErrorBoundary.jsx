
import React, { useEffect } from 'react';
import {
  useRouteError,
  useNavigate,
  isRouteErrorResponse,
} from 'react-router-dom';
import { IconBook } from './Icons';

/**
 * Returns professional, user-friendly messages for route errors.
 */
const getRouteErrorMessage = (error) => {
  if (isRouteErrorResponse(error)) {
    switch (error.status) {
      case 404:
        return {
          title: 'Page Not Found',
          message:
            'The page you are looking for may have been moved, removed, or does not exist.',
        };

      case 401:
        return {
          title: 'Authentication Required',
          message:
            'Please sign in to access this section.',
        };

      case 403:
        return {
          title: 'Access Restricted',
          message:
            'You do not have permission to access this section.',
        };

      case 500:
        return {
          title: 'Server Error',
          message:
            'We are experiencing a technical issue. Please try again in a few moments.',
        };

      default:
        return {
          title: 'Unable to Load This Page',
          message:
            'We encountered an unexpected issue while loading this page. Please try again or return to the home page.',
        };
    }
  }

  return {
    title: 'Unable to Load This Page',
    message:
      'We encountered an unexpected issue while loading this page. Please try again or return to the home page.',
  };
};

/**
 * Route-level error component for React Router.
 */
export const RouteError = () => {
  const error = useRouteError();
  const navigate = useNavigate();

  const { title, message } = getRouteErrorMessage(error);

  useEffect(() => {
    console.error('ShabadSetu route error:', error);
  }, [error]);

  const handleReload = () => {
    window.location.reload();
  };

  const handleGoHome = () => {
    navigate('/', { replace: true });
  };

  return (
    <main
      role="alert"
      aria-live="assertive"
      style={{
        minHeight: '70vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-6)',
        backgroundColor: 'var(--color-bg)',
      }}
    >
      <section
        className="panel"
        style={{
          maxWidth: '560px',
          width: '100%',
          textAlign: 'center',
          padding: 'var(--space-8) var(--space-6)',
          borderTop: '4px solid var(--color-accent)',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: 'rgba(196, 154, 85, 0.15)',
            color: 'var(--color-accent)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 'var(--space-4)',
          }}
        >
          <IconBook size={28} />
        </div>

        <h2
          style={{
            fontSize: '1.4rem',
            color: 'var(--color-primary)',
            marginBottom: '0.5rem',
          }}
        >
          {title}
        </h2>

        <p
          style={{
            color: 'var(--color-text-secondary)',
            fontSize: '0.925rem',
            marginBottom: 'var(--space-6)',
            lineHeight: 1.6,
          }}
        >
          {message}
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            justifyContent: 'center',
          }}
        >
          <button
            type="button"
            onClick={handleReload}
            className="btn btn-secondary"
          >
            Reload Page
          </button>

          <button
            type="button"
            onClick={handleGoHome}
            className="btn btn-primary"
          >
            Return Home
          </button>
        </div>
      </section>
    </main>
  );
};

/**
 * Component-level React Error Boundary.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ShabadSetu component error:', {
      error,
      componentStack: errorInfo.componentStack,
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
    });

    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return typeof this.props.fallback === 'function'
          ? this.props.fallback({
              error: this.state.error,
              reset: this.handleReset,
            })
          : this.props.fallback;
      }

      return (
        <main
          role="alert"
          aria-live="assertive"
          className="panel"
          style={{
            margin: 'var(--space-6) auto',
            maxWidth: '600px',
            textAlign: 'center',
            padding: 'var(--space-6)',
            borderLeft: '4px solid var(--color-accent)',
          }}
        >
          <h3
            style={{
              color: 'var(--color-primary)',
              marginBottom: '0.5rem',
            }}
          >
            Unable to Display This Content
          </h3>

          <p
            style={{
              color: 'var(--color-text-secondary)',
              fontSize: '0.9rem',
              marginBottom: '1rem',
              lineHeight: 1.6,
            }}
          >
            We encountered an unexpected issue while displaying this
            content. Please try again.
          </p>

          <button
            type="button"
            onClick={this.handleReset}
            className="btn btn-secondary btn-sm"
          >
            Try Again
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
