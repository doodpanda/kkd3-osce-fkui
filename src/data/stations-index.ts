import type { StationDefinition } from "@/types/osce";
import { RADIOLOGI_STATION } from "./stations-radiologi";
import {
  PF_PREKORDIAL_STATION,
  EKG_STATION,
  RESEP_STATION
} from "./stations-cardio-ekg-rx";
import {
  PF_GASTRO_STATION,
  PF_URONEFRO_STATION,
  COLOK_DUBUR_STATION,
  NGT_STATION
} from "./stations-pf-clinical";
import {
  KATETER_STATION,
  INTUBASI_STATION,
  AGD_STATION,
  BSS_STATION
} from "./stations-procedures";

export const ALL_STATIONS: StationDefinition[] = [
  RADIOLOGI_STATION,
  PF_PREKORDIAL_STATION,
  EKG_STATION,
  PF_GASTRO_STATION,
  PF_URONEFRO_STATION,
  COLOK_DUBUR_STATION,
  NGT_STATION,
  KATETER_STATION,
  INTUBASI_STATION,
  AGD_STATION,
  BSS_STATION,
  RESEP_STATION
].sort((a, b) => a.number - b.number);

export function getStationById(id: string): StationDefinition | undefined {
  return ALL_STATIONS.find((station) => station.id === id);
}

export {
  RADIOLOGI_STATION,
  PF_PREKORDIAL_STATION,
  EKG_STATION,
  PF_GASTRO_STATION,
  PF_URONEFRO_STATION,
  COLOK_DUBUR_STATION,
  NGT_STATION,
  KATETER_STATION,
  INTUBASI_STATION,
  AGD_STATION,
  BSS_STATION,
  RESEP_STATION
};
