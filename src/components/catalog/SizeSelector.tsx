"use client";

import { useState } from "react";

interface SizeSelectorProps {
  sizes: string[];
}

export function SizeSelector({ sizes }: SizeSelectorProps) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap gap-2">
      {sizes.map((size) => (
        <button
          key={size}
          onClick={() => setSelected(selected === size ? null : size)}
          className={`min-w-[44px] h-10 px-3 text-sm border transition-colors ${
            selected === size
              ? "bg-[hsl(var(--foreground))] text-[hsl(var(--background))] border-[hsl(var(--foreground))]"
              : "border-[hsl(var(--border))] hover:border-[hsl(var(--foreground))] text-[hsl(var(--foreground))]"
          }`}
          aria-pressed={selected === size}
        >
          {size}
        </button>
      ))}
    </div>
  );
}
