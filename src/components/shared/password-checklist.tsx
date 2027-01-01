"use client";

import { Check, Circle } from "lucide-react";

const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (value: string) => value.length >= 8 },
  { id: "upper", label: "1 uppercase letter (A-Z)", test: (value: string) => /[A-Z]/.test(value) },
  { id: "lower", label: "1 lowercase letter (a-z)", test: (value: string) => /[a-z]/.test(value) },
  { id: "digit", label: "1 number (0-9)", test: (value: string) => /\d/.test(value) },
  {
    id: "special",
    label: "1 special character (!@#$...)",
    test: (value: string) => /[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/~`]/.test(value),
  },
] as const;

export function PasswordChecklist({ password }: { password: string }) {
  const passedCount = PASSWORD_RULES.filter((rule) => rule.test(password)).length;
  const strengthLabel =
    passedCount <= 2 ? "Weak" : passedCount <= 4 ? "Moderate" : "Strong";
  const barColor =
    passedCount <= 2
      ? "bg-destructive"
      : passedCount <= 4
        ? "bg-amber-500"
        : "bg-emerald-500";

  return (
    <div className="space-y-2 rounded-md border border-border bg-muted/40 p-3 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-medium text-muted-foreground">Password strength</span>
        <span className="font-semibold text-foreground">{password ? strengthLabel : "Required"}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
        <div
          className={`h-full transition-all duration-200 ${barColor}`}
          style={{ width: `${(passedCount / PASSWORD_RULES.length) * 100}%` }}
        />
      </div>
      <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
        {PASSWORD_RULES.map((rule) => {
          const isMet = rule.test(password);
          return (
            <li
              key={rule.id}
              className={`flex items-center gap-1.5 ${
                isMet ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"
              }`}
            >
              {isMet ? (
                <Check className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Circle className="h-3 w-3 shrink-0" />
              )}
              <span>{rule.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
