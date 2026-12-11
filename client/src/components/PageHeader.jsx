// Title on the left, optional action (like an "Add" button) on the right.
// Wraps on small screens so nothing overflows.
export default function PageHeader({ title, action }) {
  return (
    <div className="page-header">
      <h1 className="page-header__title">{title}</h1>
      {action}
    </div>
  );
}
