import { ChartAreaInteractive } from "@/components/sidebar/chart-area-interactive";
import { SectionCards } from "@/components/sidebar/section-cards";

import data from "./data.json";

export default function AdminIndexPage() {
  return (
    <>
      <SectionCards />
      <ChartAreaInteractive />
    </>
  );
}
