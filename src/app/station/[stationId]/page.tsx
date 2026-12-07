import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_STATIONS, getStationById } from "@/data/stations-index";
import { SimulatorWorkspace } from "@/components/SimulatorWorkspace";

interface StationRouteProps {
  params: Promise<{ stationId: string }>;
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
  params
}: StationRouteProps): Promise<React.JSX.Element> {
  const { stationId } = await params;

  const station = getStationById(stationId);
  if (!station) {
    notFound();
  }

  return <SimulatorWorkspace station={station} />;
}
