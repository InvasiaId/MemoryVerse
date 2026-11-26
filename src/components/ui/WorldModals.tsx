"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getCapsuleCountdown, maskLockedCapsule } from "@/lib/capsule";
import { compressImageClient } from "@/lib/imageCompressor";
import { MemorySlot, PassTier, TimeCapsuleData, WishingLantern } from "@/types/memory";
import {
  CassetteIcon,
  CheckBadgeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseCrossIcon,
  GiftBoxIcon,
  LanternIcon,
  LockKeyIcon,
  PolaroidIcon,
  SharedUsersIcon,
  TimeCapsuleIcon,
} from "./Icons";

export function MemoryCardOverlay({
  slot,
  totalSlots,
  isPlayingVoice,
  onPlayVoice,
  onPrev,
  onNext,
  onClose,
}: {
  slot: MemorySlot;
  totalSlots: number;
  isPlayingVoice: boolean;
  onPlayVoice: () => void;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-label={slot.title}
      className="fixed inset-x-3 bottom-20 sm:inset-x-auto sm:right-6 sm:bottom-24 sm:w-[400px] z-30 mv-paper-sheet p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A6B5D] bg-[#F4EFE4] px-2.5 py-1 rounded-full">
            <PolaroidIcon size={13} />
            <span>
              Kenangan {slot.slotIndex + 1} dari {totalSlots}
            </span>
          </span>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#2A2730] mt-1.5">
            {slot.title}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup kartu cerita"
          className="p-1.5 rounded-full border border-[#E5DDD0] text-[#655E6E] hover:text-[#2A2730] hover:bg-[#F4EFE4] cursor-pointer"
        >
          <CloseCrossIcon size={16} />
        </button>
      </div>

      <div className="mv-polaroid-frame mb-3.5">
        <div className="aspect-[5/4] w-full overflow-hidden rounded-md bg-[#F4EFE4]">
          <img
            src={slot.imageUrl}
            alt={slot.title}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="pt-2.5 flex items-center justify-between text-xs text-[#686272]">
          <span className="font-medium">{slot.dateLabel}</span>
          <span>Oleh {slot.authorName}</span>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-[#3D3846] mb-4 max-h-32 overflow-y-auto pr-1">
        {slot.story || "Momen hangat yang tersimpan di sudut pulau ini."}
      </p>

      {(slot.voiceNoteUrl || slot.voiceNoteLabel) && (
        <button
          type="button"
          onClick={onPlayVoice}
          className={`w-full mb-3.5 flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
            isPlayingVoice
              ? "bg-[#EEF4EC] border-[#4E9A76] text-[#2E664B]"
              : "bg-[#FBF9F3] border-[#DFD6C7] text-[#2A2730] hover:bg-[#F4EFE4]"
          }`}
        >
          <span className="flex items-center gap-2">
            <CassetteIcon size={16} />
            <span>{slot.voiceNoteLabel || "Putar rekaman suara kenangan"}</span>
          </span>
          <span>{isPlayingVoice ? "Berhenti" : "Dengarkan"}</span>
        </button>
      )}

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#ECE5D8]">
        <button
          type="button"
          onClick={onPrev}
          className="mv-btn-secondary px-3.5 py-1.5 text-xs"
        >
          <ChevronLeftIcon size={15} />
          <span>Sebelumnya</span>
        </button>
        <span className="text-xs text-[#7A7384]">{slot.hotspotLabel}</span>
        <button
          type="button"
          onClick={onNext}
          className="mv-btn-secondary px-3.5 py-1.5 text-xs"
        >
          <span>Selanjutnya</span>
          <ChevronRightIcon size={15} />
        </button>
      </div>
    </div>
  );
}

export function TimeCapsuleModal({
  capsule,
  onClose,
}: {
  capsule: TimeCapsuleData;
  onClose: () => void;
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const safeCapsule = maskLockedCapsule(capsule, nowMs);
  const status = getCapsuleCountdown(capsule, nowMs);

  return (
    <div className="fixed inset-0 z-50 bg-[#2A2730]/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="mv-paper-sheet max-w-md w-full p-6 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup kapsul waktu"
          className="absolute top-4 right-4 p-1.5 rounded-full border border-[#E5DDD0] text-[#655E6E] hover:bg-[#F4EFE4] cursor-pointer"
        >
          <CloseCrossIcon size={16} />
        </button>

        <div className="flex items-center gap-2.5 mb-3">
          <span
            className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${
              status.isUnlocked
                ? "bg-[#EEF4EC] text-[#377557] border-[#BBDCC6]"
                : "bg-[#FDF5DF] text-[#8C6518] border-[#EAD08B]"
            }`}
          >
            {status.isUnlocked ? <TimeCapsuleIcon size={20} /> : <LockKeyIcon size={20} />}
          </span>
          <div>
            <p className="text-xs font-semibold text-[#7A6B5D]">
              {status.isUnlocked ? "Segel Kapsul Waktu Terbuka" : "Kapsul Waktu Terkunci Rapat"}
            </p>
            <h3 className="font-display text-xl font-semibold text-[#2A2730]">
              Untuk {capsule.recipientName}
            </h3>
          </div>
        </div>

        <p className="text-sm text-[#554E5E] mb-4">{capsule.sealedHint}</p>

        {!status.isUnlocked ? (
          <div className="mv-stamp-card p-4 text-center space-y-3">
            <p className="text-xs font-semibold text-[#7A6B5D]">
              Baru dapat dibuka pada {status.formattedDate}
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { val: status.days, label: "Hari" },
                { val: status.hours, label: "Jam" },
                { val: status.minutes, label: "Menit" },
                { val: status.seconds, label: "Detik" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-white rounded-xl py-2.5 px-2 border border-[#E5DDD0]"
                >
                  <div className="font-display text-xl font-bold text-[#2A2730]">
                    {String(item.val).padStart(2, "0")}
                  </div>
                  <div className="text-[11px] text-[#686272]">{item.label}</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#686272] leading-relaxed">
              Isi surat disegel sampai waktu hitung mundur selesai agar kejutan tetap utuh.
            </p>
          </div>
        ) : (
          <div className="mv-stamp-card p-4 space-y-3 bg-[#FFFDF8]">
            <div className="flex items-center justify-between text-xs text-[#4E9A76] font-semibold">
              <span>Terbuka sejak {status.formattedDate}</span>
              <CheckBadgeIcon size={16} />
            </div>
            <p className="text-sm leading-relaxed text-[#2A2730] whitespace-pre-line">
              {safeCapsule.secretLetter}
            </p>
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="mv-btn-secondary px-5 py-2 text-sm"
          >
            Selesai Membaca
          </button>
        </div>
      </div>
    </div>
  );
}

export function LanternGuestbookModal({
  lanterns,
  onAddLantern,
  onClose,
}: {
  lanterns: WishingLantern[];
  onAddLantern: (lantern: WishingLantern) => void;
  onClose: () => void;
}) {
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [colorHex, setColorHex] = useState("#F2C96B");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = senderName.trim();
    const cleanMsg = message.trim();
    if (!cleanName || !cleanMsg) {
      setError("Tuliskan nama dan doa singkatmu terlebih dahulu.");
      return;
    }
    onAddLantern({
      id: `lantern-${Date.now()}`,
      senderName: cleanName.slice(0, 40),
      message: cleanMsg.slice(0, 180),
      createdAt: "Baru saja",
      colorHex,
    });
    setSenderName("");
    setMessage("");
    setError("");
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2A2730]/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="mv-paper-sheet max-w-lg w-full p-6 relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup buku tamu lentera"
          className="absolute top-4 right-4 p-1.5 rounded-full border border-[#E5DDD0] text-[#655E6E] hover:bg-[#F4EFE4] cursor-pointer"
        >
          <CloseCrossIcon size={16} />
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <span className="w-10 h-10 rounded-2xl bg-[#FDF5DF] border border-[#EAD08B] text-[#8C6518] flex items-center justify-center">
            <LanternIcon size={20} />
          </span>
          <div>
            <h3 className="font-display text-xl font-semibold text-[#2A2730]">
              Lentera Harapan & Buku Tamu
            </h3>
            <p className="text-xs text-[#686272]">
              Setiap pesan yang kamu kirim langsung terbang menjadi lentera di langit pulau ini.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 mt-4 pb-4 border-b border-[#ECE5D8]">
          <div>
            <label className="block text-xs font-semibold text-[#4A4453] mb-1">
              Namamu
            </label>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Misal: Dinda (Sahabat SMA)"
              maxLength={40}
              className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3.5 py-2 text-sm focus:outline-none focus:border-[#D85A7F]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#4A4453] mb-1">
              Pesan atau Doa Hangat
            </label>
            <textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tuliskan ucapan selamat atau kenangan manis..."
              maxLength={180}
              className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3.5 py-2 text-sm focus:outline-none focus:border-[#D85A7F]"
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#655E6E]">Warna lentera:</span>
              {[
                { hex: "#F2C96B", label: "Kuning Madu" },
                { hex: "#F4A9B8", label: "Merah Muda Kelopak" },
                { hex: "#95C8A3", label: "Hijau Daun" },
              ].map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  aria-label={c.label}
                  onClick={() => setColorHex(c.hex)}
                  style={{ backgroundColor: c.hex }}
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                    colorHex === c.hex ? "border-[#2A2730] scale-110" : "border-white"
                  }`}
                />
              ))}
            </div>
            <button type="submit" className="mv-btn-primary px-4 py-2 text-xs">
              <LanternIcon size={15} />
              <span>Terbangkan Lentera</span>
            </button>
          </div>
          {error && <p className="text-xs text-[#B83B5E] font-medium">{error}</p>}
        </form>

        <div className="mt-4 space-y-2.5">
          <p className="text-xs font-semibold text-[#686272]">
            Lentera yang sudah terbang ({lanterns.length})
          </p>
          {lanterns.length === 0 ? (
            <p className="text-xs text-[#7A7384] py-3">
              Belum ada lentera di pulau ini. Jadilah orang pertama yang menerbangkan doa baik!
            </p>
          ) : (
            lanterns.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#ECE5D8] bg-[#FBF9F3] p-3 flex items-start gap-2.5"
              >
                <span
                  className="w-3.5 h-3.5 rounded-full mt-1 shrink-0 border border-[#2A2730]/20"
                  style={{ backgroundColor: item.colorHex }}
                />
                <div className="text-xs">
                  <div className="font-semibold text-[#2A2730]">
                    {item.senderName}{" "}
                    <span className="font-normal text-[#847D8F]">({item.createdAt})</span>
                  </div>
                  <p className="text-[#4A4453] mt-0.5 leading-relaxed">{item.message}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function SharedWorldContributeModal({
  slots,
  onSaveContribution,
  onClose,
}: {
  slots: MemorySlot[];
  onSaveContribution: (slotIndex: number, patch: Partial<MemorySlot>) => void;
  onClose: () => void;
}) {
  const [slotIndex, setSlotIndex] = useState(0);
  const [authorName, setAuthorName] = useState("");
  const [title, setTitle] = useState(slots[0]?.title || "");
  const [story, setStory] = useState(slots[0]?.story || "");
  const [imageUrl, setImageUrl] = useState(slots[0]?.imageUrl || "");
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState("");

  const handleSlotChange = (idx: number) => {
    setSlotIndex(idx);
    const chosen = slots[idx];
    if (chosen) {
      setTitle(chosen.title);
      setStory(chosen.story);
      setImageUrl(chosen.imageUrl);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback("");
    try {
      const res = await compressImageClient(file);
      setImageUrl(res.dataUrl);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Gagal memproses foto.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFeedback("Judul kenangan tidak boleh kosong.");
      return;
    }
    onSaveContribution(slotIndex, {
      title: title.trim(),
      story: story.trim(),
      authorName: authorName.trim() || "Sahabat Bersama",
      dateLabel: new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date()),
      imageUrl,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2A2730]/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="mv-paper-sheet max-w-md w-full p-6 relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup jendela kolaborasi"
          className="absolute top-4 right-4 p-1.5 rounded-full border border-[#E5DDD0] text-[#655E6E] cursor-pointer"
        >
          <CloseCrossIcon size={16} />
        </button>

        <div className="flex items-center gap-2.5 mb-3">
          <span className="w-10 h-10 rounded-2xl bg-[#EEF4EC] border border-[#BBDCC6] text-[#377557] flex items-center justify-center">
            <SharedUsersIcon size={20} />
          </span>
          <div>
            <h3 className="font-display text-xl font-semibold text-[#2A2730]">
              Shared World: Isi Kenangan Bersama
            </h3>
            <p className="text-xs text-[#686272]">
              Pilih salah satu bingkai di pulau ini untuk menambahkan foto dan ceritamu.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 mt-3">
          <div>
            <label className="block text-xs font-semibold text-[#4A4453] mb-1.5">
              Pilih Bingkai di Pulau
            </label>
            <div className="grid grid-cols-2 gap-2">
              {slots.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSlotChange(s.slotIndex)}
                  className={`text-left px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer ${
                    slotIndex === s.slotIndex
                      ? "bg-[#FBEEF1] border-[#D85A7F] text-[#2A2730]"
                      : "bg-[#FBF9F3] border-[#E5DDD0] text-[#655E6E]"
                  }`}
                >
                  #{s.slotIndex + 1} {s.hotspotLabel}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A4453] mb-1">
              Namamu (ditampilkan di bawah polaroid)
            </label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Misal: Raka"
              maxLength={40}
              className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A4453] mb-1">
              Judul Momen
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={70}
              className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A4453] mb-1">
              Ganti Foto Polaroid (Otomatis Diringankan)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="w-full text-xs file:mr-3 file:rounded-full file:border-0 file:bg-[#EEF4EC] file:px-3 file:py-1.5 file:font-semibold file:text-[#2E664B] cursor-pointer"
            />
            {uploading && <p className="text-xs text-[#686272] mt-1">Menyesuaikan ukuran foto...</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A4453] mb-1">
              Cerita di Balik Foto
            </label>
            <textarea
              rows={3}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              maxLength={360}
              className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3 py-2 text-sm"
            />
          </div>

          {feedback && <p className="text-xs text-[#B83B5E] font-medium">{feedback}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="mv-btn-secondary px-4 py-2 text-xs">
              Batal
            </button>
            <button type="submit" className="mv-btn-meadow px-4 py-2 text-xs">
              Simpan ke Pulau Bersama
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CheckoutPassModal({
  tier,
  onClose,
}: {
  tier: PassTier;
  onClose: () => void;
}) {
  const [includeNfcTag, setIncludeNfcTag] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const details: Record<
    PassTier,
    { name: string; basePrice: number; period: string; perks: string[] }
  > = {
    starter: {
      name: "Starter Island",
      basePrice: 0,
      period: "Gratis Selamanya",
      perks: ["1 Pulau Dasar", "Hingga 15 foto & cerita", "1 Time Capsule aktif"],
    },
    celebration: {
      name: "Gift & Celebration Pass",
      basePrice: 69000,
      period: "Sekali Bayar per Acara",
      perks: [
        "Pilihan pulau Ulang Tahun, Wisuda, atau Pasangan",
        "Mode Kotak Kado 3D berpita & tiup lilin interaktif",
        "Hingga 50 foto, rekaman suara, & tanpa lencana promosi",
      ],
    },
    wedding: {
      name: "Wedding & Eternal Love World",
      basePrice: 299000,
      period: "Sekali Bayar Aktif Permanen",
      perks: [
        "Rangkaian Memory Portal perjalanan cinta mempelai",
        "Buku tamu Lentera Harapan 3D tak terbatas & RSVP",
        "Dukungan tautan nama khusus & musik pengiring pilihan",
      ],
    },
    plus: {
      name: "MemoryVerse Plus Vault",
      basePrice: 29000,
      period: "Per Bulan (atau Rp 249.000/tahun)",
      perks: [
        "Pulau & Memory Portal tak terbatas sepanjang tahun",
        "Shared World hingga 10 anggota keluarga inti",
        "Cadangan arsip kenangan resolusi tinggi kapan saja",
      ],
    },
  };

  const info = details[tier];
  const total = info.basePrice + (includeNfcTag ? 69000 : 0);

  return (
    <div className="fixed inset-0 z-50 bg-[#2A2730]/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="mv-paper-sheet max-w-md w-full p-6 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup rincian paket"
          className="absolute top-4 right-4 p-1.5 rounded-full border border-[#E5DDD0] text-[#655E6E] cursor-pointer"
        >
          <CloseCrossIcon size={16} />
        </button>

        <div className="flex items-center gap-2.5 mb-3">
          <span className="w-10 h-10 rounded-2xl bg-[#FBEEF1] border border-[#F0C4D1] text-[#D85A7F] flex items-center justify-center">
            <GiftBoxIcon size={20} />
          </span>
          <div>
            <p className="text-xs font-semibold text-[#7A6B5D]">{info.period}</p>
            <h3 className="font-display text-xl font-semibold text-[#2A2730]">{info.name}</h3>
          </div>
        </div>

        <ul className="space-y-2 text-xs text-[#4A4453] mb-4">
          {info.perks.map((perk) => (
            <li key={perk} className="flex items-start gap-2">
              <CheckBadgeIcon size={15} className="text-[#4E9A76] shrink-0 mt-0.5" />
              <span>{perk}</span>
            </li>
          ))}
        </ul>

        <label className="flex items-start gap-2.5 p-3 rounded-xl border border-[#E5DDD0] bg-[#FBF9F3] cursor-pointer mb-4">
          <input
            type="checkbox"
            checked={includeNfcTag}
            onChange={(e) => setIncludeNfcTag(e.target.checked)}
            className="mt-1 accent-[#D85A7F]"
          />
          <span className="text-xs">
            <strong className="block text-[#2A2730]">
              Tambah Gantungan Kunci Akrilik NFC (+Rp 69.000)
            </strong>
            <span className="text-[#686272]">
              Cetak suvenir fisik yang langsung membuka pulau 3D ini saat ditempel ke ponsel penerima.
            </span>
          </span>
        </label>

        <div className="mv-stamp-card p-3.5 flex items-center justify-between mb-4">
          <span className="text-xs font-semibold text-[#655E6E]">Total Pembayaran QRIS / E-Wallet</span>
          <span className="font-display text-xl font-bold text-[#2A2730]">
            Rp {total.toLocaleString("id-ID")}
          </span>
        </div>

        {confirmed ? (
          <div className="rounded-xl bg-[#EEF4EC] border border-[#BBDCC6] p-3.5 text-xs text-[#2E664B] space-y-2">
            <p className="font-semibold">
              Mode Pratinjau Aktif — Seluruh fitur {info.name} sudah dapat langsung kamu coba gratis di halaman Pembuat Dunia!
            </p>
            <Link href="/create" className="mv-btn-meadow px-4 py-2 text-xs w-full">
              Lanjut Bangun Pulau Sekarang
            </Link>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmed(true)}
            className="mv-btn-primary w-full py-2.5 text-sm"
          >
            Aktifkan Paket & Mulai Buat Pulau
          </button>
        )}
      </div>
    </div>
  );
}
