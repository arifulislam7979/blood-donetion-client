"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Droplet,
  MapPin,
  RefreshCw,
  Search,
  SlidersHorizontal,
  UserRoundSearch,
} from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import { PaginationControls } from "@/components/dashboard/pagination-controls";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DISTRICTS, getUpazilasForDistrict } from "@/constants/locations";
import {
  BLOOD_GROUPS,
  isBloodGroup,
  type BloodGroup,
} from "@/lib/donation-requests";
import type { PublicDonor, PublicDonorSearchResponse } from "@/lib/donors";
import { getInitials } from "@/lib/dashboard-user";
import type { PaginationMeta } from "@/lib/pagination";

const selectClassName =
  "h-11 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-red-500 focus:ring-3 focus:ring-red-600/15 disabled:cursor-not-allowed disabled:border-stone-200 disabled:bg-[#F3F2EC] disabled:text-stone-600";

type SearchFilters = {
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
};

type SearchState =
  | { status: "idle" }
  | { status: "loading"; filters: SearchFilters }
  | {
      status: "ready";
      filters: SearchFilters;
      donors: PublicDonor[];
      total: number;
      limited: boolean;
      pagination: PaginationMeta;
    }
  | { status: "error"; filters: SearchFilters; message: string };

function DonorCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-stone-200/90 bg-white p-5">
      <div className="flex items-center gap-3">
        <div className="size-12 rounded-full bg-[#E2E1D8]" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-32 rounded-full bg-[#E2E1D8]" />
          <div className="h-3 w-20 rounded-full bg-[#EBECE4]" />
        </div>
      </div>
      <div className="mt-4 h-8 w-24 rounded-lg bg-red-50" />
      <div className="mt-3 h-3.5 w-40 rounded-full bg-[#EBECE4]" />
    </div>
  );
}

type InitialFilters = {
  bloodGroup: string;
  district: string;
  upazila: string;
};

