import { SOCIAL_LINKS } from '@/lib/constants';
import { cn } from '@/lib/utils';

import { SOCIAL_ICONS } from './Icons';

export function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={cn('flex items-center gap-1', className)}>
      {SOCIAL_LINKS.map(({ id, label, href }) => {
        const Icon = SOCIAL_ICONS[id];
        const external = href.startsWith('http');
        return (
          <li key={id}>
            <a
              href={href}
              aria-label={label}
              {...(external && {
                target: '_blank',
                rel: 'noopener noreferrer',
              })}
              className="text-muted hover:text-foreground flex h-11 w-11 items-center justify-center rounded-lg transition-colors"
            >
              <Icon className="h-5 w-5" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
