import { ReactNode } from "react";

type FormFieldRowProps = {
  label: string;
  htmlFor?: string;
  helper?: string;
  children: ReactNode;
  className?: string;
};

export function FormFieldRow({
  label,
  htmlFor,
  helper,
  children,
  className = "",
}: FormFieldRowProps) {
  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-[11rem_1fr] gap-x-4 gap-y-1 items-start sm:items-center ${className}`}
    >
      <div className="sm:pt-0">
        <label htmlFor={htmlFor} className="font-medium text-sm">
          {label}
        </label>
        {helper && (
          <p className="text-xs text-base-content/60 mt-0.5">{helper}</p>
        )}
      </div>
      <div>{children}</div>
    </div>
  );
}
