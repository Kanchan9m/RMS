
import { AlertTriangle, ArrowRight, ShoppingBag, X } from "lucide-react";

const SwitchRestaurantModal = ({
  open,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">

      <div className="w-full max-w-md animate-[fadeIn_0.2s_ease-out] rounded-3xl bg-white p-6 shadow-2xl">

        {/* Header */}
        <div className="mb-5 flex items-start justify-between">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
            <AlertTriangle size={28} />
          </div>

          <button
            onClick={onCancel}
            className="rounded-full p-2 text-slate-400 transition hover:bg-gray-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <h2 className="text-2xl font-bold text-slate-900">
          Switch restaurant?
        </h2>

        <p className="mt-3 leading-relaxed text-slate-600">
          You can only order from one restaurant at a time.
            Your new selection will start a fresh cart.
        </p>

        {/* Information */}
        {/* <div className="mt-5 flex gap-3 rounded-2xl bg-orange-50 p-4">
          <ShoppingBag
            size={22}
            className="shrink-0 text-orange-600"
          />

          <p className="text-sm leading-relaxed text-orange-800">
            
          </p>
        </div> */}

        {/* Actions */}
        <div className="mt-7 flex flex-col gap-3">

          <button
            onClick={onConfirm}
            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600"
          >
            Clear cart & switch
            <ArrowRight size={18} />
          </button>

          <button
            onClick={onCancel}
            className="rounded-xl border border-gray-200 px-5 py-3 font-semibold text-slate-700 transition hover:bg-gray-50"
          >
            Keep my cart
          </button>
        </div>

      </div>
    </div>
  );
};

export default SwitchRestaurantModal;
