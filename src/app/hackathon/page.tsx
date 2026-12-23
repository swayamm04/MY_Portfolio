import type { Metadata } from "next";
import HackathonPage from "@/components/HackathonPage";

export const metadata: Metadata = {
  title: "Hackathons",
};

export default function HackathonRoute() {
  return <HackathonPage />;
}
