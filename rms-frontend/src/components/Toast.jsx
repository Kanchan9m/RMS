
import { useEffect } from "react";
import { CheckCircle, X } from "lucide-react";

export default function Toast({ message, onClose }) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className="fixed right-5 top-5 z-[9999] animate-toast-in">
      <div
        role="status"
        aria-live="polite"
        className="flex min-w-[320px] items-start gap-3 rounded-xl border border-green-200 bg-white p-4 shadow-xl"
      >
        <CheckCircle
          size={24}
          className="shrink-0 text-green-600"
        />

        <div className="flex-1">
          <p className="font-semibold text-slate-900">
            Success
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {message}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="text-slate-400 hover:text-slate-700"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
