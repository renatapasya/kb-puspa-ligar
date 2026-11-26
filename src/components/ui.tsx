"use client";
import { useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type SelectHTMLAttributes, type ReactNode } from "react";
export function Button({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={"button " + className} {...props} />;
}
export function Input({ id, label, error, defaultValue, onChange, ...props }: InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; error?: string }) {
  const [value, setValue] = useState(defaultValue ?? "");
  return <div className="field"><label htmlFor={id}>{label}</label>
    <input value={value} onChange={event => { setValue(event.target.value); onChange?.(event); }} id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={error ? id + "-error" : undefined} {...props} />
    {error && <span id={id + "-error"} className="field-error">{error}</span>}
  </div>;
}
export function Select({ id, label, children, defaultValue, onChange, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { id: string; label: string; children: ReactNode }) {
  const [value, setValue] = useState(defaultValue);
  return <div className="field"><label htmlFor={id}>{label}</label><select value={value} onChange={event => { setValue(event.target.value); onChange?.(event); }} id={id} name={id} {...props}>{children}</select></div>;
}
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={"card " + className}>{children}</section>;
}
export function Alert({ children, success = false }: { children: ReactNode; success?: boolean }) {
  return <div className={"alert " + (success ? "success" : "")} role="status">{children}</div>;
}
export function Badge({ children }: { children: ReactNode }) {
  return <span className="badge">{children}</span>;
}
