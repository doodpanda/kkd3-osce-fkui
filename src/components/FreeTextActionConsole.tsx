"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import type {
  ClinicalCaseScenario,
  OsceRoomState,
  SimMode,
  StationDefinition
} from "@/types/osce";

export interface ConsoleExecutedStep {
  seq: number;
  actionId: string;
  actionLabel: string;
  clinicalReadout: string;
  timestampSec: number;
}

export interface ConsoleLogEntry {
  id: string;
  timestampSec: number;
  studentText: string;
  narrative?: string;
  usedAi?: boolean;
  steps: ConsoleExecutedStep[];
  note?: string;
  haltedGuideMessage?: string;
}

export interface PlaybackQueueStatus {
  phase: "translating" | "animating";
  stepIndex: number;
  totalSteps: number;
  stepLabel: string;
}

export interface FreeTextActionConsoleProps {
  station: StationDefinition;
  activeCase: ClinicalCaseScenario;
  mode: SimMode;
  roomState: OsceRoomState;
  performedCount: number;
  completedTilikCount: number;
  partialTilikCount?: number;
  totalTilikCount: number;
  guidedHintText: string;
  hintRevealed: boolean;
  onToggleHint: () => void;
  guideAlert: string | null;
  onDismissGuideAlert: () => void;
  interactionLog: ConsoleLogEntry[];
  playbackStatus: PlaybackQueueStatus | null;
  onSubmitFreeText: (rawText: string) => Promise<void>;
  closingSummaryNote: string;
  onClosingSummaryChange: (next: string) => void;
}

