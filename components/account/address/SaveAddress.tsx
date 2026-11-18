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
import { useRef, useEffect } from "react";
import { UserAddress } from "@/lib/queries/account";
import type { LocationState } from "@/hooks/useBangladeshLocation";
import type { AddressFormState, AddressErrors } from "../types/types";
import { AddressCard } from "./AddressCard";
import { AddressForm } from "./AddressForm";

interface SavedAddressesProps {
  addresses: UserAddress[];
  showAddForm: boolean;
  addressForm: AddressFormState;
  locationForm: LocationState;
  addressErrors: AddressErrors;
  addressLoading: boolean;
  deletingId: string | null;
  onShowForm: () => void;
  onFormChange: (patch: Partial<AddressFormState>) => void;
  onLocationChange: (loc: LocationState) => void;
  onErrorClear: (field: keyof AddressErrors) => void;
  onSave: () => void;
  onCancel: () => void;
  onSetDefault: (id: string) => void;
  onDeleteTarget: (id: string) => void;
}

export function SavedAddresses({
  addresses,
  showAddForm,
  addressForm,
  locationForm,
  addressErrors,
  addressLoading,
  deletingId,
  onShowForm,
  onFormChange,
  onLocationChange,
  onErrorClear,
  onSave,
  onCancel,
  onSetDefault,
  onDeleteTarget,
}: SavedAddressesProps) {
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showAddForm && formRef.current) {
      setTimeout(() => {
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    }
  }, [showAddForm]);

  return (
    <div className="bg-white overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 lg:px-10 py-5">
        <div className="flex items-center gap-3">
          <MapPin className="w-4 h-4 text-stone-300" strokeWidth={1.5} />
          <p className="text-[10px] tracking-[0.18em] uppercase text-stone-500 font-semibold">
            Saved Addresses
            {addresses.length > 0 && (
              <span className="ml-2 text-stone-400 font-normal normal-case tracking-normal">
                ({addresses.length})
              </span>
            )}
          </p>
        </div>
        {!showAddForm && (
          <button
            onClick={onShowForm}
            className="flex items-center gap-1.5 text-[10px] tracking-[0.12em] uppercase text-stone-400 hover:text-stone-800 transition-colors"
          >
            <Plus className="w-3 h-3" strokeWidth={2} />
            Add New
          </button>
        )}
      </div>

      <div className="h-px bg-stone-100 mx-6 lg:mx-10" />

      {/* Empty state */}
      {addresses.length === 0 && !showAddForm && (
        <div className="flex flex-col items-center py-16 gap-4 text-center">
          <MapPin className="w-6 h-6 text-stone-200" strokeWidth={1} />
          <div>
            <p className="text-[13px] text-stone-400 mb-1">
              No addresses saved yet
            </p>
            <p className="text-[11px] text-stone-300 tracking-[0.08em] uppercase">
              Add your first delivery address
            </p>
          </div>
        </div>
      )}

      {addresses.length > 0 && (
        <div
          className={`px-6 lg:px-10 py-7 transition-opacity duration-200 ${showAddForm ? "opacity-40 pointer-events-none select-none" : ""}`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {addresses.map((addr) => (
              <AddressCard
                key={addr.id}
                address={addr}
                isDeleting={deletingId === addr.id}
                onSetDefault={onSetDefault}
                onDeleteTarget={onDeleteTarget}
              />
            ))}
          </div>
        </div>
      )}

      {/* Add address form */}
      {showAddForm && (
        <div ref={formRef}>
          {/* Clear visual separator */}
          <div className="mx-6 lg:mx-10 border-t-2 border-stone-900" />
          {/* Label strip */}
          <div className="px-6 lg:px-10 pt-5 pb-0 flex items-center justify-between">
            <p className=" uppercase  flex items-center gap-2"></p>
            <button
              onClick={onCancel}
              className="text-[10px] tracking-[0.1em] uppercase text-red-700 hover:text-stone-500 transition-colors"
            >
              Cancel
            </button>
          </div>
          <AddressForm
            form={addressForm}
            location={locationForm}
            errors={addressErrors}
            loading={addressLoading}
            onFormChange={onFormChange}
            onLocationChange={onLocationChange}
            onErrorClear={onErrorClear}
            onSave={onSave}
            onCancel={onCancel}
          />
        </div>
      )}
    </div>
  );
}
