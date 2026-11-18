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

import type { LocationState } from '@/hooks/useBangladeshLocation'

export type AddressLabel = 'home' | 'office' | 'other'

export type ToastType = 'success' | 'error'

export interface AddressFormState {
  full_name:    string
  phone:        string
  label:        AddressLabel
  address_line: string
  is_default:   boolean
}

export interface AddressErrors {
  full_name?:    string
  phone?:        string
  address_line?: string
}

export const EMPTY_LOCATION: LocationState = {
  divisionId: '', division:   '',
  districtId: '', district:   '',
  upazilaId:  '', upazila:    '',
  unionId:    '', union_name: '',
}

export const EMPTY_ADDRESS: AddressFormState = {
  full_name:    '',
  phone:        '',
  label:        'home',
  address_line: '',
  is_default:   false,
}
