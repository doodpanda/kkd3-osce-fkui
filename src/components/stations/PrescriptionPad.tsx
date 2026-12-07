"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ClinicalCaseScenario, SimMode } from "@/types/osce";
import "./radiology.css";

export interface PrescriptionPadProps {
  activeCase: ClinicalCaseScenario;
  mode: SimMode;
  isSubmitted: boolean;
  essayText: string;
  onEssayChange: (next: string) => void;
}

interface RxDrugRow {
  id: string;
  praescriptio: string;
  signatura: string;
  parafSigned: boolean;
}

interface RxStructuredState {
  doctorName: string;
  sipNumber: string;
  clinicAddress: string;
  rxDate: string;
  drugs: RxDrugRow[];
  proName: string;
  proAge: string;
  proWeight: string;
  proAddress: string;
  educationNotes: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechRecognitionResultEventLike {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0?: { transcript?: string };
  }>;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function sanitizeText(val: string | undefined | null): string {
  if (!val) return "";
  return val.replace(/\u2014/g, " - ");
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function createEmptyDrugRow(index: number): RxDrugRow {
  return {
    id: `rx-row-${index}-${Math.random().toString(36).slice(2, 7)}`,
    praescriptio: "",
    signatura: "",
    parafSigned: false,
  };
}

function createInitialFormState(): RxStructuredState {
  return {
    doctorName: "",
    sipNumber: "",
    clinicAddress: "",
    rxDate: "",
    drugs: [createEmptyDrugRow(1)],
    proName: "",
    proAge: "",
    proWeight: "",
    proAddress: "",
    educationNotes: "",
  };
}

/**
 * Serializes structured Blanko Resep fields cleanly into `essayText`.
 * Emits prefixes ONLY for non-empty fields so empty inputs never trigger false-positive grading keywords.
 */
function serializePrescriptionForm(state: RxStructuredState): string {
  const sections: string[] = [];

  // 1. Inscriptio
  const inscriptioLines: string[] = [];
  if (state.doctorName.trim()) {
    inscriptioLines.push(sanitizeText(state.doctorName.trim()));
  }
  if (state.sipNumber.trim()) {
    const rawSip = sanitizeText(state.sipNumber.trim());
    inscriptioLines.push(/^sip\b/i.test(rawSip) ? rawSip : `SIP: ${rawSip}`);
  }
  if (state.clinicAddress.trim()) {
    inscriptioLines.push(`Praktik: ${sanitizeText(state.clinicAddress.trim())}`);
  }
  if (state.rxDate.trim()) {
    inscriptioLines.push(`Tanggal: ${sanitizeText(state.rxDate.trim())}`);
  }
  if (inscriptioLines.length > 0) {
    sections.push(inscriptioLines.join("\n"));
  }

  // 2. Invocatio (R/), Praescriptio, Signatura (S), Subscriptio (Paraf)
  const drugBlocks: string[] = [];
  for (const row of state.drugs) {
    const p = sanitizeText(row.praescriptio.trim()).replace(/^R\/\s*/i, "");
    const s = sanitizeText(row.signatura.trim()).replace(/^S\s+/i, "");
    if (!p && !s && !row.parafSigned) continue;

    const lines: string[] = [];
    if (p) lines.push(`R/ ${p}`);
    if (s) lines.push(`S ${s}`);
    if (row.parafSigned) {
      lines.push("---------------------------------------- [Paraf Dokter]");
    }
    drugBlocks.push(lines.join("\n"));
  }
  if (drugBlocks.length > 0) {
    sections.push(drugBlocks.join("\n\n"));
  }

  // 3. Pro (Patient Identity & Clinical Details)
  const proLines: string[] = [];
  if (state.proName.trim()) {
    const rawPro = sanitizeText(state.proName.trim()).replace(/^Pro\s*:\s*/i, "");
    proLines.push(`Pro: ${rawPro}`);
  }
  const ageWeightParts: string[] = [];
  if (state.proAge.trim()) {
    ageWeightParts.push(`Usia: ${sanitizeText(state.proAge.trim())}`);
  }
  if (state.proWeight.trim()) {
    const rawBb = sanitizeText(state.proWeight.trim());
    ageWeightParts.push(/kg\b/i.test(rawBb) ? `BB: ${rawBb}` : `BB: ${rawBb} kg`);
  }
  if (ageWeightParts.length > 0) {
    proLines.push(ageWeightParts.join(" | "));
  }
  if (state.proAddress.trim()) {
    proLines.push(`Alamat / Ket: ${sanitizeText(state.proAddress.trim())}`);
  }
  if (proLines.length > 0) {
    sections.push(proLines.join("\n"));
  }

  // 4. Optional Medication Counseling Summary
  if (state.educationNotes.trim()) {
    sections.push(`Edukasi Pasien: ${sanitizeText(state.educationNotes.trim())}`);
  }

  return sections.join("\n\n");
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function PrescriptionPad({
  activeCase,
  mode,
  isSubmitted,
  essayText,
  onEssayChange,
}: PrescriptionPadProps): React.JSX.Element {
  const uid = useId();
  const rx = activeCase.prescription;

  const [inputTab, setInputTab] = useState<"structured" | "freehand">("structured");
  const [formState, setFormState] = useState<RxStructuredState>(createInitialFormState);
  const [isTherapyKeyOpen, setIsTherapyKeyOpen] = useState<boolean>(false);

  // Voice dictation for freehand mode
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [speechInterim, setSpeechInterim] = useState<string>("");
  const [speechError, setSpeechError] = useState<string>("");

  const lastSerializedRef = useRef<string>("");
  const speechRef = useRef<SpeechRecognitionInstance | null>(null);
  const essayRef = useRef<string>(essayText);
  const onEssayChangeRef = useRef<(next: string) => void>(onEssayChange);

  useEffect(() => {
    essayRef.current = essayText;
  }, [essayText]);

  useEffect(() => {
    onEssayChangeRef.current = onEssayChange;
  }, [onEssayChange]);

  const stopSpeechDictation = useCallback(() => {
    if (speechRef.current) {
      try {
        speechRef.current.onresult = null;
        speechRef.current.onerror = null;
        speechRef.current.onend = null;
        speechRef.current.abort();
      } catch {
        // Ignore cleanup exception
      }
      speechRef.current = null;
    }
    setIsRecording(false);
    setSpeechInterim("");
  }, []);

  useEffect(() => {
    setSpeechSupported(Boolean(getSpeechRecognitionCtor()));
    return () => {
      stopSpeechDictation();
    };
  }, [stopSpeechDictation]);

  // Reset Blanko when activeCase changes
  useEffect(() => {
    stopSpeechDictation();
    setFormState(createInitialFormState());
    lastSerializedRef.current = "";
    setIsTherapyKeyOpen(false);
    setSpeechError("");
  }, [activeCase.id, stopSpeechDictation]);

  // Detect external reset (e.g. parent cleared essayText to "" on station restart)
  useEffect(() => {
    if (essayText === "" && lastSerializedRef.current !== "") {
      setFormState(createInitialFormState());
      lastSerializedRef.current = "";
    }
  }, [essayText]);

  useEffect(() => {
    if (isSubmitted) {
      stopSpeechDictation();
    }
  }, [isSubmitted, stopSpeechDictation]);

  const updateForm = (updater: (prev: RxStructuredState) => RxStructuredState) => {
    if (isSubmitted) return;
    setFormState((prev) => {
      const next = updater(prev);
      const serialized = serializePrescriptionForm(next);
      lastSerializedRef.current = serialized;
      onEssayChange(serialized);
      return next;
    });
  };

  const updateDrugRow = (rowId: string, patch: Partial<RxDrugRow>) => {
    updateForm((prev) => ({
      ...prev,
      drugs: prev.drugs.map((r) => (r.id === rowId ? { ...r, ...patch } : r)),
    }));
  };

  const addDrugRow = () => {
    updateForm((prev) => {
      if (prev.drugs.length >= 5) return prev;
      return {
        ...prev,
        drugs: [...prev.drugs, createEmptyDrugRow(prev.drugs.length + 1)],
      };
    });
  };

  const removeDrugRow = (rowId: string) => {
    updateForm((prev) => {
      if (prev.drugs.length <= 1) return prev;
      return {
        ...prev,
        drugs: prev.drugs.filter((r) => r.id !== rowId),
      };
    });
  };

  const fillSampleDoctorHeaderGuided = () => {
    if (mode !== "terpandu" || isSubmitted) return;
    updateForm((prev) => ({
      ...prev,
      doctorName: prev.doctorName || "dr. Dokter Muda FKUI",
      sipNumber: prev.sipNumber || "446/0128/SDK/2026",
      clinicAddress: prev.clinicAddress || "Klinik Pratama Makara UI, Jl. Salemba Raya No. 6, Jakarta Pusat",
      rxDate: prev.rxDate || "Jakarta, 7 Desember 2026",
    }));
  };

  const toggleVoiceDictation = () => {
    if (isSubmitted) return;
    const SpeechCtor = getSpeechRecognitionCtor();
    if (!SpeechCtor) {
      setSpeechError("Peramban ini belum mendukung Web Speech API (gunakan Chrome/Edge atau ketik langsung).");
      return;
    }

    if (isRecording) {
      stopSpeechDictation();
      return;
    }

    stopSpeechDictation();
    setSpeechError("");

    try {
      const rec = new SpeechCtor();
      rec.lang = "id-ID";
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        let finalChunk = "";
        let interimChunk = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i]?.[0]?.transcript || "";
          if (event.results[i].isFinal) {
            finalChunk += `${piece} `;
          } else {
            interimChunk += piece;
          }
        }
        if (finalChunk.trim()) {
          const current = essayRef.current;
          const sep = current && !/\s$/.test(current) ? " " : "";
          const cleaned = sanitizeText(finalChunk).trim();
          onEssayChangeRef.current(`${current}${sep}${cleaned}`);
        }
        setSpeechInterim(sanitizeText(interimChunk).trim());
      };

      rec.onerror = (event) => {
        const code = event?.error || "unknown";
        if (code === "not-allowed" || code === "service-not-allowed") {
          setSpeechError("Izin mikrofon ditolak oleh peramban. Silakan ketik langsung pada lembar resep.");
        } else if (code !== "aborted") {
          setSpeechError(`Dikte suara berhenti (${code}).`);
        }
        stopSpeechDictation();
      };

      rec.onend = () => {
        if (speechRef.current === rec) {
          speechRef.current = null;
          setIsRecording(false);
          setSpeechInterim("");
        }
      };

      speechRef.current = rec;
      rec.start();
      setIsRecording(true);
    } catch {
      setSpeechError("Gagal memulai pengenalan suara.");
      stopSpeechDictation();
    }
  };

