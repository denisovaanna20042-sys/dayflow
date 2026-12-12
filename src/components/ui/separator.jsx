import { cn } from '@/lib/utils';

export function Separator({ className, orientation = 'horizontal', decorative = true, ...props }) {
  const isHorizontal = orientation === 'horizontal';
  return <div
    role={decorative ? undefined : 'separator'}
    aria-orientation={decorative ? undefined : orientation}
    data-orientation={orientation}
    className={cn('ui-separator', isHorizontal ? 'ui-separator-horizontal' : 'ui-separator-vertical', className)}
    {...props}
  />;
}
