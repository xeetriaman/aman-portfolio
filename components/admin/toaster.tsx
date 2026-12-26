"use client";

import { useEffect, useState, useTransition } from "react";

type Toast = { message: string; undo?: () => Promise<unknown> };
const EVENT = "admin-toast";

/** Show a short confirmation, with Undo when the change can be reversed. */
export function toast(detail: Toast) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail }));
}

export function Toaster() {
  const [current, setCurrent] = useState<Toast | null>(null);
  const [undoing, startUndo] = useTransition();

  useEffect(() => {
    const show = (e: Event) => setCurrent((e as CustomEvent<Toast>).detail);
    window.addEventListener(EVENT, show);
    return () => window.removeEventListener(EVENT, show);
  }, []);

  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => setCurrent(null), 7000);
    return () => clearTimeout(timer);
  }, [current]);

  function undo() {
    startUndo(async () => {
      try {
        await current?.undo?.();
        setCurrent({ message: "Change undone." });
      } catch {
        setCurrent({ message: "Couldn't undo. Change the status by hand." });
      }
    });
  }

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center lg:left-60">
      {current && (
        <p className="pointer-events-auto flex items-center gap-4 rounded-md bg-foreground px-4 py-3 text-sm text-background shadow-lg">
          {current.message}
          {current.undo && (
            <button type="button" onClick={undo} disabled={undoing} className="font-semibold underline underline-offset-4 disabled:opacity-60">
              Undo
            </button>
          )}
        </p>
      )}
    </div>
  );
}