function SearchDonorsForm({ initialFilters }: { initialFilters: InitialFilters }) {
  const [bloodGroup, setBloodGroup] = useState(initialFilters.bloodGroup);
  const [district, setDistrict] = useState(initialFilters.district);
  const [upazila, setUpazila] = useState(initialFilters.upazila);
  const [formError, setFormError] = useState<string | null>(null);
  const [state, setState] = useState<SearchState>({ status: "idle" });
  const abortRef = useRef<AbortController | null>(null);

  const upazilaOptions = useMemo(
    () => getUpazilasForDistrict(district),
    [district],
  );

  const executeSearch = useCallback(
    async (filters: SearchFilters, page = 1) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setState({ status: "loading", filters });

      try {
        const params = new URLSearchParams({
          bloodGroup: filters.bloodGroup,
          page: String(page),
          limit: "10",
        });
        if (filters.district) params.set("district", filters.district);
        if (filters.upazila) params.set("upazila", filters.upazila);

        const response = await fetch(`/api/public/donors?${params.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const body = (await response.json().catch(() => null)) as
          | (PublicDonorSearchResponse & { error?: string })
          | null;

        if (controller.signal.aborted) return;

        if (
          !response.ok ||
          !body ||
          !Array.isArray(body.donors) ||
          !body.pagination
        ) {
          setState({
            status: "error",
            filters,
            message:
              body?.error || "Please check your connection and try again.",
          });
          return;
        }

        setState({
          status: "ready",
          filters,
          donors: body.donors,
          total: body.total,
          limited: body.limited,
          pagination: body.pagination,
        });
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setState({
          status: "error",
          filters,
          message: "Please check your connection and try again.",
        });
      }
    },
    [],
  );

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  function handleDistrictChange(nextDistrict: string) {
    setDistrict(nextDistrict);
    setUpazila("");
    if (formError) setFormError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isBloodGroup(bloodGroup)) {
      setFormError("Please select a blood group to search.");
      return;
    }

    setFormError(null);
    void executeSearch({ bloodGroup, district, upazila });
  }

  const resultCountLabel =
    state.status === "ready"
      ? `${state.total} ${state.total === 1 ? "donor" : "donors"} found`
      : null;

  return (
    <div className="min-h-screen bg-[#EBECE4] text-stone-900">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <header className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-red-700 shadow-xs">
            <UserRoundSearch
              className="h-3.5 w-3.5 text-red-600"
              aria-hidden="true"
            />
            <span>Public donor directory</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Search Donors
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
            Find BloodBridge donors by blood group and location. Choose your
            filters and press Search to see matching donors.
          </p>
        </header>

        <section className="mt-8 rounded-3xl border border-stone-300/70 bg-white p-5 shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)] sm:p-6">
          <div className="flex items-start gap-3 border-b border-stone-200/80 pb-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <SlidersHorizontal className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold tracking-tight text-stone-950">
                Search filters
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                Blood group is required. District and upazila are optional
                refinements.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-5">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="grid gap-1.5">
                <label
                  htmlFor="search-blood-group"
                  className="text-sm font-medium text-stone-800"
                >
                  Blood group <span className="text-red-600">*</span>
                </label>
                <select
                  id="search-blood-group"
                  name="bloodGroup"
                  required
                  value={bloodGroup}
                  onChange={(event) => {
                    setBloodGroup(event.target.value);
                    if (formError) setFormError(null);
                  }}
                  className={selectClassName}
                >
                  <option value="">Select blood group</option>
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-1.5">
                <label
                  htmlFor="search-district"
                  className="text-sm font-medium text-stone-800"
                >
                  District
                </label>
                <select
                  id="search-district"
                  name="district"
                  value={district}
                  onChange={(event) => handleDistrictChange(event.target.value)}
                  className={selectClassName}
                >
                  <option value="">All districts</option>
                  {DISTRICTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-1.5">
                <label
                  htmlFor="search-upazila"
                  className="text-sm font-medium text-stone-800"
                >
                  Upazila
                </label>
                <select
                  id="search-upazila"
                  name="upazila"
                  value={upazila}
                  onChange={(event) => setUpazila(event.target.value)}
                  disabled={!district}
                  className={selectClassName}
                >
                  <option value="">
                    {district ? "All upazilas" : "Select district first"}
                  </option>
                  {upazilaOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <Button
                  type="submit"
                  disabled={state.status === "loading"}
                  className="h-11 w-full rounded-xl bg-red-600 px-5 text-sm font-semibold text-white shadow-sm hover:bg-red-700 disabled:opacity-60"
                >
                  <Search className="size-4" aria-hidden="true" />
                  {state.status === "loading" ? "Searching..." : "Search"}
                </Button>
              </div>
            </div>

            {formError ? (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
              >
                {formError}
              </p>
            ) : null}
          </form>
        </section>

        <section className="mt-8" aria-live="polite">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] text-stone-500 uppercase">
                Donor results
              </p>
              <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-stone-950">
                Matching Donors
              </h2>
            </div>
            {resultCountLabel ? (
              <span className="rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-stone-700">
                {resultCountLabel}
              </span>
            ) : null}
          </div>

          {state.status === "idle" ? (
            <div className="mt-4 flex flex-col items-center rounded-3xl border border-dashed border-stone-300 bg-white/60 px-5 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-[#EBECE4] text-stone-700">
                <Search className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-tight text-stone-950">
                No search yet
              </h3>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-stone-600">
                Pick a blood group, optionally add a district or upazila, and
                press Search to view matching donors.
              </p>
            </div>
          ) : null}

          {state.status === "loading" ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <DonorCardSkeleton key={index} />
              ))}
            </div>
          ) : null}

          {state.status === "error" ? (
            <div
              role="alert"
              className="mt-4 flex flex-col items-start gap-4 rounded-3xl border border-red-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
            >
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <AlertTriangle className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-stone-950">
                    We couldn&apos;t load donors
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-stone-600">
                    {state.message}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => void executeSearch(state.filters)}
                className="h-10 rounded-xl border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-[#EBECE4]"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : null}

          {state.status === "ready" && state.donors.length === 0 ? (
            <div className="mt-4 flex flex-col items-center rounded-3xl border border-stone-300/70 bg-white px-5 py-12 text-center shadow-[0_20px_50px_-40px_rgba(41,37,36,0.45)]">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-[#EBECE4] text-stone-700">
                <Droplet className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-tight text-stone-950">
                No matching donors found
              </h3>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-stone-600">
                No active donors match{" "}
                <span className="font-semibold text-stone-900">
                  {state.filters.bloodGroup}
                </span>
                {state.filters.upazila
                  ? ` in ${state.filters.upazila}`
                  : state.filters.district
                    ? ` in ${state.filters.district}`
                    : ""}
                . Try a different blood group or broaden the location.
              </p>
            </div>
          ) : null}

          {state.status === "ready" && state.donors.length > 0 ? (
            <>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {state.donors.map((donor) => (
                  <article
                    key={donor.id}
                    className="rounded-2xl border border-stone-300/70 bg-white p-5 shadow-[0_18px_45px_-40px_rgba(41,37,36,0.4)]"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="size-12 border border-white shadow-sm">
                        {donor.image ? (
                          <AvatarImage
                            src={donor.image}
                            alt={`${donor.name} avatar`}
                            className="object-cover"
                          />
                        ) : null}
                        <AvatarFallback className="bg-[#E2E1D8] text-sm font-semibold text-stone-800">
                          {getInitials(donor.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-semibold tracking-tight text-stone-950">
                          {donor.name}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-stone-500">
                          BloodBridge donor
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="inline-flex min-w-11 items-center justify-center rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-sm font-bold text-red-700">
                        {donor.bloodGroup}
                      </span>
                      {donor.district ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-[#F7F7F2] px-2.5 py-1 text-xs font-medium text-stone-700">
                          <MapPin className="size-3" aria-hidden="true" />
                          {donor.upazila
                            ? `${donor.upazila}, ${donor.district}`
                            : donor.district}
                        </span>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>

              {state.pagination.total > 10 ? (
                <div className="mt-4 overflow-hidden rounded-2xl border border-stone-300/70 bg-white">
                  <PaginationControls
                    pagination={state.pagination}
                    onPageChange={(nextPage) => {
                      if (nextPage >= 1) {
                        void executeSearch(state.filters, nextPage);
                      }
                    }}
                    itemLabel="donors"
                  />
                </div>
              ) : null}
            </>
          ) : null}
        </section>
      </main>

      <footer className="border-t border-stone-300/60 py-6 text-center text-xs text-stone-500">
        BloodBridge · Connecting donors with families in need.
      </footer>
    </div>
  );
}

function SearchDonorsContent() {
  const searchParams = useSearchParams();
  const groupParam = searchParams.get("bloodGroup");
  const districtParam = searchParams.get("district");
  const upazilaParam = searchParams.get("upazila");

  const initialFilters: InitialFilters = {
    bloodGroup: groupParam && isBloodGroup(groupParam) ? groupParam : "",
    district: "",
    upazila: "",
  };

  if (districtParam && DISTRICTS.includes(districtParam)) {
    initialFilters.district = districtParam;
    const options = getUpazilasForDistrict(districtParam);
    if (upazilaParam && options.includes(upazilaParam)) {
      initialFilters.upazila = upazilaParam;
    }
  }

  return (
    <SearchDonorsForm
      key={`${initialFilters.bloodGroup}|${initialFilters.district}|${initialFilters.upazila}`}
      initialFilters={initialFilters}
    />
  );
}

function SearchDonorsFallback() {
  return (
    <div className="min-h-screen bg-[#EBECE4] text-stone-900">
      <Navbar />
      <main
        role="status"
        aria-label="Loading donor search"
        className="mx-auto w-full max-w-7xl animate-pulse px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
      >
        <span className="sr-only">Loading donor search</span>
        <div className="h-7 w-36 rounded-full bg-[#E2E1D8]" />
        <div className="mt-4 h-10 w-64 max-w-full rounded-lg bg-[#E2E1D8]" />
        <div className="mt-4 h-4 w-96 max-w-full rounded-full bg-[#EBECE4]" />
        <div className="mt-8 h-56 rounded-3xl border border-stone-300/70 bg-white" />
      </main>
      <footer className="border-t border-stone-300/60 py-6 text-center text-xs text-stone-500">
        BloodBridge · Connecting donors with families in need.
      </footer>
    </div>
  );
}

export default function SearchDonorsPage() {
  return (
    <Suspense fallback={<SearchDonorsFallback />}>
      <SearchDonorsContent />
    </Suspense>
  );
}
