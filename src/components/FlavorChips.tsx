"use client";
import { useState } from "react";

/* ─── Chip rasa: tampil 4 pertama, sisanya dilipat jadi "+N rasa" ─── */
const MAX_FLAVOR_CHIPS = 4;

export default function FlavorChips({ flavors }: { flavors: string[] }) {
  const [open, setOpen] = useState(false);
  if (flavors.length === 0) return null;

  const visible = open ? flavors : flavors.slice(0, MAX_FLAVOR_CHIPS);
  const hidden = flavors.length - MAX_FLAVOR_CHIPS;

  return (
    <ul className="mt-1.5 flex flex-wrap gap-1" aria-label="Pilihan rasa">
      {visible.map((flavor) => (
        <li
          key={flavor}
          className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] leading-4 text-gray-600"
        >
          {flavor}
        </li>
      ))}
      {hidden > 0 && (
        <li>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="rounded-full border border-emerald-200 px-2 py-0.5 text-[11px] font-medium leading-4 text-emerald-700 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-500"
          >
            {open ? "Ringkas" : `+${hidden} rasa`}
          </button>
        </li>
      )}
    </ul>
  );
}
