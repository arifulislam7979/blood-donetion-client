export const UPAZILAS_BY_DISTRICT: Readonly<Record<string, readonly string[]>> = {
  Kurigram: [
    "Kurigram Sadar",
    "Ulipur",
    "Nageshwari",
    "Bhurungamari",
    "Rajarhat",
  ],
  Dhaka: ["Dhamrai", "Dohar", "Keraniganj", "Nawabganj", "Savar"],
  Rangpur: [
    "Rangpur Sadar",
    "Mithapukur",
    "Pirgachha",
    "Badarganj",
    "Kaunia",
  ],
};

export const DISTRICTS = Object.keys(UPAZILAS_BY_DISTRICT);

export function getUpazilasForDistrict(
  district: string,
  fallbackUpazila?: string | null,
): string[] {
  const known = UPAZILAS_BY_DISTRICT[district];

  if (known) {
    if (fallbackUpazila && !known.includes(fallbackUpazila)) {
      return [...known, fallbackUpazila];
    }
    return [...known];
  }

  return fallbackUpazila ? [fallbackUpazila] : [];
}
