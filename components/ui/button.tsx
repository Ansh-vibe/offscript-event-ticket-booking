import type { ButtonHTMLAttributes } from 'react';

type ButtonVariant = 'primary' | 'accent' | 'outline' | 'danger' | 'ghost';
type ButtonSize = 'md' | 'lg';

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

const baseClass =
  'inline-flex items-center justify-center gap-2 rounded-full border font-semibold transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0';

const variantClass: Record<ButtonVariant, string> = {
  primary: 'btn-gradient border-transparent text-white',
  accent: 'btn-gradient border-transparent text-white',
  outline: 'border-violet/30 bg-white text-violet-dark shadow-sm hover:border-violet hover:bg-lavender',
  danger: 'border-danger bg-danger text-white shadow-[0_12px_28px_rgb(220_38_38/0.24)] hover:bg-red-700',
  ghost: 'border-transparent bg-transparent text-violet-dark underline-offset-4 hover:bg-lavender hover:no-underline',
};

const sizeClass: Record<ButtonSize, string> = {
  md: 'min-h-11 px-5 text-sm',
  lg: 'min-h-12 px-7 text-base',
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
