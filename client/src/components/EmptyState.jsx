import Button from './Button.jsx';

// The big empty card from the design: message + a button to add the first item.
export default function EmptyState({ message, actionLabel, actionTo }) {
  return (
    <div className="card empty-state">
      <p className="empty-state__message">{message}</p>
      <Button to={actionTo}>+ {actionLabel}</Button>
    </div>
  );
}
