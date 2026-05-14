"use client";

import { MapPin, Plus } from "lucide-react";
import { UserAddress } from "@/lib/queries/account";
import type { LocationState } from "@/hooks/useBangladeshLocation";
import type { NewAddressFormState } from "./CheckoutPage";
import { AddressForm } from "./AddressForm";

type Props = {
  addresses: UserAddress[];
  selectedAddress: string;
  setSelectedAddress: (id: string) => void;
  showAddAddress: boolean;
  setShowAddAddress: (v: boolean) => void;
  newAddressForm: NewAddressFormState;
  setNewAddressForm: React.Dispatch<React.SetStateAction<NewAddressFormState>>;
  newLocation: LocationState;
  setNewLocation: (loc: LocationState) => void;
  formErrors: Record<string, string>;
  setFormErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  addressLoading: boolean;
  onSaveAddress: () => void;
};

export function AddressSection({
  addresses,
  selectedAddress,
  setSelectedAddress,
  showAddAddress,
  setShowAddAddress,
  newAddressForm,
  setNewAddressForm,
  newLocation,
  setNewLocation,
  formErrors,
  setFormErrors,
  addressLoading,
  onSaveAddress,
}: Props) {
  return (
    <section className="pt-7 pb-7 sm:py-8 lg:py-0 lg:mb-8 px-5 sm:px-0">
      {/* Section header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-zinc-900 text-white text-[9px] font-semibold shrink-0">
            1
          </span>
          <span className="text-[10px] tracking-[0.22em] uppercase text-zinc-500 font-semibold">
            Delivery Address
          </span>
        </div>
        {!showAddAddress && (
          <button
            onClick={() => setShowAddAddress(true)}
            className="flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase text-zinc-400 hover:text-zinc-900 transition-colors duration-200 group"
          >
            <Plus
              className="w-3 h-3 group-hover:rotate-90 transition-transform duration-200"
              strokeWidth={1.5}
            />
            Add New
          </button>
        )}
      </div>

      {/* Saved addresses */}
      {addresses.length > 0 && (
        <div>
          {addresses.map((addr) => (
            <label
              key={addr.id}
              className={`flex items-start gap-4 py-4 cursor-pointer transition-all duration-200 border-b ${
                selectedAddress === addr.id
                  ? "border-zinc-900"
                  : "border-zinc-100 hover:border-zinc-300"
              }`}
            >
              {/* Radio */}
              <div className="mt-0.5 shrink-0">
                <input
                  type="radio"
                  name="address"
                  value={addr.id}
                  checked={selectedAddress === addr.id}
                  onChange={() => setSelectedAddress(addr.id)}
                  className="sr-only"
                />
                <div
                  className={`w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                    selectedAddress === addr.id
                      ? "border-zinc-900"
                      : "border-zinc-300"
                  }`}
                >
                  {selectedAddress === addr.id && (
                    <div className="w-2 h-2 rounded-full bg-zinc-900" />
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-[13px] font-semibold text-zinc-800 tracking-wide">
                    {addr.full_name}
                  </span>
                  <span className="text-[9px] tracking-[0.1em] uppercase text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded-full">
                    {addr.label}
                  </span>
                  {addr.is_default && (
                    <span className="text-[9px] tracking-[0.1em] uppercase text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-[12px] text-zinc-500 tracking-wide">
                  {addr.phone}
                </p>
                <p className="text-[12px] text-zinc-400 tracking-wide leading-relaxed mt-0.5">
                  {addr.address_line}
                  {[addr.upazila, addr.district, addr.division].filter(Boolean)
                    .length > 0 && (
                    <>
                      ,{" "}
                      {[addr.upazila, addr.district, addr.division]
                        .filter(Boolean)
                        .join(", ")}
                    </>
                  )}
                </p>
              </div>
            </label>
          ))}
        </div>
      )}

      {/* Empty state */}
      {addresses.length === 0 && !showAddAddress && (
        <div className="py-12 text-center border border-dashed border-zinc-200">
          <div className="w-10 h-10 flex items-center justify-center mx-auto mb-3">
            <MapPin className="w-5 h-5 text-zinc-300" strokeWidth={1.5} />
          </div>
          <p className="text-[13px] text-zinc-400 tracking-wide mb-3">
            No saved addresses yet
          </p>
          <button
            onClick={() => setShowAddAddress(true)}
            className="text-[10px] tracking-[0.16em] uppercase text-zinc-500 hover:text-zinc-900 border-b border-zinc-300 hover:border-zinc-900 transition-colors pb-0.5"
          >
            Add your first address
          </button>
        </div>
      )}

      {/* Add address form */}
      {showAddAddress && (
        <AddressForm
          newAddressForm={newAddressForm}
          setNewAddressForm={setNewAddressForm}
          newLocation={newLocation}
          setNewLocation={setNewLocation}
          formErrors={formErrors}
          setFormErrors={setFormErrors}
          addressLoading={addressLoading}
          onSave={onSaveAddress}
          onClose={() => {
            setShowAddAddress(false);
            setFormErrors({});
          }}
        />
      )}
    </section>
  );
}
