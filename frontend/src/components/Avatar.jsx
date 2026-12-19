import { useState } from 'react';

const css = `
  .fluidly-avatar {
    display: grid;
    place-items: center;
    overflow: hidden;
    border-radius: 50%;
    font-family: var(--font-heading, 'Cal Sans', system-ui, sans-serif);
    font-weight: 400;
    line-height: 1;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    user-select: none;
    flex-shrink: 0;
  }

  .fluidly-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Avatar({ name, src, alt, className = '', style }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(src) && !imgFailed;
  const initials = getInitials(name);

  return (
    <>
      <style href="fluidly-avatar" precedence="default">
        {css}
      </style>
      <div
        className={`fluidly-avatar ${className}`.trim()}
        style={style}
        role={showImage ? undefined : 'img'}
        aria-label={alt || (name ? `${name} avatar` : 'User avatar')}
      >
        {showImage ? (
          <img src={src} alt={alt || name || 'User avatar'} onError={() => setImgFailed(true)} />
        ) : (
          <span>{initials}</span>
        )}
      </div>
    </>
  );
}
