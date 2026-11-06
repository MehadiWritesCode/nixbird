# Addresses and Bangladesh Location Picker

## Address Fields

| Field | Rule |
| --- | --- |
| `full_name` | Required, at least 2 characters |
| `phone` | Required. Bangladesh mobile: `01[3-9]` followed by 8 digits (`01XXXXXXXXX`) |
| `label` | `home`, `office`, or `other` |
| `address_line` | Required, at least 5 characters (house, road, area) |
| `division`, `district`, `upazila`, `union_name` | Chosen from the location picker |
| `is_default` | One default address per user |

Validation is in `lib/validator/address.ts`. The same rules run in the browser and on the server.

## Where Addresses Are Used

- **Checkout** — choose delivery address. The default address is selected first.
- **Profile → Addresses** — add, delete, set default.

## Location Picker

**Hook:** `hooks/useBangladeshLocation.ts`
**Data (static JSON in `public/data/`):** `divisions.json`, `districts.json`, `upazilas.json`, `unions.json`

Choose in order: **Division → District → Upazila → Union**. Each list loads only after the one before it is chosen. Names are available in English and Bangla.

The **district** matters: it decides the shipping fee (Dhaka or not).

## Actions (`lib/actions/userActions/userProfile.ts`)

| Action | Does |
| --- | --- |
| `addAddressAction(payload)` | Validates and inserts an address |
| `deleteAddressAction(id)` | Deletes only if it belongs to the user |
| `setDefaultAddressAction(id)` | Makes one default and removes default from the others |

## Adding an Address During Checkout

The checkout form inserts directly into `addresses` with the browser Supabase client, then selects the new address. It uses the same validator.

## Components

`components/account/address/` (`AddressCard`, `AddressForm`, `SaveAddress`), `components/checkout/address/`, `components/ui/shared/LocationSelector.tsx`
