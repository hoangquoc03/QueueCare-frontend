"use client";

import { Search } from "lucide-react";
import { useId } from "react";

type SearchInputProps = {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
  className?: string;
};

export function SearchInput({
  id,
  label,
  value,
  onChange,
  placeholder = "Tìm kiếm...",
  maxLength,
  disabled = false,
  className = "",
}: SearchInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <label className={`relative flex h-11 min-w-0 items-center ${className}`}>
      <span className="sr-only">{label}</span>
      <Search
        aria-hidden="true"
        size={17}
        className="pointer-events-none absolute left-3 text-[#617780]"
      />
      <input
        id={inputId}
        type="search"
        aria-label={label}
        maxLength={maxLength}
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-xl border border-[#DCE8E8] bg-[#F8FBFB] pl-9 pr-3 text-sm text-[#263B45] outline-none transition placeholder:text-[#82949A] focus:border-[#397B8C] focus:bg-white focus:ring-2 focus:ring-[#397B8C]/10 disabled:cursor-not-allowed disabled:opacity-60"
      />
    </label>
  );
}