  const isGuided = mode === "terpandu";
  const wordCount = countWords(essayText);

  return (
    <div className="rx-pad">
      {/* Patient Clinical Scenario Summary Strip */}
      <section className="rx-context-strip" aria-label="Ringkasan Data Pasien Kasus Peresepan">
        <div className="rx-context-grid">
          <div className="rx-context-item">
            <span className="rx-context-label">PASIEN (USIA / JK)</span>
            <span className="rx-context-val">
              {sanitizeText(activeCase.patientName)} ({activeCase.age} th, {activeCase.sex})
            </span>
          </div>
          <div className="rx-context-item">
            <span className="rx-context-label">NO. RM & TTL</span>
            <span className="rx-context-val">
              {sanitizeText(activeCase.mrn)} · {sanitizeText(activeCase.dob)}
            </span>
          </div>
          <div className="rx-context-item">
            <span className="rx-context-label">BERAT BADAN</span>
            <span className="rx-context-val">
              {rx?.weightKg
                ? /\bkg\b/i.test(rx.weightKg)
                  ? sanitizeText(rx.weightKg)
                  : `${sanitizeText(rx.weightKg)} kg`
                : "Dewasa (lihat skenario)"}
            </span>
          </div>
          <div className="rx-context-item">
            <span className="rx-context-label">RIWAYAT ALERGI OBAT</span>
            <span className="rx-context-val">
              {sanitizeText(rx?.allergyHistory || "Tidak ada riwayat alergi obat")}
            </span>
          </div>
        </div>
        <div className="rx-context-item">
          <span className="rx-context-label">KELUHAN UTAMA & ILUSTRASI KLINIS</span>
          <span className="rx-context-val" style={{ fontWeight: 500 }}>
            {sanitizeText(activeCase.chiefComplaint)}
          </span>
        </div>
      </section>

      {/* Concise 6-Part FKUI Prescription Hints (STRICTLY mode === "terpandu" ONLY before submit!) */}
      {isGuided && !isSubmitted && (
        <section className="rx-hints-panel" aria-label="Panduan 6 Bagian Resep Baku FKUI">
          <div className="rx-hints-head">
            <h3 className="rx-hints-title">
              Panduan Ringkas 6 Bagian Resep FKUI Kurikulum 2024
            </h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="rad-secondary-btn"
                onClick={fillSampleDoctorHeaderGuided}
              >
                Isi Contoh Kop Dokter
              </button>
              {rx && (
                <button
                  type="button"
                  className="rad-secondary-btn"
                  aria-expanded={isTherapyKeyOpen}
                  onClick={() => setIsTherapyKeyOpen((v) => !v)}
                >
                  {isTherapyKeyOpen ? "Sembunyikan Acuan Terapi" : "Lihat Ringkasan Terapi Acuan"}
                </button>
              )}
            </div>
          </div>

          <div className="rx-hints-grid">
            <div className="rx-hint-chip">
              <strong>1. Inscriptio</strong>
              Nama dokter, No. SIP, nama & alamat praktik, serta kota dan tanggal penulisan resep.
            </div>
            <div className="rx-hint-chip">
              <strong>2. Invocatio (R/)</strong>
              Tanda pembuka <em>Recipe</em> (<code>R/</code>) pada awal setiap baris sediaan obat.
            </div>
            <div className="rx-hint-chip">
              <strong>3. Praescriptio</strong>
              Nama obat generik, bentuk sediaan, kekuatan dosis, dan jumlah obat (<code>No.</code> Romawi).
            </div>
            <div className="rx-hint-chip">
              <strong>4. Signatura (S)</strong>
              Aturan pakai lengkap: frekuensi per hari, jumlah tiap pemberian, rute/lokasi, dan waktu minum.
            </div>
            <div className="rx-hint-chip">
              <strong>5. Subscriptio & Paraf</strong>
              Garis penutup dan paraf dokter untuk setiap sediaan obat yang diresepkan.
            </div>
            <div className="rx-hint-chip">
              <strong>6. Pro (Identitas Pasien)</strong>
              Nama lengkap pasien, usia/umur, berat badan (terutama anak), alamat, dan keterangan alergi.
            </div>
          </div>

          {isTherapyKeyOpen && rx && (
            <div className="rad-key-point" style={{ marginTop: 4 }}>
              <span className="rad-key-point__tag">
                Diagnosis Kerja: {sanitizeText(rx.diagnosis)}
              </span>
              {sanitizeText(rx.expectedDrugsSummary)}
            </div>
          )}
        </section>
      )}

      {/* Mode Switcher Bar (Active Station Only) */}
      {!isSubmitted && (
        <div className="rx-mode-bar">
          <div className="rx-tabs" role="tablist" aria-label="Pilih cara penulisan blanko resep">
            <button
              type="button"
              role="tab"
              className="rx-tab-btn"
              aria-selected={inputTab === "structured"}
              onClick={() => setInputTab("structured")}
            >
              Blanko Resep Terstruktur
            </button>
            <button
              type="button"
              role="tab"
              className="rx-tab-btn"
              aria-selected={inputTab === "freehand"}
              onClick={() => setInputTab("freehand")}
            >
              Lembar Tulis Bebas
            </button>
          </div>
          <span className="rad-word-counter" aria-live="polite">
            {wordCount} kata tersinkronisasi
          </span>
        </div>
      )}

      {/* Main Blanko Resep Area (Single Active Pad before submit; Side-by-Side Comparison after submit!) */}
      <div className={`rx-compare-layout ${isSubmitted ? "is-submitted" : ""}`}>
        {isSubmitted ? (
          <>
            {/* LEFT POST-SUBMIT CARD: Student's Submitted Prescription */}
            <section className="rx-paper-sheet" aria-label="Blanko Resep Anda yang Dikumpulkan">
              <div className="rx-sheet-banner">
                <h3 className="rx-sheet-title">Blanko Resep Anda (Terkumpul)</h3>
                <span className="rx-sheet-tag">Naskah Mahasiswa</span>
              </div>
              {essayText.trim() ? (
                <pre className="rx-sample-pre">{sanitizeText(essayText)}</pre>
              ) : (
                <div className="rad-key-point" role="status">
                  Belum ada naskah resep yang ditulis saat station berakhir. Bandingkan dengan contoh resep baku FKUI di sebelah kanan.
                </div>
              )}
            </section>

            {/* RIGHT POST-SUBMIT CARD: Official FKUI Sample Prescription */}
            <section className="rx-paper-sheet" aria-label="Contoh Resep Baku FKUI Kurikulum 2024">
              <div className="rx-sheet-banner">
                <h3 className="rx-sheet-title">Contoh Resep Baku FKUI Kurikulum 2024</h3>
                <span className="rx-sheet-tag">Kunci Standar</span>
              </div>
              {rx ? (
                <>
                  <div className="rad-key-point">
                    <span className="rad-key-point__tag">
                      Diagnosis: {sanitizeText(rx.diagnosis)}
                    </span>
                    {sanitizeText(rx.expectedDrugsSummary)}
                  </div>
                  <pre className="rx-sample-pre">{sanitizeText(rx.samplePrescription)}</pre>
                </>
              ) : (
                <div className="rad-key-point">
                  Data contoh resep tidak tersedia pada kasus ini.
                </div>
              )}
            </section>
          </>
        ) : inputTab === "structured" ? (
          /* ACTIVE STRUCTURED BLANKO RESEP DOKTER FKUI */
          <section className="rx-paper-sheet" aria-label="Blanko Resep Dokter FKUI">
            <div className="rx-sheet-banner">
              <h3 className="rx-sheet-title">BLANKO RESEP DOKTER</h3>
              <span className="rx-sheet-tag">FKUI Kurikulum 2024</span>
            </div>

            {/* Bagian 1: Inscriptio */}
            <div className="rx-section-block">
              {isGuided && <h4 className="rx-part-heading">Inscriptio (Identitas Dokter & Tanggal)</h4>}
              <div className="rx-fields-2col">
                <div className="rx-field">
                  <label htmlFor={`${uid}-doc-name`} className="rx-label">
                    Nama Dokter
                  </label>
                  <input
                    id={`${uid}-doc-name`}
                    type="text"
                    className="rx-input"
                    value={formState.doctorName}
                    onChange={(e) =>
                      updateForm((prev) => ({ ...prev, doctorName: sanitizeText(e.target.value) }))
                    }
                    placeholder={isGuided ? "Contoh: dr. Andi Pratama" : ""}
                  />
                </div>
                <div className="rx-field">
                  <label htmlFor={`${uid}-doc-sip`} className="rx-label">
                    Nomor SIP
                  </label>
                  <input
                    id={`${uid}-doc-sip`}
                    type="text"
                    className="rx-input"
                    value={formState.sipNumber}
                    onChange={(e) =>
                      updateForm((prev) => ({ ...prev, sipNumber: sanitizeText(e.target.value) }))
                    }
                    placeholder={isGuided ? "Contoh: 446/0128/SDK/2026" : ""}
                  />
                </div>
                <div className="rx-field">
                  <label htmlFor={`${uid}-clinic`} className="rx-label">
                    Nama & Alamat Praktik
                  </label>
                  <input
                    id={`${uid}-clinic`}
                    type="text"
                    className="rx-input"
                    value={formState.clinicAddress}
                    onChange={(e) =>
                      updateForm((prev) => ({ ...prev, clinicAddress: sanitizeText(e.target.value) }))
                    }
                    placeholder={isGuided ? "Contoh: Klinik Makara UI, Jl. Salemba Raya No. 6" : ""}
                  />
                </div>
                <div className="rx-field">
                  <label htmlFor={`${uid}-date`} className="rx-label">
                    Kota & Tanggal Resep
                  </label>
                  <input
                    id={`${uid}-date`}
                    type="text"
                    className="rx-input"
                    value={formState.rxDate}
                    onChange={(e) =>
                      updateForm((prev) => ({ ...prev, rxDate: sanitizeText(e.target.value) }))
                    }
                    placeholder={isGuided ? "Contoh: Jakarta, 7 Desember 2026" : ""}
                  />
                </div>
              </div>
            </div>

            {/* Bagian 2-5: Invocatio (R/), Praescriptio, Signatura (S), Subscriptio (Paraf) */}
            <div className="rx-section-block">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                <h4 className="rx-part-heading">
                  {isGuided
                    ? "Invocatio (R/), Praescriptio, Signatura (S) & Paraf"
                    : "Daftar Sediaan Obat (R/)"}
                </h4>
                {formState.drugs.length < 5 && (
                  <button
                    type="button"
                    className="rad-secondary-btn"
                    onClick={addDrugRow}
                  >
                    + Tambah Baris R/ Obat
                  </button>
                )}
              </div>

              <div className="rx-drug-list">
                {formState.drugs.map((row, idx) => (
                  <div key={row.id} className="rx-drug-row">
                    <div className="rx-invocatio-mark" aria-hidden="true">
                      R/
                    </div>
                    <div className="rx-drug-fields">
                      <div className="rx-field">
                        <label htmlFor={`${uid}-prae-${row.id}`} className="rx-label">
                          {isGuided
                            ? `Obat #${idx + 1} - Praescriptio (Nama Generik, Sediaan, Dosis, Jumlah No. Romawi)`
                            : `Baris R/ #${idx + 1}`}
                        </label>
                        <input
                          id={`${uid}-prae-${row.id}`}
                          type="text"
                          className="rx-input"
                          value={row.praescriptio}
                          onChange={(e) =>
                            updateDrugRow(row.id, { praescriptio: sanitizeText(e.target.value) })
                          }
                          placeholder={
                            isGuided
                              ? "Contoh: Amoxicillin tab 500 mg No. XV"
                              : ""
                          }
                        />
                      </div>

                      <div className="rx-field">
                        <label htmlFor={`${uid}-sig-${row.id}`} className="rx-label">
                          {isGuided
                            ? "Signatura (Frekuensi, Dosis Sekali Pakai, Rute/Lokasi & Waktu)"
                            : "Signatura (S)"}
                        </label>
                        <div className="rx-signatura-wrap">
                          <span className="rx-signatura-s" aria-hidden="true">
                            S
                          </span>
                          <input
                            id={`${uid}-sig-${row.id}`}
                            type="text"
                            className="rx-input"
                            value={row.signatura}
                            onChange={(e) =>
                              updateDrugRow(row.id, { signatura: sanitizeText(e.target.value) })
                            }
                            placeholder={
                              isGuided
                                ? "Contoh: 3 dd tab I p.c. habiskan"
                                : ""
                            }
                          />
                        </div>
                      </div>

                      <div className="rx-subscriptio-bar">
                        <button
                          type="button"
                          className="rx-paraf-btn"
                          aria-pressed={row.parafSigned}
                          onClick={() => updateDrugRow(row.id, { parafSigned: !row.parafSigned })}
                        >
                          {row.parafSigned ? (
                            <>
                              <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                                <polyline points="4,10.5 8.2,14.5 16,6" />
                              </svg>
                              Paraf Dokter Tertanda
                            </>
                          ) : (
                            "Bubuhkan Paraf Dokter"
                          )}
                        </button>

                        {formState.drugs.length > 1 && (
                          <button
                            type="button"
                            className="rx-remove-btn"
                            onClick={() => removeDrugRow(row.id)}
                          >
                            Hapus R/ #{idx + 1}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bagian 6: Pro (Identitas & Data Klinis Pasien) */}
            <div className="rx-section-block rx-section-block--last">
              <h4 className="rx-part-heading">
                {isGuided ? "Pro (Identitas & Keterangan Pasien)" : "Pro"}
              </h4>
              <div className="rx-fields-2col">
                <div className="rx-field">
                  <label htmlFor={`${uid}-pro-name`} className="rx-label">
                    Pro (Nama Pasien)
                  </label>
                  <input
                    id={`${uid}-pro-name`}
                    type="text"
                    className="rx-input"
                    value={formState.proName}
                    onChange={(e) =>
                      updateForm((prev) => ({ ...prev, proName: sanitizeText(e.target.value) }))
                    }
                    placeholder={isGuided ? `Contoh: ${sanitizeText(activeCase.patientName)}` : ""}
                  />
                </div>
                <div className="rx-field">
                  <label htmlFor={`${uid}-pro-age`} className="rx-label">
                    Usia / Umur
                  </label>
                  <input
                    id={`${uid}-pro-age`}
                    type="text"
                    className="rx-input"
                    value={formState.proAge}
                    onChange={(e) =>
                      updateForm((prev) => ({ ...prev, proAge: sanitizeText(e.target.value) }))
                    }
                    placeholder={isGuided ? `Contoh: ${activeCase.age} tahun` : ""}
                  />
                </div>
                <div className="rx-field">
                  <label htmlFor={`${uid}-pro-bb`} className="rx-label">
                    Berat Badan (kg)
                  </label>
                  <input
                    id={`${uid}-pro-bb`}
                    type="text"
                    className="rx-input"
                    value={formState.proWeight}
                    onChange={(e) =>
                      updateForm((prev) => ({ ...prev, proWeight: sanitizeText(e.target.value) }))
                    }
                    placeholder={
                      isGuided
                        ? rx?.weightKg
                          ? `Contoh: ${/\bkg\b/i.test(rx.weightKg) ? rx.weightKg : `${rx.weightKg} kg`}`
                          : "Contoh: 60 kg"
                        : ""
                    }
                  />
                </div>
                <div className="rx-field">
                  <label htmlFor={`${uid}-pro-addr`} className="rx-label">
                    Alamat & Keterangan Alergi
                  </label>
                  <input
                    id={`${uid}-pro-addr`}
                    type="text"
                    className="rx-input"
                    value={formState.proAddress}
                    onChange={(e) =>
                      updateForm((prev) => ({ ...prev, proAddress: sanitizeText(e.target.value) }))
                    }
                    placeholder={isGuided ? "Contoh: Jl. Cikini No. 10 Jakarta (Alergi: disangkal)" : ""}
                  />
                </div>
                <div className="rx-field rx-field--full">
                  <label htmlFor={`${uid}-edu`} className="rx-label">
                    {isGuided
                      ? "Ringkasan Edukasi Obat kepada Pasien (Cara Pakai, Durasi, Efek Samping Umum)"
                      : "Catatan Edukasi Obat (Opsional)"}
                  </label>
                  <textarea
                    id={`${uid}-edu`}
                    rows={2}
                    className="rx-input"
                    style={{ minHeight: 68, resize: "vertical" }}
                    value={formState.educationNotes}
                    onChange={(e) =>
                      updateForm((prev) => ({ ...prev, educationNotes: sanitizeText(e.target.value) }))
                    }
                    placeholder={
                      isGuided
                        ? "Contoh: Jelaskan nama & fungsi obat, cara tetes/minum, lama terapi sampai habis, dan antisipasi bila dosis terlewat."
                        : ""
                    }
                  />
                </div>
              </div>
            </div>
          </section>
        ) : (
          /* FREEHAND SINGLE-SHEET PRESCRIPTION COMPOSER */
          <section className="rx-paper-sheet" aria-label="Lembar Tulis Bebas Resep Dokter">
            <div className="rx-sheet-banner">
              <h3 className="rx-sheet-title">BLANKO RESEP DOKTER (TULIS BEBAS)</h3>
              <span className="rx-sheet-tag">FKUI Kurikulum 2024</span>
            </div>

            <div className="rad-composer-bar">
              <button
                type="button"
                className="rad-voice-btn"
                aria-pressed={isRecording}
                onClick={toggleVoiceDictation}
                title={speechSupported ? "Dikte suara Bahasa Indonesia (id-ID)" : "Cek dukungan dikte suara"}
              >
                {isRecording ? (
                  <>
                    <span className="rad-rec-dot" aria-hidden="true" />
                    Hentikan Dikte Suara
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <rect x="7" y="2.5" width="6" height="10" rx="3" />
                      <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0" />
                      <line x1="10" y1="15" x2="10" y2="18" />
                      <line x1="7" y1="18" x2="13" y2="18" />
                    </svg>
                    Dikte Suara (id-ID)
                  </>
                )}
              </button>

              {essayText.trim().length > 0 && (
                <button
                  type="button"
                  className="rad-secondary-btn"
                  onClick={() => {
                    setFormState(createInitialFormState());
                    lastSerializedRef.current = "";
                    onEssayChange("");
                  }}
                >
                  Kosongkan Resep
                </button>
              )}
            </div>

            {isRecording && (
              <div className="rad-speech-banner rad-speech-banner--live" role="status" aria-live="polite">
                {speechInterim
                  ? `Mendikte (id-ID): "${speechInterim}..."`
                  : "Mikrofon aktif. Ucapkan isi resep atau poin edukasi obat..."}
              </div>
            )}
            {!isRecording && speechError && (
              <div className="rad-speech-banner rad-speech-banner--error" role="alert">
                {speechError}
              </div>
            )}

            <div>
              <label htmlFor={`${uid}-rx-freehand`} className="rx-label" style={{ display: "block", marginBottom: 6 }}>
                Naskah Lengkap Blanko Resep
              </label>
              <textarea
                id={`${uid}-rx-freehand`}
                className="rad-essay-textarea"
                style={{ fontFamily: "var(--rw-font-mono)", minHeight: 300 }}
                value={essayText}
                onChange={(e) => onEssayChange(sanitizeText(e.target.value))}
                placeholder={
                  isGuided
                    ? "dr. ...\nSIP: ...\nPraktik: ...\nTanggal: ...\n\nR/ ...\nS ...\n[Paraf Dokter]\n\nPro: ...\nUsia: ... | BB: ... kg\nAlamat: ..."
                    : ""
                }
              />
            </div>
          </section>
        )}
      </div>

      {/* Live Preview of Synced essayText when in Structured Mode */}
      {!isSubmitted && inputTab === "structured" && essayText.trim().length > 0 && (
        <details className="rx-live-preview">
          <summary>
            <span>Pratinjau Naskah Resep Terformat yang Akan Dinilai</span>
            <span className="rad-word-counter">{wordCount} kata</span>
          </summary>
          <pre className="rx-sample-pre" style={{ marginTop: 10 }}>
            {essayText}
          </pre>
        </details>
      )}
    </div>
  );
}
