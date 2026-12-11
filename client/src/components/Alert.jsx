// type = 'error' | 'success' | 'info'. Errors are announced right away by screen readers.
export default function Alert({ type = 'info', children }) {
  return (
    <div className={`alert alert--${type}`} role={type === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
