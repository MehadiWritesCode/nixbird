"use client";

/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { MapPin, Plus } from "lucide-react";
import { UserAddress } from "@/lib/queries/account";
import type { LocationState } from "@/hooks/useBangladeshLocation";
import type { NewAddressFormState } from "../CheckoutPage";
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
    <section className="px-2 sm:px-0 py-8 lg:py-0">
      {/* Section header */}
      <div className="flex items-center justify-between mb-7">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-zinc-900 text-white text-[9px] font-bold shrink-0 tracking-wide">
            1
          </div>
          <h2 className="text-[10px] tracking-[0.22em] uppercase text-zinc-900 font-bold">
            Delivery Address
          </h2>
        </div>
        {!showAddAddress && (
          <button
            onClick={() => setShowAddAddress(true)}
            className="group flex items-center gap-1.5 text-[9px] tracking-[0.16em] uppercase text-zinc-400 hover:text-zinc-900 transition-colors duration-200"
          >
            <span className="w-4 h-4 rounded-full border border-zinc-300 group-hover:border-zinc-900 flex items-center justify-center transition-colors duration-200">
              <Plus className="w-2 h-2" strokeWidth={2.5} />
            </span>
            Add New
          </button>
        )}
      </div>

      {/* Saved addresses */}
      {addresses.length > 0 && (
        <div className="space-y-0">
          {addresses.map((addr) => {
            const isSelected = selectedAddress === addr.id;
            return (
              <label
                key={addr.id}
                className={`
                  flex items-start gap-4 py-4 cursor-pointer transition-all duration-200
                  border-b
                  ${
                    isSelected
                      ? "border-zinc-900"
                      : "border-zinc-100 hover:border-zinc-300"
                  }
                `}
              >
                <input
                  type="radio"
                  name="address"
                  value={addr.id}
                  checked={isSelected}
                  onChange={() => setSelectedAddress(addr.id)}
                  className="sr-only"
                />

                {/* Custom radio */}
                <div className="mt-1 shrink-0">
                  <div
                    className={`
                      w-[17px] h-[17px] rounded-full border-2 flex items-center justify-center
                      transition-all duration-200
                      ${isSelected ? "border-zinc-900" : "border-zinc-300"}
                    `}
                  >
                    {isSelected && (
                      <div className="w-[7px] h-[7px] rounded-full bg-zinc-900" />
                    )}
                  </div>
                </div>

                {/* Address info */}
                <div className="flex-1 min-w-0">
                  {/* Name row */}
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <span className="text-[13px] font-semibold text-zinc-900 tracking-wide">
                      {addr.full_name}
                    </span>
                    <span className="text-[8px] tracking-[0.12em] uppercase text-zinc-400 bg-zinc-100 px-2 py-0.5 font-medium">
                      {addr.label}
                    </span>
                    {addr.is_default && (
                      <span className="text-[8px] tracking-[0.12em] uppercase text-amber-700 bg-amber-50 border border-amber-200/60 px-2 py-0.5 font-medium">
                        Default
                      </span>
                    )}
                  </div>

                  {/* Phone */}
                  <p className="text-[12px] text-zinc-500 tracking-wide mb-0.5">
                    {addr.phone}
                  </p>

                  {/* Address line */}
                  <p className="text-[12px] text-zinc-400 tracking-wide leading-relaxed">
                    {addr.address_line}
                    {[addr.upazila, addr.district, addr.division].filter(
                      Boolean,
                    ).length > 0 && (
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
            );
          })}
        </div>
      )}

      {/* Empty state */}
      {addresses.length === 0 && !showAddAddress && (
        <div className="py-14 text-center border border-dashed border-zinc-200">
          <MapPin
            className="w-5 h-5 text-zinc-300 mx-auto mb-3"
            strokeWidth={1.5}
          />
          <p className="text-[12px] text-zinc-400 tracking-wide mb-4">
            No saved addresses yet
          </p>
          <button
            onClick={() => setShowAddAddress(true)}
            className="text-[9px] tracking-[0.18em] uppercase text-zinc-500 hover:text-zinc-900 border-b border-zinc-300 hover:border-zinc-900 transition-colors pb-0.5"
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
