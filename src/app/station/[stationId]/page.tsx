import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_STATIONS, getStationById } from "@/data/stations-index";
import { SimulatorWorkspace } from "@/components/SimulatorWorkspace";
import type { SimMode } from "@/types/osce";

interface StationRouteProps {
  params: Promise<{ stationId: string }>;
  searchParams: Promise<{ mode?: string; caseId?: string }>;
}

export function generateStaticParams(): Array<{ stationId: string }> {
  return ALL_STATIONS.map((st) => ({ stationId: st.id }));
}

export async function generateMetadata({ params }: StationRouteProps): Promise<Metadata> {
  const { stationId } = await params;
  const station = getStationById(stationId);
  if (!station) {
    return {
      title: "Stasiun Tidak Ditemukan - Iluminator KKD 3"
    };
  }
  return {
    title: `Stasiun ${String(station.number).padStart(2, "0")}: ${station.title} - Iluminator KKD 3`,
    description: station.summary
  };
}

export default async function StationPage({
  params,
  searchParams
}: StationRouteProps): Promise<React.JSX.Element> {
  const { stationId } = await params;
  const { mode, caseId } = await searchParams;

  const station = getStationById(stationId);
  if (!station) {
    notFound();
  }

  const initialMode: SimMode | undefined =
    mode === "osce_real" ? "osce_real" : mode === "terpandu" ? "terpandu" : undefined;

  return (
    <SimulatorWorkspace
      station={station}
      initialMode={initialMode}
      initialCaseId={caseId}
    />
  );
}
