import type { Metadata } from "next";
import ContactSection from "@/components/home/ContactSection";
import FeaturedSection from "@/components/home/FeaturedSection";
import HeroSection from "@/components/home/HeroSection";
import Navbar from "@/components/shared/Navbar";
import { createPageMetadata } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "Blood Donors & Donation Requests in Bangladesh",
  description:
    "Find blood donors near you in Bangladesh by blood group, district, and upazila. BloodBridge helps patients connect with willing donors and coordinate donation requests quickly.",
  path: "/",
});

export default function Home() {
  return (
    <div>
      <Navbar />
      <HeroSection />
      <FeaturedSection />
      <ContactSection />
    </div>
  );
}
