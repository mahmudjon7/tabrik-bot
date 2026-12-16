import type { AnchorHTMLAttributes } from 'react';
import { navigate } from './router';

// next/link o'rnini bosadi
export default function Link({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (rest.target && rest.target !== '_self') return;
        if (new URL(href, location.href).origin !== location.origin) return;
        e.preventDefault();
        navigate(href);
      }}
    />
  );
}
