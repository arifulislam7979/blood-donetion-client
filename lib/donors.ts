import type { PaginationMeta } from "./pagination";

export type PublicDonor = {
  id: string;
  name: string;
  email: string;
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
