import { ILLUSTRATED_POLAROIDS } from "@/lib/artwork";
import { MAP_THEMES } from "@/lib/maps";
import { LifeMapId, MemorySlot, MemoryWorld } from "@/types/memory";

function buildSlots(
  mapId: LifeMapId,
  entries: Array<{
    title: string;
    story: string;
    dateLabel: string;
    authorName: string;
    imageUrl: string;
    voiceNoteLabel?: string;
  }>
): MemorySlot[] {
  const theme = MAP_THEMES[mapId];
  return theme.hotspotTemplates.map((tpl, idx) => {
    const item = entries[idx] ?? entries[0];
    return {
      id: `${mapId}-slot-${idx}`,
      slotIndex: idx,
      hotspotLabel: tpl.hotspotLabel,
      title: item.title,
      story: item.story,
      dateLabel: item.dateLabel,
      authorName: item.authorName,
      imageUrl: item.imageUrl,
      voiceNoteLabel: item.voiceNoteLabel,
      mountStyle: tpl.mountStyle,
      position: tpl.position,
      rotationY: tpl.rotationY,
      cameraPos: tpl.cameraPos,
      cameraTarget: tpl.cameraTarget,
    };
  });
}

export const CURATED_WORLDS: MemoryWorld[] = [
  {
    id: "sweetheart-garden",
    slug: "sweetheart-garden",
    title: "Taman Sore Raka & Nisa",
    subtitle: "Empat musim perjalanan kita dari halte hujan sampai janji lamaran.",
    creatorName: "Raka & Nisa",
    mapId: "sweetheart-garden",
    passTier: "celebration",
    privacyMode: "public",
    giftWrapEnabled: false,
    sharedWorldEnabled: true,
    melodyId: "meadow-waltz",
    lightingMood: "sunset",
    avatar: {
      skinTone: "#FFE8D6",
      hairStyle: "ponytail",
      hairColor: "#46312A",
      coatColor: "#D85A7F",
      accessory: "bow",
    },
    decorProps: ["tea-picnic", "flower-vase"],
    candlesLit: false,
    memories: buildSlots("sweetheart-garden", [
      {
        title: "Payung Kuning di Halte Dago",
        story:
          "Hujan deras sore itu bikin angkutan penuh semua. Kamu meminjamkan payung kuningmu sambil pura-pura bilang kosmu searah, padahal harus memutar dua kilometer.",
        dateLabel: "14 Oktober 2022",
        authorName: "Nisa",
        imageUrl: ILLUSTRATED_POLAROIDS.rainyStop,
        voiceNoteLabel: "Rekaman cerita Nisa (0:18)",
      },
      {
        title: "Jembatan Kayu Kebun Raya",
        story:
          "Pertama kalinya kita jalan seharian tanpa kehabisan bahan obrolan. Sepatu kita kotor kena tanah basah, tapi foto polaroid ini masih kusimpan di dompet.",
        dateLabel: "28 Januari 2023",
        authorName: "Raka",
        imageUrl: ILLUSTRATED_POLAROIDS.sakuraBridge,
      },
      {
        title: "Kopi Malam Sebelum Kamu Pindah Kota",
        story:
          "Malam terakhir sebelum kamu mulai kerja di Surabaya. Kita sepakat jarak cuma soal jadwal kereta, bukan alasan buat berhenti saling bercerita.",
        dateLabel: "9 Agustus 2024",
        authorName: "Nisa",
        imageUrl: ILLUSTRATED_POLAROIDS.campusDeskNight,
        voiceNoteLabel: "Pesan suara di stasiun (0:24)",
      },
      {
        title: "Sore Ketika Kamu Mengiyakan",
        story:
          "Tidak ada panggung megah, hanya bangku taman kecil dan kotak cincin yang hampir terbalik di saku jaketku. Terima kasih sudah mau pulang ke rumah yang sama.",
        dateLabel: "2 Februari 2026",
        authorName: "Raka",
        imageUrl: ILLUSTRATED_POLAROIDS.weddingArch,
      },
    ]),
    timeCapsule: {
      enabled: true,
      unlockAtIso: "2028-02-02T12:00:00.000Z",
      recipientName: "Raka & Nisa versi masa depan",
      sealedHint: "Surat rahasia untuk dibuka pada ulang tahun pernikahan kedua kita.",
      secretLetter:
        "Kalau kalian membaca surat ini, berarti kita sudah melewati tahun-tahun pertama membangun rumah kecil kita. Ingat selalu cara kita tertawa waktu kehujanan di halte dulu.",
      secretImageUrl: ILLUSTRATED_POLAROIDS.sakuraBridge,
    },
    portal: {
      enabled: true,
      targetWorldId: "eternal-chapel",
      portalLabel: "Menuju Pulau Pernikahan",
    },
    lanterns: [
      {
        id: "l-1",
        senderName: "Dimas",
        message: "Saksi hidup dari zaman payung kuning! Bahagia terus kalian berdua.",
        createdAt: "2026-02-05",
        colorHex: "#F5C77E",
      },
      {
        id: "l-2",
        senderName: "Tari",
        message: "Lancar sampai hari H Nisa sayang, ikut terharu baca ceritanya.",
        createdAt: "2026-02-06",
        colorHex: "#F4A9B8",
      },
    ],
    collaborators: [
      { id: "c-1", name: "Raka", coatColor: "#4E9A76", role: "Pemilik" },
      { id: "c-2", name: "Nisa", coatColor: "#D85A7F", role: "Pasangan" },
    ],
    createdAt: "2026-02-02T10:00:00.000Z",
  },

  {
    id: "birthday-bakery",
    slug: "birthday-bakery",
    title: "Kejutan Ulang Tahun Ke-23 Alya",
    subtitle: "Kumpulan doa dan foto konyol dari sahabat-sahabatmu yang paling berisik.",
    creatorName: "Geng Kos Melati",
    mapId: "birthday-bakery",
    passTier: "celebration",
    privacyMode: "public",
    giftWrapEnabled: true,
    sharedWorldEnabled: true,
    melodyId: "music-box-dawn",
    lightingMood: "morning",
    avatar: {
      skinTone: "#FFE8D6",
      hairStyle: "bob",
      hairColor: "#5C3C2E",
      coatColor: "#E06D53",
      accessory: "beret",
    },
    decorProps: ["sleeping-cat", "flower-vase"],
    candlesLit: true,
    memories: buildSlots("birthday-bakery", [
      {
        title: "Kue Stroberi Tengah Malam",
        story:
          "Selamat ulang tahun ke-23, Alya! Walaupun sekarang kita beda kota kerja, tradisi tiup lilin jam dua belas malam tidak boleh putus. Ketuk lilin kuenya dulu ya!",
        dateLabel: "19 November 2026",
        authorName: "Salsa",
        imageUrl: ILLUSTRATED_POLAROIDS.birthdayCake,
        voiceNoteLabel: "Ucapan serempak anak kos (0:15)",
      },
      {
        title: "Tragedi Dapur Kos Tahun Lalu",
        story:
          "Masih ingat waktu kita coba panggang bolu sendiri di rice cooker sampai bentuknya miring? Rasanya tetap juara karena dimakan ramai-ramai di lantai karpet.",
        dateLabel: "19 November 2025",
        authorName: "Bunga",
        imageUrl: ILLUSTRATED_POLAROIDS.campusDeskNight,
      },
      {
        title: "Piknik Sore Setelah Wisuda",
        story:
          "Hari di mana kamu akhirnya lega melepas revisi skripsi. Semoga di usia baru ini semua rencana baikmu dimudahkan satu per satu.",
        dateLabel: "24 Juni 2025",
        authorName: "Nadia",
        imageUrl: ILLUSTRATED_POLAROIDS.sakuraBridge,
      },
      {
        title: "Janji Liburan Bareng Tahun Depan",
        story:
          "Tiket tabungan liburan kita masih aman! Sehat-sehat terus di kantor barumu, jangan lupa makan siang tepat waktu.",
        dateLabel: "19 November 2026",
        authorName: "Rani",
        imageUrl: ILLUSTRATED_POLAROIDS.rainyStop,
      },
    ]),
    timeCapsule: {
      enabled: true,
      unlockAtIso: "2026-01-01T00:00:00.000Z",
      recipientName: "Alya",
      sealedHint: "Surat kapsul waktu dari ulang tahunmu sebelumnya — sudah bisa dibuka sekarang!",
      secretLetter:
        "Hai Alya usia 23! Waktu kami menulis surat ini setahun lalu, kamu masih cemas mencari pekerjaan pertama. Lihat kamu sekarang—sudah mandiri dan jauh lebih berani. Kami bangga sekali padamu!",
      secretImageUrl: ILLUSTRATED_POLAROIDS.birthdayCake,
    },
    portal: {
      enabled: true,
      targetWorldId: "campus-loft",
      portalLabel: "Kembali ke Masa Kuliah",
    },
    lanterns: [
      {
        id: "lb-1",
        senderName: "Ibu & Bapak",
        message: "Barakallah fii umrik Nak, doa Ibu dan Bapak selalu menyertai langkahmu.",
        createdAt: "2026-11-19",
        colorHex: "#F2C96B",
      },
    ],
    collaborators: [
      { id: "cb-1", name: "Salsa", coatColor: "#E06D53", role: "Sahabat" },
      { id: "cb-2", name: "Nadia", coatColor: "#4E9A76", role: "Sahabat" },
    ],
    createdAt: "2026-11-18T15:00:00.000Z",
  },

  {
    id: "classroom-breeze",
    slug: "classroom-breeze",
    title: "Catatan Bangku XII IPA 2",
    subtitle: "Sebelum seragam putih abu-abu masuk lemari dan kita sibuk mengejar mimpi masing-masing.",
    creatorName: "Angkatan 2024",
    mapId: "classroom-breeze",
    passTier: "starter",
    privacyMode: "public",
    giftWrapEnabled: false,
    sharedWorldEnabled: true,
    melodyId: "campus-rain",
    lightingMood: "sunset",
    avatar: {
      skinTone: "#F6D5BE",
      hairStyle: "short-tuft",
      hairColor: "#2C2428",
      coatColor: "#4E9A76",
      accessory: "glasses",
    },
    decorProps: ["acoustic-guitar"],
    candlesLit: false,
    memories: buildSlots("classroom-breeze", [
      {
        title: "Tulisan Kapur Hari Terakhir Ujian",
        story:
          "Tidak ada yang berani menghapus papan tulis sore itu. Semua tanda tangan dan cita-cita kita tertulis penuh dari ujung kiri sampai kanan.",
        dateLabel: "18 April 2024",
        authorName: "Fajar",
        imageUrl: ILLUSTRATED_POLAROIDS.classroomDesk,
        voiceNoteLabel: "Suara bel pulang terakhir (0:16)",
      },
      {
        title: "Bangku Baris Ketiga Dekat Jendela",
        story:
          "Tempat paling strategis buat melihat hujan di lapangan basket sambil berbagi bekal buatan ibu sebelum jam pelajaran matematika dimulai.",
        dateLabel: "12 Januari 2024",
        authorName: "Laras",
        imageUrl: ILLUSTRATED_POLAROIDS.rainyStop,
      },
      {
        title: "Latihan Drama Musik Kelas",
        story:
          "Properti kardus seadanya dan latihan sampai sore di aula, tapi tepuk tangan satu sekolah hari itu rasanya seperti menang piala dunia.",
        dateLabel: "10 November 2023",
        authorName: "Bagas",
        imageUrl: ILLUSTRATED_POLAROIDS.birthdayCake,
      },
      {
        title: "Sore Perpisahan di Gerbang Sekolah",
        story:
          "Kita berjanji lima tahun lagi bakal berkumpul membuka kapsul waktu kelas ini dengan cerita versi dewasa kita.",
        dateLabel: "25 Mei 2024",
        authorName: "Wulan",
        imageUrl: ILLUSTRATED_POLAROIDS.sakuraBridge,
      },
    ]),
    timeCapsule: {
      enabled: true,
      unlockAtIso: "2029-05-25T10:00:00.000Z",
      recipientName: "Keluarga Besar XII IPA 2",
      sealedHint: "Kapsul Waktu Reuni 5 Tahun Angkatan — terkunci sampai 25 Mei 2029.",
      secretLetter:
        "Surat cita-cita 34 siswa XII IPA 2 tersimpan rapat di sini sampai hari reuni lima tahun kita.",
    },
    portal: {
      enabled: true,
      targetWorldId: "campus-loft",
      portalLabel: "Melangkah ke Masa Kuliah",
    },
    lanterns: [
      {
        id: "lc-1",
        senderName: "Pak Hendra (Wali Kelas)",
        message: "Ke mana pun kalian terbang nanti, jujur dan rendah hati tetap nomor satu.",
        createdAt: "2024-05-25",
        colorHex: "#95C8A3",
      },
    ],
    collaborators: [
      { id: "cc-1", name: "Fajar", coatColor: "#4E9A76", role: "Sahabat" },
      { id: "cc-2", name: "Laras", coatColor: "#D85A7F", role: "Sahabat" },
    ],
    createdAt: "2024-05-25T09:00:00.000Z",
  },

  {
    id: "campus-loft",
    slug: "campus-loft",
    title: "Kamar Rantau & Langkah Pertama",
    subtitle: "Empat tahun ditemani lampu meja kuning, tumpukan diktat, dan doa orang tua dari jauh.",
    creatorName: "Arga Pratama",
    mapId: "campus-loft",
    passTier: "plus",
    privacyMode: "public",
    giftWrapEnabled: false,
    sharedWorldEnabled: false,
    melodyId: "campus-rain",
    lightingMood: "night",
    avatar: {
      skinTone: "#FFE8D6",
      hairStyle: "bob",
      hairColor: "#3D2B26",
      coatColor: "#6C72B8",
      accessory: "beret",
    },
    decorProps: ["sleeping-cat", "acoustic-guitar", "star-telescope"],
    candlesLit: false,
    memories: buildSlots("campus-loft", [
      {
        title: "Malam Hening Sebelum Sidang Akhir",
        story:
          "Jam dua pagi, kemeja putih sudah disetrika tergantung di pintu lemari. Rasanya campur aduk antara takut dan tidak percaya perjalanan panjang ini hampir usai.",
        dateLabel: "4 Juli 2025",
        authorName: "Arga",
        imageUrl: ILLUSTRATED_POLAROIDS.campusDeskNight,
        voiceNoteLabel: "Catatan suara tengah malam (0:20)",
      },
      {
        title: "Telepon Ibu Saat Pengumuman Lulus",
        story:
          "Kalimat pertama Ibu di telepon bukan tanya nilai, melainkan 'Alhamdulillah, akhirnya kamu bisa tidur nyenyak malam ini, Nak.'",
        dateLabel: "5 Juli 2025",
        authorName: "Arga",
        imageUrl: ILLUSTRATED_POLAROIDS.classroomDesk,
      },
      {
        title: "Kardus Pindahan Kos Pertama",
        story:
          "Datang ke kota ini cuma bawa satu koper dan kipas angin kecil, pulang membawa sahabat seumur hidup dan keberanian baru.",
        dateLabel: "19 Agustus 2025",
        authorName: "Arga",
        imageUrl: ILLUSTRATED_POLAROIDS.rainyStop,
      },
      {
        title: "Kartu Identitas Hari Pertama Kerja",
        story:
          "Gugup luar biasa waktu pertama kali duduk di meja kantor sendiri. Semua lelah begadang di kamar kos rasanya terbayar lunas.",
        dateLabel: "3 November 2025",
        authorName: "Arga",
        imageUrl: ILLUSTRATED_POLAROIDS.sakuraBridge,
      },
    ]),
    timeCapsule: {
      enabled: true,
      unlockAtIso: "2030-11-03T09:00:00.000Z",
      recipientName: "Diriku lima tahun sejak hari pertama kerja",
      sealedHint: "Pesan pribadi untuk lima tahun perjalanan karier pertamaku.",
      secretLetter:
        "Semoga kamu tetap menjaga rasa ingin tahu dan tidak lupa menyempatkan pulang menengok Ibu sesibuk apa pun pekerjaanmu.",
    },
    portal: {
      enabled: true,
      targetWorldId: "sweetheart-garden",
      portalLabel: "Menuju Taman Pasangan",
    },
    lanterns: [],
    collaborators: [{ id: "cl-1", name: "Arga", coatColor: "#6C72B8", role: "Pemilik" }],
    createdAt: "2025-11-05T12:00:00.000Z",
  },

  {
    id: "eternal-chapel",
    slug: "eternal-chapel",
    title: "Hari Bahagia Raka & Nisa",
    subtitle: "Undangan taman 3D & ruang kenangan perjalanan kami menuju Sabtu, 12 Desember 2026.",
    creatorName: "Keluarga Raka & Nisa",
    mapId: "eternal-chapel",
    passTier: "wedding",
    privacyMode: "public",
    giftWrapEnabled: false,
    sharedWorldEnabled: true,
    melodyId: "chapel-breeze",
    lightingMood: "morning",
    avatar: {
      skinTone: "#FFE8D6",
      hairStyle: "ponytail",
      hairColor: "#3D2B26",
      coatColor: "#C85A7C",
      accessory: "bow",
    },
    decorProps: ["flower-vase"],
    candlesLit: false,
    memories: buildSlots("eternal-chapel", [
      {
        title: "Akad & Resepsi Taman Sore",
        story:
          "Sabtu, 12 Desember 2026 pukul 15.30 WIB di Pendopo Taman Kayu, Bandung. Kehadiran dan doa hangat Bapak, Ibu, serta sahabat adalah hadiah terindah bagi kami.",
        dateLabel: "12 Desember 2026",
        authorName: "Raka & Nisa",
        imageUrl: ILLUSTRATED_POLAROIDS.weddingArch,
        voiceNoteLabel: "Sambutan suara mempelai (0:19)",
      },
      {
        title: "Pertemuan Keluarga Dua Kota",
        story:
          "Hari hangat ketika kedua keluarga duduk satu meja untuk pertama kalinya, saling bertukar cerita masa kecil kami yang bikin malu.",
        dateLabel: "17 Mei 2026",
        authorName: "Nisa",
        imageUrl: ILLUSTRATED_POLAROIDS.birthdayCake,
      },
      {
        title: "Dari Payung Kuning ke Pelaminan",
        story:
          "Empat tahun lalu kami berteduh di halte kecil saat hujan deras. Tak menyangka langkah sederhana itu mengantar kami ke pelaminan ini.",
        dateLabel: "2022 – 2026",
        authorName: "Raka",
        imageUrl: ILLUSTRATED_POLAROIDS.sakuraBridge,
      },
      {
        title: "Pohon Lentera Doa Sahabat",
        story:
          "Tinggalkan doa atau pesan manis untuk rumah tangga baru kami melalui tombol Terbangkan Lentera di bawah layar.",
        dateLabel: "Buku Tamu Hidup",
        authorName: "Raka & Nisa",
        imageUrl: ILLUSTRATED_POLAROIDS.rainyStop,
      },
    ]),
    timeCapsule: {
      enabled: true,
      unlockAtIso: "2027-12-12T12:00:00.000Z",
      recipientName: "Ulang Tahun Pernikahan Pertama",
      sealedHint: "Janji tertulis tangan mempelai untuk dibuka tepat satu tahun setelah akad.",
      secretLetter:
        "Selamat satu tahun pernikahan! Terima kasih sudah saling sabar belajar menjadi rumah paling tenang.",
    },
    portal: {
      enabled: true,
      targetWorldId: "sweetheart-garden",
      portalLabel: "Kilas Balik Masa Pacaran",
    },
    lanterns: [
      {
        id: "lw-1",
        senderName: "Keluarga Besar Surabaya",
        message: "Semoga menjadi keluarga sakinah, mawaddah, warahmah sampai menua bersama.",
        createdAt: "2026-11-20",
        colorHex: "#F5D38E",
      },
      {
        id: "lw-2",
        senderName: "Reza & Maya",
        message: "Selamat menempuh hidup baru Raka & Nisa! Sampai jumpa di Bandung!",
        createdAt: "2026-11-22",
        colorHex: "#F4A9B8",
      },
    ],
    collaborators: [
      { id: "cw-1", name: "Raka", coatColor: "#4E9A76", role: "Pemilik" },
      { id: "cw-2", name: "Nisa", coatColor: "#C85A7C", role: "Pasangan" },
    ],
    createdAt: "2026-11-10T08:00:00.000Z",
  },
];
