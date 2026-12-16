import { useId, type InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function Input({ label, error, className = "", ...props }: InputProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`min-h-12 rounded-lg border-2 border-mist bg-white px-4 text-base aria-invalid:border-due ${className}`.trim()}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-sm text-due-text">
          {error}
        </p>
      )}
    </div>
  );
}
