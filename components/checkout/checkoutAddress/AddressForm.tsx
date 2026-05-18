"use client";

import { useRef, useEffect } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import LocationSelector from "@/components/ui/reusableUI/LocationSelector";
import type { LocationState } from "@/hooks/useBangladeshLocation";
import type { NewAddressFormState } from "../CheckoutPage";
import {
  FieldInput,
  fieldLabelClass,
  fieldInputClass,
} from "../../ui/CheckoutPageUi/FieldInput";

type Props = {
  newAddressForm: NewAddressFormState;
  setNewAddressForm: React.Dispatch<React.SetStateAction<NewAddressFormState>>;
  newLocation: LocationState;
  setNewLocation: (loc: LocationState) => void;
  formErrors: Record<string, string>;
  setFormErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  addressLoading: boolean;
  onSave: () => void;
  onClose: () => void;
};

export function AddressForm({
  newAddressForm,
  setNewAddressForm,
  newLocation,
  setNewLocation,
  formErrors,
  setFormErrors,
  addressLoading,
  onSave,
  onClose,
}: Props) {
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTimeout(
      () =>
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      80,
    );
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div
      ref={formRef}
      className="
        fixed inset-0 z-50 overflow-y-auto bg-white
        sm:relative sm:inset-auto sm:z-auto sm:mt-6 sm:border-t sm:border-zinc-100
      "
    >
      {/* Header — full width, no border radius */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100 sm:border-none sm:px-0 sm:pt-5 sm:pb-2">
        <p className="text-[10px] tracking-[0.2em] uppercase text-zinc-600 font-semibold flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-zinc-900 flex items-center justify-center">
            <Plus className="w-2.5 h-2.5 text-white" strokeWidth={2.5} />
          </span>
          New Address
        </p>
        <button
          onClick={onClose}
          className="text-zinc-400 hover:text-zinc-900 transition-colors p-1.5"
          aria-label="Close form"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      <div className="px-5 pt-6 pb-10 sm:px-0 sm:pt-5 sm:pb-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
          <FieldInput
            label="Full Name "
            placeholder="Recipient name"
            value={newAddressForm.full_name}
            onChange={(v) => setNewAddressForm((p) => ({ ...p, full_name: v }))}
            error={formErrors.full_name}
            onFocus={() => setFormErrors((p) => ({ ...p, full_name: "" }))}
          />
          <FieldInput
            label="Phone "
            placeholder="01XXXXXXXXX"
            value={newAddressForm.phone}
            onChange={(v) => setNewAddressForm((p) => ({ ...p, phone: v }))}
            error={formErrors.phone}
            onFocus={() => setFormErrors((p) => ({ ...p, phone: "" }))}
          />
        </div>

        <div className="pb-6">
          <label className={fieldLabelClass}>Label</label>
          <select
            value={newAddressForm.label}
            onChange={(e) =>
              setNewAddressForm((p) => ({
                ...p,
                label: e.target.value as "home" | "office" | "other",
              }))
            }
            className={fieldInputClass()}
          >
            <option value="home">Home</option>
            <option value="office">Office</option>
            <option value="other">Other</option>
          </select>
        </div>

        <LocationSelector
          onChange={setNewLocation}
          addressLineLabel="House / Road / Area *"
          addressLineValue={newAddressForm.address_line}
          onAddressLineChange={(v) => {
            setNewAddressForm((p) => ({ ...p, address_line: v }));
            setFormErrors((p) => ({ ...p, address_line: "" }));
          }}
          addressLineError={formErrors.address_line}
          addressLinePlaceholder="House no, Road, Block..."
        />

        {/* Buttons — full width, no radius on mobile */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={onSave}
            disabled={addressLoading}
            className="flex-1 bg-zinc-900 hover:bg-black text-white text-[10px] tracking-[0.2em] uppercase py-4 transition-all duration-200 disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {addressLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
            ) : (
              "Save Address"
            )}
          </button>
          <button
            onClick={onClose}
            className="px-5 text-[10px] tracking-[0.12em] uppercase text-zinc-400 hover:text-zinc-900 border border-zinc-200 hover:border-zinc-400 transition-all duration-200"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
