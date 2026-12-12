import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

export const Checkbox = forwardRef(function Checkbox({ className, ...props }, ref) {
  return <input ref={ref} type="checkbox" className={cn('ui-checkbox', className)} {...props} />;
});
