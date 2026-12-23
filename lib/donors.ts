import type { PaginationMeta } from "./pagination";

export type PublicDonor = {
  id: string;
  name: string;
  image: string | null;
  avatar: string | null;
  bloodGroup: string;
  district: string | null;
  upazila: string | null;
};

export type PublicDonorSearchResponse = {
  donors: PublicDonor[];
  total: number;
  limited: boolean;
  pagination: PaginationMeta;
};

export type DonorContact = {
  id: string;
  name: string;
  email: string;
};

export type DonorContactResponse = {
  success?: boolean;
  message?: string;
  error?: string;
  data?: Partial<DonorContact>;
};
