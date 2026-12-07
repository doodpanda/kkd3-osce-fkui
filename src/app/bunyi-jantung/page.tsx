import React from "react";
import type { Metadata } from "next";
import { HeartSoundLab } from "@/components/HeartSoundLab";

export const metadata: Metadata = {
  title: "Rangkuman & Tes 12 Bunyi Jantung - Iluminator KKD 3 FKUI",
  description:
    "Rangkuman lengkap 12 pustaka bunyi jantung KKD 3 FKUI (apa yang terdengar & kenapa mekanisme patofisiologinya), simulator stetoskop WebAudio, fonokardiogram, dan mode tes variasi."
};

export default function BunyiJantungPage(): React.JSX.Element {
  return <HeartSoundLab />;
}
