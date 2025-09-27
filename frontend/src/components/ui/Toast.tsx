"use client";

import { useEffect } from "react";

export default function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div className="fixed right-4 top-16 z-50 rounded-md bg-red-600 text-white shadow-lg px-4 py-2 text-sm">
      {message}
    </div>
  );
}
