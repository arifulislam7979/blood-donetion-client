import type { PaginationMeta } from "./pagination";

export type PublicDonor = {
  id: string;
  name: string;
  image: string | null;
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
