import { useEffect, useState } from "react";
import { Toast } from "./toast";

let toastIdCounter = 0;
const toasts: Map<string, { id: string; title?: string; description?: string; variant?: "default" | "destructive" }> = new Map();
const listeners = new Set<() => void>();

export function toast({ title, description, variant }: { title?: string; description?: string; variant?: "default" | "destructive" }) {
  const id = `toast-${toastIdCounter++}`;
  toasts.set(id, { id, title, description, variant });
  setTimeout(() => {
    toasts.delete(id);
    listeners.forEach(listener => listener());
  }, 3000);
  listeners.forEach(listener => listener());
  return id;
}

export function Toaster() {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const listener = () => forceUpdate(n => n + 1);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return (
    <div className="fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]">
      {Array.from(toasts.values()).map((toast) => (
        <Toast key={toast.id} {...toast} />
      ))}
    </div>
  );
}


