import { type ReactNode } from "react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  fieldLabel: string;
  htmlFor?: string;
  hintText?: string;
  errorMessage?: string | null;
  className?: string;
  children: ReactNode;
}

export function FormField({
  fieldLabel,
  htmlFor,
  hintText,
  errorMessage,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={htmlFor}>{fieldLabel}</Label>
        {hintText && (
          <span className="text-xs font-medium text-muted-foreground">
            {hintText}
          </span>
        )}
      </div>
      {children}
      {errorMessage && (
        <p className="text-xs font-medium text-error">{errorMessage}</p>
      )}
    </div>
  );
}