interface SpeechRecognitionResultItemLike {
  isFinal: boolean;
  0?: { transcript?: string };
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultItemLike>;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function sanitizeNoEmDash(text: string): string {
  return text.replace(/\u2014/g, " - ");
}

function formatClock(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function FreeTextActionConsole({
  station,
  activeCase,
  mode,
  roomState,
  performedCount,
  completedTilikCount,
  partialTilikCount = 0,
  totalTilikCount,
  guidedHintText,
  hintRevealed,
  onToggleHint,
  guideAlert,
  onDismissGuideAlert,
  interactionLog,
  playbackStatus,
  onSubmitFreeText,
  closingSummaryNote,
  onClosingSummaryChange
}: FreeTextActionConsoleProps): React.JSX.Element {
  const inputId = useId();
  const summaryId = useId();

  const [inputText, setInputText] = useState<string>("");
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);
  const [isDictating, setIsDictating] = useState<boolean>(false);
  const [speechStatusMsg, setSpeechStatusMsg] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const dictationBaseRef = useRef<string>("");
  const finalizedChunksRef = useRef<string>("");
  const logFeedRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setSpeechSupported(Boolean(getSpeechRecognitionCtor()));
  }, []);

  const stopDictation = useCallback(() => {
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        // Ignore stop errors when recognition already ended
      }
    }
    setIsDictating(false);
  }, []);

  useEffect(() => {
    return () => {
      stopDictation();
    };
  }, [stopDictation]);

  // Reset local draft when switching case
  useEffect(() => {
    stopDictation();
    setInputText("");
    setSpeechStatusMsg(null);
  }, [activeCase.id, station.id, stopDictation]);

  // Auto-scroll clinical log feed when new entries or sequential 3D steps stream in
  const totalLoggedSteps = interactionLog.reduce((acc, item) => acc + item.steps.length, 0);
  useEffect(() => {
    const el = logFeedRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: "smooth"
    });
  }, [interactionLog.length, totalLoggedSteps, playbackStatus?.stepIndex, playbackStatus?.phase]);

  const handleToggleDictation = () => {
    if (isDictating) {
      stopDictation();
      setSpeechStatusMsg(null);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setSpeechStatusMsg(
        "Browser ini belum mendukung dikte suara Web Speech API. Gunakan Chrome/Edge atau ketik langsung."
      );
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang = "id-ID";
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      dictationBaseRef.current = inputText.trim();
      finalizedChunksRef.current = "";
      setSpeechStatusMsg("Mendengarkan dikte Bahasa Indonesia (id-ID)...");

      rec.onresult = (event: SpeechRecognitionEventLike) => {
        let newFinal = "";
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const item = event.results[i];
          const transcript = item?.[0]?.transcript || "";
          if (item?.isFinal) {
            newFinal += `${transcript} `;
          } else {
            interim += transcript;
          }
        }
        if (newFinal) {
          finalizedChunksRef.current = `${finalizedChunksRef.current} ${newFinal}`.trim();
        }
        const combinedDictated = [finalizedChunksRef.current, interim.trim()]
          .filter(Boolean)
          .join(" ");
        const merged = [dictationBaseRef.current, combinedDictated]
          .filter(Boolean)
          .join(" ");
        setInputText(sanitizeNoEmDash(merged));
      };

      rec.onerror = (ev: { error?: string }) => {
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          setSpeechStatusMsg("Akses mikrofon ditolak. Izinkan mikrofon pada browser untuk dikte.");
        } else if (ev.error && ev.error !== "aborted" && ev.error !== "no-speech") {
          setSpeechStatusMsg(`Dikte suara terhenti (${ev.error}). Anda tetap dapat mengetik manual.`);
        }
        setIsDictating(false);
        recognitionRef.current = null;
      };

      rec.onend = () => {
        setIsDictating(false);
        setSpeechStatusMsg(null);
        recognitionRef.current = null;
      };

      recognitionRef.current = rec;
      rec.start();
      setIsDictating(true);
    } catch {
      setSpeechStatusMsg("Tidak dapat memulai mikrofon pada perangkat ini.");
      setIsDictating(false);
    }
  };

  const isBusy = playbackStatus !== null;

  const submitCurrentText = useCallback(async () => {
    const clean = sanitizeNoEmDash(inputText).trim();
    if (!clean || isBusy) return;

    if (isDictating) {
      stopDictation();
      setSpeechStatusMsg(null);
    }

    setInputText("");
    await onSubmitFreeText(clean);
    textareaRef.current?.focus();
  }, [inputText, isBusy, isDictating, onSubmitFreeText, stopDictation]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitCurrentText();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      e.key === "Enter" &&
      !e.shiftKey &&
      !e.nativeEvent.isComposing
    ) {
      e.preventDefault();
      if (!isBusy && inputText.trim().length > 0) {
        void submitCurrentText();
      }
    }
  };

  const progressPct =
    totalTilikCount > 0
      ? Math.min(100, Math.round((completedTilikCount / totalTilikCount) * 100))
      : 0;

  const consoleSubhint =
    station.id === "radiologi"
      ? "Ketik komunikasi awal, persiapan tangan, dan pemasangan film di sini; tuliskan uraian bacaan foto pada Lembar Essay Pelaporan Radiologi."
      : station.id === "resep"
        ? "Ketik dialog anamnesis alergi/berat badan dan edukasi obat kepada pasien di sini; tuliskan resep dokter pada Blanko Kertas Resep."
        : "Ketik bebas kalimat komunikasi ke pasien maupun manuver klinis yang Anda kerjakan dengan bahasa sendiri tanpa pilihan tombol tilik.";

  const showOptionalSummaryDrawer =
    station.id !== "radiologi" && station.id !== "resep";

  return (
    <div className="ft-console-stack">
      {/* ==================================================================
          COACH TERPANDU CARD (ONLY IN MODE SIMULASI TERPANDU - ZERO SPOILER LIST)
          ================================================================== */}
      {mode === "terpandu" && (
        <section className="sim-panel-card coach-terpandu-card" aria-labelledby="coach-terpandu-heading">
          <div className="station-meta-row">
            <h2 id="coach-terpandu-heading" className="coach-card-title">
              Coach Simulasi Terpandu
            </h2>
            <span className="pill-badge pill-core font-mono">
              Progres Tilik: {completedTilikCount} penuh
              {partialTilikCount > 0 ? ` (+${partialTilikCount} parsial)` : ""} / {totalTilikCount} poin
            </span>
          </div>

          <div
            className="coach-progress-track"
            role="progressbar"
            aria-label="Progres pemenuhan daftar tilik stasiun"
            aria-valuemin={0}
            aria-valuemax={totalTilikCount}
            aria-valuenow={completedTilikCount}
          >
            <div
              className="coach-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="coach-actions-row">
            <span className="field-hint">
              Latih daya ingat urutan klinis Anda dengan mengetik bebas tanpa daftar bocoran langkah.
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={onToggleHint}
              aria-expanded={hintRevealed}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M9.5 9.5a2.5 2.5 0 0 1 4.6 1.3c0 1.7-2.1 2.1-2.1 3.4" />
                <circle cx="12" cy="17.2" r="0.8" fill="currentColor" />
              </svg>
              {hintRevealed
                ? "Sembunyikan Petunjuk"
                : "Beri Petunjuk Arah Berikutnya (Hint)"}
            </button>
          </div>

          {hintRevealed && (
            <div className="coach-hint-box" role="status">
              {sanitizeNoEmDash(guidedHintText)}
            </div>
          )}

          {guideAlert && (
            <div className="guide-block-alert" role="alert">
              <div className="station-meta-row">
                <strong>Koreksi Prasyarat Daftar Tilik (Coach Terpandu)</strong>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={onDismissGuideAlert}
                >
                  Tutup
                </button>
              </div>
              <p>{sanitizeNoEmDash(guideAlert)}</p>
              <span className="field-hint">
                Ketik tindakan prasyarat tersebut pada kotak perintah di bawah untuk melanjutkan urutan.
              </span>
            </div>
          )}
        </section>
      )}

      {/* ==================================================================
          MAIN FREE-TEXT INTERACTION LOG & 3D TRANSLATION INPUT CONSOLE
          ================================================================== */}
      <section className="sim-panel-card ft-console-card" aria-labelledby="ft-console-heading">
        <div className="station-meta-row">
          <div>
            <h2 id="ft-console-heading" style={{ fontSize: "var(--text-base)" }}>
              Log Interaksi &amp; Temuan Klinis
            </h2>
            <p className="field-hint" style={{ marginTop: "0.18rem" }}>
              {consoleSubhint}
            </p>
          </div>
          <span className="pill-badge font-mono">
            {performedCount} aksi 3D
          </span>
        </div>

        {/* Chronological Interaction & Clinical Readout Stream */}
        <div
          ref={logFeedRef}
          className="ft-log-feed"
          role="log"
          aria-live="polite"
          aria-label="Riwayat interaksi dokter-pasien dan hasil pemeriksaan fisik"
        >
          <article className="ft-log-initial">
            <div className="station-meta-row">
              <span className="ft-log-role">SITUASI RUANG OSCE</span>
              <span className="font-mono field-hint">00:00</span>
            </div>
            <p className="ft-log-readout-primary">
              { `${activeCase.patientName} (${activeCase.age} th, ${activeCase.sex}) berada di ruang stasiun OSCE.` }
            </p>
            <p className="field-hint">
              Silakan mulai interaksi atau tindakan pemeriksaan Anda menggunakan kalimat bebas Bahasa Indonesia.
            </p>
          </article>

          {interactionLog.map((entry) => (
            <article key={entry.id} className="ft-log-entry">
              <div className="ft-student-bubble">
                <div className="station-meta-row">
                  <span className="ft-log-role ft-role-doctor">ANDA (DOKTER MUDA)</span>
                  <div className="ft-entry-meta">
                    {entry.steps.length > 0 && (
                      <span className="ft-ai-tag font-mono">
                        {entry.usedAi ? "AI -> 3D" : "NLU -> 3D"} ({entry.steps.length})
                      </span>
                    )}
                    <span className="font-mono field-hint">
                      {formatClock(entry.timestampSec)}
                    </span>
                  </div>
                </div>
                <p className="ft-student-utterance">{entry.studentText}</p>
              </div>

              {entry.narrative && entry.steps.length > 0 && (
                <p className="ft-narrative-line">{sanitizeNoEmDash(entry.narrative)}</p>
              )}

              {entry.steps.length > 0 && (
                <ol className="ft-steps-list">
                  {entry.steps.map((st) => (
                    <li key={`${entry.id}_${st.seq}_${st.actionId}`} className="ft-step-card">
                      <div className="ft-step-header">
                        <span className="ft-step-seq font-mono">Aksi #{st.seq}</span>
                        <strong className="ft-step-title">{st.actionLabel}</strong>
                      </div>
                      <p className="ft-step-readout">{st.clinicalReadout}</p>
                    </li>
                  ))}
                </ol>
              )}

              {entry.haltedGuideMessage && mode === "terpandu" && (
                <div className="ft-step-halted">
                  <strong>Antrean Dihentikan Coach:</strong>{" "}
                  {sanitizeNoEmDash(entry.haltedGuideMessage)}
                </div>
              )}

              {entry.steps.length === 0 && !entry.haltedGuideMessage && (
                <div className="ft-step-note">
                  {sanitizeNoEmDash(
                    entry.note ||
                      (mode === "osce_real"
                        ? "Pernyataan komunikasi / catatan klinis Anda telah terekam dalam log stasiun."
                        : "Catatan verbal terekam. Untuk menggerakkan pasien atau alat di ruang 3D, sebutkan tindakan klinis yang ingin dilakukan.")
                  )}
                </div>
              )}
            </article>
          ))}
        </div>

        {/* Live Sequential 3D Playback Progress Banner */}
        {playbackStatus && (
          <div className="ft-playback-banner" role="status" aria-live="polite">
            <div className="ft-playback-row">
              <span className="ft-playback-pulse" aria-hidden="true" />
              <span className="ft-playback-label">
                {playbackStatus.phase === "translating"
                  ? "Menerjemahkan kalimat bebas ke aksi ruang 3D..."
                  : `Menerjemahkan ke Aksi 3D (${playbackStatus.stepIndex}/${playbackStatus.totalSteps}): ${playbackStatus.stepLabel}...`}
              </span>
            </div>
            {playbackStatus.phase === "animating" && playbackStatus.totalSteps > 0 && (
              <div className="ft-playback-bar" aria-hidden="true">
                <div
                  className="ft-playback-bar-fill"
                  style={{
                    width: `${Math.round(
                      (playbackStatus.stepIndex / playbackStatus.totalSteps) * 100
                    )}%`
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* Free-Text Clinical Command Form + id-ID Speech Dictation */}
        <form className="ft-input-form" onSubmit={handleFormSubmit}>
          <div className="station-meta-row">
            <label className="field-label" htmlFor={inputId}>
              Ketik atau Diktekan Kalimat Komunikasi &amp; Tindakan Anda
            </label>
            <button
              type="button"
              className={isDictating ? "btn btn-sm btn-danger" : "btn btn-sm"}
              onClick={handleToggleDictation}
              aria-pressed={isDictating}
              disabled={!speechSupported && !isDictating}
              title={
                speechSupported
                  ? "Dikte suara Bahasa Indonesia (id-ID)"
                  : "Browser tidak mendukung Web Speech API"
              }
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <rect x="9" y="2" width="6" height="12" rx="3" />
                <path d="M5 10a7 7 0 0 0 14 0" />
                <line x1="12" y1="17" x2="12" y2="22" />
                <line x1="8" y1="22" x2="16" y2="22" />
              </svg>
              {isDictating ? "Hentikan Dikte (id-ID)" : "Dikte Suara (id-ID)"}
            </button>
          </div>

          {speechStatusMsg && (
            <p className="ft-speech-status" role="status">
              {speechStatusMsg}
            </p>
          )}

          <textarea
            ref={textareaRef}
            id={inputId}
            className="textarea-field ft-command-textarea"
            rows={3}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ketik dengan bahasa alami apa yang Anda ucapkan ke pasien dan tindakan yang Anda lakukan (Anda dapat menulis satu langkah atau beberapa kalimat berurutan sekaligus)..."
          />

          <div className="ft-submit-row">
            <span className="field-hint">
              Tekan <kbd>Enter</kbd> untuk jalankan ke 3D, <kbd>Shift</kbd>+<kbd>Enter</kbd> untuk baris baru.
            </span>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isBusy || inputText.trim().length === 0}
            >
              {isBusy
                ? playbackStatus.phase === "translating"
                  ? "Menerjemahkan..."
                  : `Menjalankan 3D (${playbackStatus.stepIndex}/${playbackStatus.totalSteps})...`
                : "Terjemahkan & Jalankan Aksi 3D"}
            </button>
          </div>
        </form>

        {/* Optional Written Clinical Summary Drawer for PF & Procedure Stations */}
        {showOptionalSummaryDrawer && (
          <details className="ft-summary-drawer">
            <summary className="ft-summary-trigger">
              <span>Catatan Kesimpulan Pemeriksaan Tertulis (Opsional)</span>
              <span className="field-hint font-mono">
                {closingSummaryNote.trim().length > 0 ? "Terisi" : "Opsional"}
              </span>
            </summary>
            <div className="ft-summary-body">
              <label className="field-label" htmlFor={summaryId}>
                {station.essayPromptLabel || "Ringkasan Kesimpulan Klinis Stasiun"}
              </label>
              <p className="field-hint">
                Seluruh kalimat komunikasi dan kesimpulan yang Anda ketik di konsol utama sudah otomatis disertakan saat penilaian. Gunakan kolom ini bila ingin merapikan catatan tambahan.
              </p>
              <textarea
                id={summaryId}
                className="textarea-field"
                rows={3}
                value={closingSummaryNote}
                onChange={(e) => onClosingSummaryChange(e.target.value)}
                placeholder="Opsional: tuliskan kesimpulan temuan pemeriksaan fisik atau laporan akhir prosedur..."
              />
            </div>
          </details>
        )}
      </section>
    </div>
  );
}
