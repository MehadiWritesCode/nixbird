"use client";

import { useRef, useEffect } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import LocationSelector from "@/components/ui/LocationSelector";
import type { LocationState } from "@/hooks/useBangladeshLocation";
import type { NewAddressFormState } from "./CheckoutPage";
import {
  FieldInput,
  fieldLabelClass,
  fieldInputClass,
} from "../ui/CheckoutPageUi/FieldInput";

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
        fixed inset-0 z-50 bg-white overflow-y-auto
        sm:relative sm:inset-auto sm:z-auto sm:mt-6 sm:border-t sm:border-stone-100
      "
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 sm:border-none sm:px-0 sm:pt-5 sm:pb-2">
        <p className="text-[10px] tracking-[0.18em] uppercase text-stone-700 font-semibold flex items-center gap-2">
          <Plus className="w-3 h-3" strokeWidth={2.5} />
          New Address
        </p>
        <button
          onClick={onClose}
          className="text-stone-400 hover:text-stone-700 transition-colors p-1"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="px-5 pt-6 pb-10 sm:px-0 sm:pt-5 sm:pb-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
          <FieldInput
            label="Full Name *"
            placeholder="Recipient name"
            value={newAddressForm.full_name}
            onChange={(v) => setNewAddressForm((p) => ({ ...p, full_name: v }))}
            error={formErrors.full_name}
            onFocus={() => setFormErrors((p) => ({ ...p, full_name: "" }))}
          />
          <FieldInput
            label="Phone *"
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

        <div className="flex gap-3 pt-2">
          <button
            onClick={onSave}
            disabled={addressLoading}
            className="flex-1 bg-stone-900 hover:bg-black active:scale-[0.99] text-white text-[10px] tracking-[0.18em] uppercase py-4 transition-all duration-150 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {addressLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
            ) : (
              "Save Address"
            )}
          </button>
          <button
            onClick={onClose}
            className="px-5 border-b border-stone-300 text-[10px] tracking-[0.12em] uppercase text-stone-500 hover:text-stone-800 hover:border-stone-600 transition-all duration-150"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
