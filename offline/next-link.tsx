import type { AnchorHTMLAttributes } from 'react';
import { toHash } from './router';

export default function Link({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a href={href.startsWith('/') ? toHash(href) : href} {...rest} />;
}
