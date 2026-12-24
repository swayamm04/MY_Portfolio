import { Suspense } from "react";
import type { Metadata } from "next";
import ProjectsPage from "@/components/ProjectsPage";

export const metadata: Metadata = {
  title: "Technical Projects - Khushan Gowda GH",
};

export default function ProjectsRoute() {
  return (
    <Suspense fallback={null}>
      <ProjectsPage />
    </Suspense>
  );
}
