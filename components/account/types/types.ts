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
