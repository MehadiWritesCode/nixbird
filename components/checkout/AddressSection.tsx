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
    <section className="pt-6 pb-6 sm:py-8 lg:py-0 lg:mb-8 px-5 sm:px-0">
      {/* Section header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-stone-900 text-white text-[9px] font-bold shrink-0">
            1
          </span>
          <span className="text-[11px] tracking-[0.18em] uppercase text-stone-700 font-semibold">
            Delivery Address
          </span>
        </div>
        {!showAddAddress && (
          <button
            onClick={() => setShowAddAddress(true)}
            className="flex items-center gap-1.5 text-[10px] tracking-[0.12em] uppercase text-stone-400 hover:text-stone-800 transition-colors group"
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
        <div className="space-y-2">
          {addresses.map((addr) => (
            <label
              key={addr.id}
              className={`flex items-start gap-3.5 py-4 cursor-pointer transition-all duration-150 border-b ${
                selectedAddress === addr.id
                  ? "border-stone-800"
                  : "border-stone-100 hover:border-stone-300"
              }`}
            >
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
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all duration-150 ${
                    selectedAddress === addr.id
                      ? "border-stone-800"
                      : "border-stone-300"
                  }`}
                >
                  {selectedAddress === addr.id && (
                    <div className="w-1.5 h-1.5 rounded-full bg-stone-800" />
                  )}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-[13px] font-medium text-stone-800 tracking-wide">
                    {addr.full_name}
                  </span>
                  <span className="text-[9px] tracking-[0.1em] uppercase text-stone-400 border border-stone-200 px-1.5 py-0.5 rounded-sm">
                    {addr.label}
                  </span>
                  {addr.is_default && (
                    <span className="text-[9px] tracking-[0.1em] uppercase text-[#c4a882] border border-[#e8d5bb] px-1.5 py-0.5 rounded-sm">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-[12px] text-stone-500 tracking-wide">
                  {addr.phone}
                </p>
                <p className="text-[12px] text-stone-400 tracking-wide leading-relaxed mt-0.5">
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
        <div className="py-10 text-center border border-dashed border-stone-200 rounded-sm">
          <MapPin
            className="w-6 h-6 text-stone-200 mx-auto mb-3"
            strokeWidth={1}
          />
          <p className="text-[13px] text-stone-400 tracking-wide">
            No saved addresses yet
          </p>
          <button
            onClick={() => setShowAddAddress(true)}
            className="mt-3 text-[10px] tracking-[0.14em] uppercase text-stone-600 hover:text-stone-900 border-b border-stone-300 hover:border-stone-700 transition-colors pb-0.5"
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
