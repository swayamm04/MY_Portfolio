import type { Metadata } from "next";
import PhotographyGallery from "@/components/PhotographyGallery";

export const metadata: Metadata = {
  title: "Photography — Khushan Gowda GH",
};

export default function PhotographyRoute() {
  return <PhotographyGallery />;
}
