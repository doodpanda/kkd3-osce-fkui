"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SimMode, StationDefinition } from "@/types/osce";
import {
  AiExaminerSettings,
  AVAILABLE_AI_MODELS,
  DEFAULT_AI_SETTINGS,
  ThemeMode,
  applyDocumentTheme,
  clearAllProgress,
  getGlobalProgressSummary,
  getStationStats,
  loadAiSettings,
  loadPreferredMode,
  loadProgressRecords,
  loadTheme,
  saveAiSettings,
  savePreferredMode,
  saveTheme,
  StationAttemptRecord
} from "@/lib/storage";
import { callExaminerDirectBrowser } from "@/lib/nebius-browser-fallback";
import { PF_AND_OSCE_MNEMONICS } from "@/data/pf-mnemonics";

type TrackFilter = "ALL" | "Interpretasi & Tertulis" | "Track A" | "Track B";

export interface StationHubProps {
  stations: StationDefinition[];
}

export function StationHub({ stations }: StationHubProps): React.JSX.Element {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [simMode, setSimMode] = useState<SimMode>("terpandu");
  const [trackFilter, setTrackFilter] = useState<TrackFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [progressRecords, setProgressRecords] = useState<StationAttemptRecord[]>([]);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mnemonicOpen, setMnemonicOpen] = useState(false);
  const [aiSettings, setAiSettings] = useState<AiExaminerSettings>(DEFAULT_AI_SETTINGS);
  const [aiTestStatus, setAiTestStatus] = useState<string>("");
  const [aiTesting, setAiTesting] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    const loadedTheme = loadTheme();
    setTheme(loadedTheme);
    applyDocumentTheme(loadedTheme);
    setSimMode(loadPreferredMode());
    setProgressRecords(loadProgressRecords());
    setAiSettings(loadAiSettings());

    const onHashChange = () => {
      setAiSettings(loadAiSettings());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (!settingsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSettingsOpen(false);
        setConfirmClear(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [settingsOpen]);

  const handleThemeToggle = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    saveTheme(next);
  };

  const handleModeChange = (next: SimMode) => {
    setSimMode(next);
    savePreferredMode(next);
  };

  const handleSaveAiSettings = (e: React.FormEvent) => {
    e.preventDefault();
    saveAiSettings(aiSettings);
    setSettingsOpen(false);
    setAiTestStatus("");
  };

  const handleTestAiConnection = async () => {
    setAiTesting(true);
    setAiTestStatus("Menguji koneksi ke Penguji AI...");
    const startMs = performance.now();
    try {
      let ok = false;
      let modelUsed = "";
      let errLabel = "";

      try {
        const res = await fetch("/api/examiner", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "viva",
            stationTitle: "Uji Koneksi OSCE KKD 3",
            caseSummary: "Verifikasi respons penguji AI.",
            essayText: "Foto toraks PA dalam batas normal.",
            vivaHistory: [],
            studentReply: "Siap dokter, terima kasih.",
            apiKey: aiSettings.apiKey || undefined,
            model: aiSettings.model || undefined
          })
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data?.ok) {
          ok = true;
          modelUsed = String(data.modelUsed || aiSettings.model);
        } else {
          errLabel = String(data?.error || `HTTP ${res.status}`);
        }
      } catch (e: unknown) {
        errLabel = e instanceof Error ? e.message : "Server API tidak tersedia";
      }

      if (!ok && aiSettings.apiKey) {
        const direct = await callExaminerDirectBrowser({
          action: "viva",
          stationTitle: "Uji Koneksi OSCE KKD 3",
          caseSummary: "Verifikasi respons penguji AI.",
          essayText: "Foto toraks PA dalam batas normal.",
          vivaHistory: [],
          studentReply: "Siap dokter, terima kasih.",
          apiKey: aiSettings.apiKey,
          model: aiSettings.model || undefined
        });
        if (direct.ok) {
          ok = true;
          modelUsed = String(direct.modelUsed || aiSettings.model);
        }
      }

      const elapsed = Math.round(performance.now() - startMs);
      if (ok) {
        setAiTestStatus(`Koneksi aktif (${elapsed} ms) menggunakan model ${modelUsed}.`);
      } else {
        setAiTestStatus(
          `Gagal terhubung (${errLabel || "kunci API belum diset"}). Sistem otomatis memakai rubrik deterministik lokal.`
        );
      }
    } finally {
      setAiTesting(false);
    }
  };

  const handleClearProgress = () => {
    clearAllProgress();
    setProgressRecords([]);
    setConfirmClear(false);
  };

  const globalSummary = useMemo(
    () => getGlobalProgressSummary(progressRecords, stations),
    [progressRecords, stations]
  );

  const trackCounts = useMemo(() => {
    return {
      ALL: stations.length,
      "Interpretasi & Tertulis": stations.filter((s) => s.track === "Interpretasi & Tertulis")
        .length,
      "Track A": stations.filter((s) => s.track === "Track A").length,
      "Track B": stations.filter((s) => s.track === "Track B").length
    };
  }, [stations]);

  const filteredStations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stations.filter((st) => {
      if (trackFilter !== "ALL" && st.track !== trackFilter) return false;
      if (!q) return true;
      const haystack = [
        st.title,
        st.shortTitle,
        st.summary,
        st.category,
        st.track,
        ...st.cases.map((c) => `${c.title} ${c.blindTitle} ${c.chiefComplaint}`)
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [stations, trackFilter, searchQuery]);

  return (
    <div>
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand-group">
            <span className="brand-mark" aria-hidden="true">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <line x1="7" y1="8" x2="17" y2="8" />
                <line x1="12" y1="8" x2="12" y2="17" />
                <circle cx="9" cy="13" r="1.5" />
                <circle cx="15" cy="13" r="1.5" />
              </svg>
            </span>
            <div className="brand-copy">
              <span className="brand-title">Iluminator KKD 3</span>
              <span className="brand-sub">
                Simulator 12 Stasiun OSCE &amp; Daftar Tilik Ringkas FKUI
              </span>
            </div>
          </div>

          <div className="header-controls">
            <div
              className="mode-segmented"
              role="group"
              aria-label="Pilih Mode Simulasi Default"
            >
              <button
                type="button"
                className="mode-seg-btn"
                data-mode="terpandu"
                data-active={simMode === "terpandu"}
                aria-pressed={simMode === "terpandu"}
                onClick={() => handleModeChange("terpandu")}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <path d="M9 11l3 3L22 4" />
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                </svg>
                Simulasi Terpandu
              </button>
              <button
                type="button"
                className="mode-seg-btn"
                data-mode="osce_real"
                data-active={simMode === "osce_real"}
                aria-pressed={simMode === "osce_real"}
                onClick={() => handleModeChange("osce_real")}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <polyline points="12 7 12 12 15 15" />
                </svg>
                OSCE Real
              </button>
            </div>

            <Link href="/bunyi-jantung" className="btn btn-sm btn-primary">
              Rangkuman &amp; Tes 12 Bunyi Jantung
            </Link>

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setMnemonicOpen(true)}
            >
              Jembatan Keledai PF
            </button>

            <a
              href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/Cheatsheet-OSCE-KKD3-FKUI-12-Stasiun.pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm"
            >
              PDF Cheatsheet 12 Stasiun
            </a>

            <button
              type="button"
              className="btn btn-sm"
              onClick={handleThemeToggle}
              aria-label={
                theme === "dark"
                  ? "Ganti ke tema Lembar Tilik Terang"
                  : "Ganti ke tema Ruang Klinis Gelap"
              }
            >
              {theme === "dark" ? (
                <>
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                  </svg>
                  Lembar Tilik Terang
                </>
              ) : (
                <>
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                  Ruang Klinis Gelap
                </>
              )}
            </button>

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setSettingsOpen(true);
                setAiTestStatus("");
                setConfirmClear(false);
              }}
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
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.08a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              Penguji AI
            </button>
          </div>
        </div>
      </header>

      <main className="hub-main">
        <section className="hub-hero" aria-labelledby="hub-page-heading">
          <div className="hub-hero-copy">
            <div className="filter-pills-row">
              <span className="pill-badge pill-core">KURIKULUM FKUI KKD 3</span>
              <span className="pill-badge">
                {stations.length} Stasiun Klinis &amp; 3D Anatomi Interaktif
              </span>
            </div>
            <h1 id="hub-page-heading" className="hub-hero-title">
              Ruang Latihan 12 Stasiun OSCE &amp; Tilik Ringkas FKUI
            </h1>
            <p className="hub-hero-desc">
              Latih alur ruang ujian OSCE dari salam, informed consent, pengaturan posisi pasien,
              cuci tangan WHO, pemakaian APD/sarung tangan steril, manuver klinis 3D, hingga
              pelaporan essay radiologi PACS dan penulisan resep.
            </p>
            <div className="mode-callout-bar" data-mode={simMode}>
              <div>
                {simMode === "terpandu" ? (
                  <>
                    <strong>Mode Aktif: Simulasi Terpandu.</strong> Menampilkan daftar tilik
                    ringkas, menyorot target anatomi 3D berikutnya, dan menahan tindakan apabila
                    prasyarat cuci tangan, izin pasien, posisi, atau urutan pemeriksaan belum
                    terpenuhi.
                  </>
                ) : (
                  <>
                    <strong>Mode Aktif: OSCE Real (Silent Bypass).</strong> Daftar tilik
                    disembunyikan penuh. Anda bebas melompati langkah tanpa peringatan di tengah
                    ujian, namun penguji mencatat diam-diam setiap ketidaksesuaian (lupa cuci
                    tangan, tanpa izin, salah posisi, urutan terbalik, atau salah alat) untuk
                    evaluasi akhir.
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="hub-stats-grid" aria-label="Ringkasan Progres Latihan Anda">
            <div className="stat-tile">
              <span className="stat-value">
                {globalSummary.passedStations} / {globalSummary.totalStations}
              </span>
              <span className="stat-label">Stasiun Lulus (&gt;= 70%)</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value">
                {globalSummary.completedUniqueCases} / {globalSummary.totalCasesAvailable}
              </span>
              <span className="stat-label">Skenario Kasus Dicoba</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value">{globalSummary.totalAttempts}</span>
              <span className="stat-label">Total Sesi Simulasi</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value">
                {globalSummary.averageBestPercentage !== null
                  ? `${globalSummary.averageBestPercentage}%`
                  : "Belum ada"}
              </span>
              <span className="stat-label">Rata-rata Skor Terbaik</span>
            </div>
          </div>
        </section>

        <nav className="hub-toolbar" aria-label="Filter Jalur dan Pencarian Stasiun OSCE">
          <div className="track-tabs" role="tablist" aria-label="Filter Jalur Stasiun">
            {(
              [
                ["ALL", `Semua Stasiun (${trackCounts.ALL})`],
                [
                  "Interpretasi & Tertulis",
                  `Interpretasi & Tertulis (${trackCounts["Interpretasi & Tertulis"]})`
                ],
                ["Track A", `Track A (${trackCounts["Track A"]})`],
                ["Track B", `Track B (${trackCounts["Track B"]})`]
              ] as Array<[TrackFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                className="track-tab"
                aria-selected={trackFilter === key}
                onClick={() => setTrackFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="search-box">
            <input
              type="search"
              className="input-field"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari stasiun, prosedur, atau kasus..."
              aria-label="Cari stasiun atau skenario kasus"
            />
            {searchQuery && (
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => setSearchQuery("")}
              >
                Bersihkan
              </button>
            )}
          </div>
        </nav>

        {filteredStations.length === 0 ? (
          <section className="empty-box" aria-live="polite">
            <h2>Tidak Ada Stasiun yang Cocok</h2>
            <p className="field-hint">
              Pencarian &quot;{searchQuery}&quot; pada filter jalur saat ini tidak menemukan
              stasiun yang sesuai.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setTrackFilter("ALL");
                setSearchQuery("");
              }}
            >
              Reset Filter &amp; Tampilkan 12 Stasiun
            </button>
          </section>
        ) : (
          <section className="station-grid" aria-label="Daftar Stasiun OSCE KKD 3">
            {filteredStations.map((station) => {
              const stats = getStationStats(progressRecords, station);
              const altMode: SimMode = simMode === "terpandu" ? "osce_real" : "terpandu";
              const progressBadgeClass =
                stats.bestPercentage === null
                  ? "pill-badge"
                  : stats.bestPercentage >= 70
                    ? "pill-badge pill-ok"
                    : stats.bestPercentage >= 55
                      ? "pill-badge pill-warn"
                      : "pill-badge pill-danger";

              return (
                <article key={station.id} className="station-card">
                  <div className="station-card-top">
                    <div className="station-meta-row">
                      <span className="station-num">
                        STASIUN {String(station.number).padStart(2, "0")}
                      </span>
                      <div className="filter-pills-row">
                        <span className="pill-badge pill-core">{station.track}</span>
                        <span className="pill-badge">{station.category}</span>
                      </div>
                    </div>

                    <h2 className="station-title">{station.title}</h2>
                    <p className="station-summary">{station.summary}</p>

                    <div className="station-specs">
                      <span className="pill-badge">
                        {station.tilikItems.length} Poin Tilik Ringkas
                      </span>
                      <span className="pill-badge">{station.cases.length} Kasus</span>
                      <span className="pill-badge">
                        {Math.round(station.durationSec / 60)} Menit
                      </span>
                      {station.id === "radiologi" && (
                        <span className="pill-badge pill-core">PACS + Essay Pelaporan</span>
                      )}
                      {station.id === "pf-prekordial" && (
                        <span className="pill-badge pill-core">Audio Stetoskop + 12 Bunyi Jantung</span>
                      )}
                      {station.id === "resep" && (
                        <span className="pill-badge pill-core">Blanko Resep FKUI</span>
                      )}
                    </div>
                  </div>

                  <div className="station-card-bottom">
                    <div className="station-progress-row">
                      <span className={progressBadgeClass}>
                        {stats.bestPercentage !== null
                          ? `Terbaik: ${stats.bestPercentage}% (${stats.bestRating})`
                          : "Belum Dicoba"}
                      </span>
                      <span className="field-hint font-mono">
                        {stats.completedCasesCount}/{stats.totalCases} kasus selesai
                      </span>
                    </div>

                    <div className="station-actions-row">
                      <Link
                        href={`/station/${station.id}?mode=${simMode}`}
                        className="btn btn-primary"
                      >
                        {simMode === "terpandu" ? "Mulai Terpandu" : "Masuk OSCE Real"}
                      </Link>
                      <Link
                        href={`/station/${station.id}?mode=${altMode}`}
                        className="btn"
                      >
                        {altMode === "terpandu" ? "Mode Terpandu" : "Mode OSCE Real"}
                      </Link>
                    </div>
                    {station.id === "pf-prekordial" && (
                      <div style={{ marginTop: 8 }}>
                        <Link
                          href="/bunyi-jantung"
                          className="btn btn-sm"
                          style={{ width: "100%", justifyContent: "center" }}
                        >
                          Buka Rangkuman &quot;Apa &amp; Kenapa&quot; + Tes 12 Bunyi Jantung
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      <footer className="app-footer">
        <div className="app-footer-inner">
          <span>
            Iluminator KKD 3 - Penilaian berpedoman pada Daftar Tilik Ringkas Penyamaan Persepsi
            OSCE FKUI.
          </span>
          <span>
            Mode Simulasi Terpandu &amp; Mode OSCE Real (Audit Silent-Bypass Lokal + Penguji AI).
          </span>
        </div>
      </footer>

      {settingsOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-settings-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSettingsOpen(false);
              setConfirmClear(false);
            }
          }}
        >
          <form className="modal-panel" onSubmit={handleSaveAiSettings}>
            <div className="modal-header">
              <h2 id="ai-settings-title">Pengaturan Penguji AI &amp; Data Latihan</h2>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => setSettingsOpen(false)}
              >
                Tutup
              </button>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="ai-enabled-check">
                <input
                  id="ai-enabled-check"
                  type="checkbox"
                  checked={aiSettings.enabled}
                  onChange={(e) =>
                    setAiSettings((prev) => ({ ...prev, enabled: e.target.checked }))
                  }
                />{" "}
                Aktifkan Evaluasi Penguji AI &amp; Tanya-Jawab Lisan (Viva Voce)
              </label>
              <span className="field-hint">
                Bila dinonaktifkan atau sedang luring, penilaian tetap berjalan instan menggunakan
                rubrik deterministik daftar tilik FKUI.
              </span>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="ai-model-select">
                Model LLM Penguji
              </label>
              <select
                id="ai-model-select"
                className="select-field"
                value={aiSettings.model}
                onChange={(e) =>
                  setAiSettings((prev) => ({ ...prev, model: e.target.value }))
                }
              >
                {AVAILABLE_AI_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="ai-key-input">
                Kunci API Kustom (Opsional)
              </label>
              <input
                id="ai-key-input"
                type="password"
                className="input-field"
                value={aiSettings.apiKey}
                onChange={(e) =>
                  setAiSettings((prev) => ({ ...prev, apiKey: e.target.value }))
                }
                placeholder="Kosongkan untuk memakai koneksi server bawaan"
                autoComplete="off"
              />
              <span className="field-hint">
                Server sudah menyediakan koneksi penguji AI bawaan. Isi hanya bila Anda ingin
                menggunakan kunci API TokenFactory/OpenAI-compatible pribadi.
              </span>
            </div>

            <div className="filter-pills-row">
              <button
                type="button"
                className="btn btn-sm"
                onClick={handleTestAiConnection}
                disabled={aiTesting}
              >
                {aiTesting ? "Menguji..." : "Uji Koneksi Penguji AI"}
              </button>
              {aiTestStatus && <span className="field-hint">{aiTestStatus}</span>}
            </div>

            <div
              className="field-group"
              style={{
                paddingTop: "0.75rem",
                borderTop: "1px solid var(--border-subtle)"
              }}
            >
              <span className="field-label">Riwayat Progres Lokal ({progressRecords.length} sesi)</span>
              {!confirmClear ? (
                <div>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => setConfirmClear(true)}
                    disabled={progressRecords.length === 0}
                  >
                    Reset Riwayat Skor Lokal
                  </button>
                </div>
              ) : (
                <div className="filter-pills-row">
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={handleClearProgress}
                  >
                    Ya, Hapus Semua Riwayat
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() => setConfirmClear(false)}
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>

            <div
              className="filter-pills-row"
              style={{ justifyContent: "flex-end", paddingTop: "0.5rem" }}
            >
              <button type="submit" className="btn btn-primary">
                Simpan Pengaturan
              </button>
            </div>
          </form>
        </div>
      )}

      {mnemonicOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mnemonic-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMnemonicOpen(false);
          }}
        >
          <div
            className="modal-panel"
            style={{ maxWidth: "860px", maxHeight: "86vh", overflowY: "auto" }}
          >
            <div className="modal-header">
              <div>
                <div className="section-label">TRIK ANTI-LUPA ITEM PEMERIKSAAN FISIK</div>
                <h2 id="mnemonic-modal-title">Jembatan Keledai Urutan PF &amp; Tilik KKD 3 FKUI</h2>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => setMnemonicOpen(false)}
              >
                Tutup
              </button>
            </div>

            <div style={{ display: "grid", gap: "0.85rem" }}>
              {PF_AND_OSCE_MNEMONICS.map((mn) => (
                <section
                  key={mn.stationId}
                  className="surface-card"
                  style={{ padding: "12px 14px", display: "grid", gap: "8px" }}
                >
                  <div className="spread" style={{ flexWrap: "wrap", gap: 8 }}>
                    <strong style={{ fontSize: "0.96rem", color: "var(--accent-primary)" }}>
                      {mn.stationShort}
                    </strong>
                    <span className="pill pill-accent mono">{mn.headlineFormula}</span>
                  </div>
                  <div style={{ fontSize: "0.84rem", fontWeight: 600 }}>{mn.memoryHook}</div>
                  <div style={{ display: "grid", gap: 5 }}>
                    {mn.chunks.map((ch) => (
                      <div
                        key={ch.code}
                        style={{
                          fontSize: "0.81rem",
                          padding: "6px 9px",
                          borderRadius: "var(--radius-xs)",
                          background: "var(--bg-app)",
                          border: "1px solid var(--border-subtle)"
                        }}
                      >
                        <strong className="mono" style={{ color: "var(--accent-primary)" }}>
                          [{ch.code}]
                        </strong>{" "}
                        {ch.meaning}
                        {ch.oftenForgottenTip && (
                          <div style={{ color: "var(--score-1-text)", marginTop: 2 }}>
                            <strong>Sering Terlupa:</strong> {ch.oftenForgottenTip}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
