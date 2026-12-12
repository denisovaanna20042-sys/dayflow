import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

const variants = {
  primary: 'ui-button-primary',
  secondary: 'ui-button-secondary',
  ghost: 'ui-button-ghost',
  date: 'ui-button-date',
  task: 'ui-button-task',
};

export const Button = forwardRef(function Button({ className, variant = 'secondary', type = 'button', ...props }, ref) {
  return <button ref={ref} type={type} className={cn('ui-button', variants[variant] || variants.secondary, className)} {...props} />;
});
