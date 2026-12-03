import type { ButtonHTMLAttributes, ReactNode } from 'react';

export const buttonVariants = ['primary', 'secondary', 'destructive'] as const;
export type ButtonVariant = (typeof buttonVariants)[number];

export type ButtonProps = {
  variant?: ButtonVariant;
  children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'style' | 'children'>;

export function Button({ variant = 'primary', type = 'button', children, ...rest }: ButtonProps) {
  return (
    <button type={type} className={`ds-button ds-button--${variant}`} {...rest}>
      {children}
    </button>
  );
}
