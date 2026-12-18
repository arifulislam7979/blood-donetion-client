"use client";

import { ListFilter } from "lucide-react";
import { Label } from "@/components/ui/label";

export type StatusFilterOption<T extends string> = {
  value: T;
  label: string;
};

type StatusFilterProps<T extends string> = {
  id: string;
  label?: string;
  value: T;
  options: readonly StatusFilterOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
};

export function StatusFilter<T extends string>({
  id,
  label = "Status",
  value,
  options,
  onChange,
  disabled = false,
}: StatusFilterProps<T>) {
  return (
    <div className="flex items-center gap-2">
      <Label
        htmlFor={id}
        className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-stone-600"
      >
        <ListFilter className="size-3.5 text-stone-400" aria-hidden="true" />
        {label}
      </Label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value as T)}
        className="h-10 min-w-40 rounded-xl border border-stone-300 bg-white px-3 text-sm font-medium text-stone-900 outline-none transition focus:border-red-500 focus:ring-3 focus:ring-red-600/15 disabled:cursor-not-allowed disabled:bg-[#F3F2EC] disabled:text-stone-500"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
