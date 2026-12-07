import React from "react";
import { ALL_STATIONS } from "@/data/stations-index";
import { StationHub } from "@/components/StationHub";

export default function HomePage(): React.JSX.Element {
  return <StationHub stations={ALL_STATIONS} />;
}
