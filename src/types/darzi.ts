export type Language = 'en' | 'hi';

export type AppTab = 'home' | 'book' | 'orders' | 'measure' | 'profile';

export type ServiceCategory =
  | 'all'
  | 'women'
  | 'men'
  | 'alterations'
  | 'festive';

export interface TailoringService {
  id: string;
  name: string;
  nameHi: string;
  category: Exclude<ServiceCategory, 'all'>;
  basePrice: number;
  liningPrice?: number;
  durationMins: number;
  turnaroundDays: string;
  turnaroundDaysHi: string;
  description: string;
  descriptionHi: string;
  image: string;
  popular?: boolean;
}

export interface BagItem {
  serviceId: string;
  quantity: number;
  withLining: boolean;
  notes: string;
}

export type MeasurementMethod = 'home_visit' | 'sample_garment' | 'saved_profile';

export type OrderStage = 0 | 1 | 2 | 3 | 4;

export interface ReferencePhoto {
  dataUrl: string;
  name: string;
  note: string;
}

export interface TailorOrder {
  id: string;
  createdAt: string;
  customerName: string;
  mobile: string;
  address: string;
  visitDate: string;
  visitSlot: string;
  preferFemaleTailor: boolean;
  measurementMethod: MeasurementMethod;
  savedProfileName?: string;
  items: BagItem[];
  totalEstimate: number;
  estimatedDurationMins: number;
  bringThreadsKit?: boolean;
  referencePhoto?: ReferencePhoto;
  voiceInstruction?: string;
  stage: OrderStage;
  tailorName: string;
  tailorPhone: string;
  tailorSpecialty: string;
  estimatedDelivery: string;
}

export interface MeasurementValues {
  length: number;
  chest: number;
  waist: number;
  hip: number;
  shoulder: number;
  sleeve: number;
  neckDepth: number;
}

export interface MeasurementProfile {
  id: string;
  name: string;
  relation: string;
  fitPreference: 'Comfortable' | 'Regular' | 'Tailored Slim';
  notes: string;
  values: MeasurementValues;
}

export interface UserProfile {
  name: string;
  mobile: string;
  address: string;
  neighborhood: string;
  preferFemaleTailor: boolean;
}
