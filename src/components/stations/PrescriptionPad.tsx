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

  const [isTherapyKeyOpen, setIsTherapyKeyOpen] = useState<boolean>(false);

  // Voice dictation for Blanko Kertas Resep Free-Text
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [speechInterim, setSpeechInterim] = useState<string>("");
  const [speechError, setSpeechError] = useState<string>("");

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

  // Reset helper state when activeCase changes
  useEffect(() => {
    stopSpeechDictation();
    setIsTherapyKeyOpen(false);
    setSpeechError("");
  }, [activeCase.id, stopSpeechDictation]);

  useEffect(() => {
    if (isSubmitted) {
      stopSpeechDictation();
    }
  }, [isSubmitted, stopSpeechDictation]);

  const toggleVoiceDictation = () => {
    if (isSubmitted) return;
    const SpeechCtor = getSpeechRecognitionCtor();
    if (!SpeechCtor) {
      setSpeechError(
        "Peramban ini belum mendukung Web Speech API (gunakan Chrome/Edge atau ketik langsung pada blanko resep)."
      );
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
          setSpeechError(
            "Izin mikrofon ditolak oleh peramban. Silakan ketik langsung pada blanko kertas resep."
          );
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
      {/* Public Clinical Case Vignette Strip (Zero Allergy/Weight/Tilik Spoilers Before Asking Patient) */}
      <section
        className="rx-context-strip"
        aria-label="Ringkasan Skenario Klinis Pasien"
      >
        <div className="rx-context-grid">
          <div className="rx-context-item">
            <span className="rx-context-label">PASIEN (USIA / JK)</span>
            <span className="rx-context-val">
              {sanitizeText(activeCase.patientName)} ({activeCase.age} th,{" "}
              {sanitizeText(activeCase.sex)})
            </span>
          </div>
          <div className="rx-context-item">
            <span className="rx-context-label">NO. RM &amp; TTL</span>
            <span className="rx-context-val">
              {sanitizeText(activeCase.mrn)} | {sanitizeText(activeCase.dob)}
            </span>
          </div>
        </div>
        <div className="rx-context-item">
          <span className="rx-context-label">KELUHAN &amp; RINGKASAN KASUS</span>
          <span className="rx-context-val" style={{ fontWeight: 500 }}>
            {sanitizeText(activeCase.chiefComplaint)}{" "}
            {sanitizeText(activeCase.historyBrief)}
          </span>
        </div>
      </section>

      {/* Optional Collapsed Reminder of 6 Prescription Components (STRICTLY mode === "terpandu" ONLY!) */}
      {isGuided && !isSubmitted && (
        <details className="rx-live-preview">
          <summary>
            <span>Bantuan Pengingat 6 Unsur Resep (Mode Terpandu)</span>
          </summary>
          <div className="rx-hints-panel" style={{ marginTop: 10 }}>
            <div className="rx-hints-head">
              <h3 className="rx-hints-title">
                Pengingat 6 Unsur Blanko Resep FKUI Kurikulum 2024
              </h3>
              {rx && (
                <button
                  type="button"
                  className="rad-secondary-btn"
                  aria-expanded={isTherapyKeyOpen}
                  onClick={() => setIsTherapyKeyOpen((v) => !v)}
                >
                  {isTherapyKeyOpen
                    ? "Sembunyikan Acuan Terapi"
                    : "Lihat Ringkasan Terapi Acuan"}
                </button>
              )}
            </div>

            <div className="rx-hints-grid">
              <div className="rx-hint-chip">
                <strong>1. Inscriptio</strong>
                Nama dokter, nomor SIP, nama &amp; alamat tempat praktik, serta kota dan tanggal resep.
              </div>
              <div className="rx-hint-chip">
                <strong>2. Invocatio (R/)</strong>
                Tanda pembuka <em>Recipe</em> (<code>R/</code>) pada awal setiap baris sediaan obat.
              </div>
              <div className="rx-hint-chip">
                <strong>3. Praescriptio</strong>
                Nama generik obat, bentuk sediaan, kekuatan dosis, dan jumlah obat (<code>No.</code> angka Romawi).
              </div>
              <div className="rx-hint-chip">
                <strong>4. Signatura (S)</strong>
                Aturan pakai lengkap: frekuensi harian, takaran tiap pemberian, rute/lokasi spesifik, dan waktu pakai.
              </div>
              <div className="rx-hint-chip">
                <strong>5. Subscriptio &amp; Paraf</strong>
                Garis penutup dan tanda paraf dokter untuk setiap sediaan obat yang ditulis.
              </div>
              <div className="rx-hint-chip">
                <strong>6. Pro (Identitas Pasien)</strong>
                Nama lengkap pasien, usia/umur, berat badan aktual (wajib pada anak), dan alamat.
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
          </div>
        </details>
      )}

      {/* Main Blanko Resep Area: Authentic Blank Lined Sheet Before Submit; Side-by-Side Comparison After Submit */}
      <div className={`rx-compare-layout ${isSubmitted ? "is-submitted" : ""}`}>
        {isSubmitted ? (
          <>
            {/* LEFT POST-SUBMIT CARD: Student's Submitted Prescription */}
            <section
              className="rx-paper-sheet"
              aria-label="Blanko Resep Anda yang Dikumpulkan"
            >
              <div className="rx-sheet-banner">
                <h3 className="rx-sheet-title">Blanko Resep Anda (Terkumpul)</h3>
                <span className="rx-sheet-tag">Naskah Mahasiswa</span>
              </div>
              {essayText.trim() ? (
                <pre className="rx-sample-pre">{sanitizeText(essayText)}</pre>
              ) : (
                <div className="rad-key-point" role="status">
                  Belum ada naskah resep yang ditulis saat stasiun berakhir. Bandingkan dengan contoh resep baku FKUI di sebelah kanan.
                </div>
              )}
            </section>

            {/* RIGHT POST-SUBMIT CARD: Official FKUI Sample Prescription */}
            <section
              className="rx-paper-sheet"
              aria-label="Contoh Resep Baku FKUI Kurikulum 2024"
            >
              <div className="rx-sheet-banner">
                <h3 className="rx-sheet-title">
                  Contoh Resep Baku FKUI Kurikulum 2024
                </h3>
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
                  <pre className="rx-sample-pre">
                    {sanitizeText(rx.samplePrescription)}
                  </pre>
                </>
              ) : (
                <div className="rad-key-point">
                  Data contoh resep tidak tersedia pada kasus ini.
                </div>
              )}
            </section>
          </>
        ) : (
          /* AUTHENTIC BLANK LINED PRESCRIPTION PAD (PURE FREE-TEXT, ZERO CONTEKAN) */
          <section
            className="rx-paper-sheet"
            aria-label="Blanko Kertas Resep Kosong (Free-Text)"
          >
            <div className="rx-sheet-banner">
              <h3 className="rx-sheet-title">
                BLANKO KERTAS RESEP KOSONG (FREE-TEXT)
              </h3>
              <span className="rad-word-counter" aria-live="polite">
                {wordCount} kata
              </span>
            </div>

            <div className="rad-composer-bar">
              <button
                type="button"
                className="rad-voice-btn"
                aria-pressed={isRecording}
                onClick={toggleVoiceDictation}
                title={
                  speechSupported
                    ? "Dikte suara Bahasa Indonesia (id-ID)"
                    : "Cek dukungan dikte suara"
                }
              >
                {isRecording ? (
                  <>
                    <span className="rad-rec-dot" aria-hidden="true" />
                    Hentikan Dikte Suara
                  </>
                ) : (
                  <>
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      aria-hidden="true"
                    >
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
                  onClick={() => onEssayChange("")}
                >
                  Kosongkan Blanko
                </button>
              )}
            </div>

            {isRecording && (
              <div
                className="rad-speech-banner rad-speech-banner--live"
                role="status"
                aria-live="polite"
              >
                {speechInterim
                  ? `Mendikte (id-ID): "${speechInterim}..."`
                  : "Mikrofon aktif (Bahasa Indonesia). Ucapkan isi naskah resep Anda..."}
              </div>
            )}
            {!isRecording && speechError && (
              <div
                className="rad-speech-banner rad-speech-banner--error"
                role="alert"
              >
                {speechError}
              </div>
            )}

            <div>
              <label
                htmlFor={`${uid}-rx-blanko-freetext`}
                className="rx-label"
                style={{ display: "block", marginBottom: 6 }}
              >
                Lembar Blanko Kertas Resep
              </label>
              <textarea
                id={`${uid}-rx-blanko-freetext`}
                className="rad-essay-textarea"
                style={{
                  fontFamily: "var(--rw-font-mono)",
                  fontSize: "0.9375rem",
                  lineHeight: "32px",
                  padding: "6px 14px",
                  minHeight: "384px",
                  backgroundColor: "var(--rx-paper-bg)",
                  color: "var(--rx-paper-ink)",
                  backgroundImage:
                    "repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, var(--rx-paper-rule) 31px, var(--rx-paper-rule) 32px)",
                  backgroundAttachment: "local",
                }}
                value={essayText}
                onChange={(e) => onEssayChange(sanitizeText(e.target.value))}
                placeholder="Tuliskan naskah resep dokter secara lengkap pada lembar blanko kosong ini..."
              />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
