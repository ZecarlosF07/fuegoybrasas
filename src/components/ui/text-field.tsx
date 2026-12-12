import type { TextFieldProps } from "./types/field";

export function TextField({ className = "", error, help, id, label, leading, ...props }: TextFieldProps) {
  const describedBy = [leading && `${id}-leading`, help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const input = <input {...props} id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy}
    className={`min-h-12 w-full rounded-field border border-brand-control-border bg-brand-surface px-4 py-3 text-base text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action disabled:cursor-not-allowed disabled:opacity-60 ${className}`} />;
  return (
    <div className="flex w-full flex-col gap-2">
      <label htmlFor={id} className="font-semibold">{label}</label>
      {leading ? <div className="relative">
        {input}
        <span id={`${id}-leading`} className="pointer-events-none absolute inset-y-0 start-4 flex items-center gap-2 text-sm font-semibold text-brand-muted">{leading}</span>
      </div> : input}
      {help && <p id={`${id}-help`} className="text-sm text-brand-muted">{help}</p>}
      {error && <p id={`${id}-error`} className="text-brand-danger">{error}</p>}
    </div>
  );
}
