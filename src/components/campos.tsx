import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";

export const fieldLabel = "block text-[11px] font-medium uppercase tracking-wide mb-1.5 text-muted";

export const cajaCampo = (hasError?: boolean) =>
  `relative h-10 bg-background border rounded-lg flex items-center transition-all focus-within:ring-2 focus-within:ring-accent-gold/30 focus-within:border-accent-gold ${
    hasError ? "border-red-400 bg-red-500/[0.03]" : "border-border"
  }`;

export const inputCls =
  "w-full h-full bg-transparent border-none px-3 outline-none text-sm font-normal placeholder:text-muted text-foreground";

export const FieldError = ({ msg }: { msg?: string }) =>
  msg ? <p className="text-red-500 text-[11px] mt-1 font-medium">{msg}</p> : null;

export function Input({ hasError, className, ...props }: InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }) {
  return (
    <div className={cajaCampo(hasError)}>
      <input {...props} className={`${inputCls} [color-scheme:light] dark:[color-scheme:dark] ${className || ""}`} />
    </div>
  );
}

export function Select({ hasError, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }) {
  return (
    <div className={cajaCampo(hasError)}>
      <select {...props} className={`${inputCls} appearance-none cursor-pointer`}>
        {children}
      </select>
      <svg className="absolute right-3 w-3.5 h-3.5 pointer-events-none text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  );
}
