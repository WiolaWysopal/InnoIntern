'use client';

import { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export default function Input({ label, error, ...props }: InputProps) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input className="form-input" {...props} />
      {error ? <p className="error-text">{error}</p> : null}
    </div>
  );
}
