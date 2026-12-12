import type { ButtonHTMLAttributes } from 'react';

type ButtonVariant = 'primary' | 'accent' | 'outline' | 'danger' | 'ghost';
type ButtonSize = 'md' | 'lg';

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

const baseClass =
  'inline-flex items-center justify-center gap-2 rounded-card border font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50';

const variantClass: Record<ButtonVariant, string> = {
  primary: 'border-cobalt bg-cobalt text-surface hover:border-ink hover:bg-ink',
  accent: 'border-citron bg-citron text-ink hover:border-ink hover:bg-ink hover:text-citron',
  outline: 'border-ink bg-transparent text-ink hover:bg-ink hover:text-background',
  danger: 'border-danger bg-danger text-surface hover:border-ink hover:bg-ink',
  ghost: 'border-transparent bg-transparent text-ink underline-offset-4 hover:underline',
};

const sizeClass: Record<ButtonSize, string> = {
  md: 'min-h-11 px-4 text-sm',
  lg: 'min-h-12 px-6 text-base',
};

// Exposed so links can share button styling without nesting interactive elements.
export function buttonClass({ variant = 'primary', size = 'md', className = '' }: ButtonStyleOptions = {}): string {
  return [baseClass, variantClass[variant], sizeClass[size], className].join(' ');
}

export function Button({
  variant,
  size,
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyleOptions) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />;
}
