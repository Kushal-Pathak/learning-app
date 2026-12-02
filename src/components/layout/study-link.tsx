import type { ComponentPropsWithoutRef } from 'react';
import type { Navigate } from './types';

type Props = ComponentPropsWithoutRef<'a'> & {
  href: string;
  navigate?: Navigate;
  onFollow?: () => void;
};

/** Preserve native link semantics, including opening in a new tab. */
export function StudyLink({ href, navigate, onFollow, onClick, ...props }: Props) {
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
            event.ctrlKey || event.shiftKey || event.altKey ||
            (props.target && props.target !== '_self') || props.download != null) return;
        onFollow?.();
        if (navigate) {
          event.preventDefault();
          navigate(href);
        }
      }}
    />
  );
}
