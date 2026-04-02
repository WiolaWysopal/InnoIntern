'use client';

import { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary';
}

export default function Button({
  children,
  variant = 'primary',
  ...props
}: ButtonProps) {
  const className =
    variant === 'primary' ? 'button button-primary' : 'button button-secondary';

  return (
    <button className={className} {...props}>
      {children}
    </button>
  );
}
