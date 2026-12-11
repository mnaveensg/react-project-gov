import { Link } from 'react-router-dom';

// Pass `to` to render a router link that looks like a button,
// otherwise it's a normal <button>. `isLoading` disables it so users can't submit twice.
export default function Button({
  children,
  to,
  variant = 'primary',
  type = 'button',
  isLoading = false,
  disabled = false,
  ...rest
}) {
  const className = `btn btn--${variant}`;

  if (to) {
    return (
      <Link to={to} className={className} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={className}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...rest}
    >
      {children}
    </button>
  );
}
