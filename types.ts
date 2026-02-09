export enum ServiceType {
  HOSPITAL = 'hospital',
  ONSITE = 'onsite',
  PARTNER = 'partner'
}

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export interface Booking {
  id: string;
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  employeeCount: number;
  serviceType: ServiceType;
  bookingDate: string; // ISO string
  address?: string;
  houseNo?: string;
  subDistrict?: string;
  district?: string;
  province?: string;
  postalCode?: string;
  lat?: number;
  lng?: number;
  note?: string;
  partnerId?: string; // ID of the company to partner with
  status: BookingStatus;
  createdAt: string;
}

export interface Holiday {
  date: string; // ISO string (YYYY-MM-DD)
  name: string;
}

export interface AppConfig {
  hospitalName: string;
  targetGoal: number;
}