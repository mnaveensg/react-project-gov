import Alert from './Alert.jsx';
import Button from './Button.jsx';
import Loader from './Loader.jsx';

// Shows a spinner while loading, an error + retry button on failure,
// and the children (the real content) once data is there.
export default function AsyncContent({ isLoading, error, onRetry, children }) {
  if (isLoading) return <Loader />;

  if (error) {
    return (
      <div className="stack">
        <Alert type="error">{error}</Alert>
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  return children;
}
