export type Language = 'id' | 'en';

export interface Translations {
  nav: {
    homeAria: string;
    langSwitchAria: string;
    scrollMore: string;
    scrollMoreAria: string;
  };
  heatmap: {
    ariaLabel: string;
    tooltipHover: string;
    contribution: string;
    contributions: string;
    on: string;
    yearSummary: (count: number) => string;
    less: string;
    more: string;
    days: [string, string, string];
  };
  hero: {
    helloIm: string;
    name: string;
    leadBefore: string;
    leadMuted: string;
    leadShare: string;
    and: string;
    leadKeep: string;
    statusAvailable: string;
    exploreWorks: string;
    contactMe: string;
    discipline: string;
  };
  bento: {
    ariaLabel: string;
    typing: {
      badge: string;
      idleHint: string;
      doneHint: string;
      inputAria: string;
      restartAria: string;
      wpmLabel: string;
      accLabel: string;
      bestLabel: string;
    };
    location: {
      badge: string;
      city: string;
      coords: string;
      timezone: string;
      morning: string;
      afternoon: string;
      evening: string;
      night: string;
      copied: string;
    };
    audio: {
      badge: string;
      title: string;
      playing: string;
      paused: string;
      playAria: string;
      pauseAria: string;
      presets: {
        id: 'aurora' | 'deep';
        label: string;
      }[];
    };
    command: {
      badge: string;
      subtitle: string;
      triggerLabel: string;
      shortcutHint: string;
      stepHint: string;
      paletteHint: string;
      escHint: string;
    };
  };
  commandPalette: {
    ariaLabel: string;
    searchPlaceholder: string;
    noResults: string;
    groupProjects: string;
    groupNavigation: string;
    groupActions: string;
    navHeatmap: string;
    navWorks: string;
    navExperience: string;
    navEducation: string;
    navTechStack: string;
    actionToggleTheme: string;
    actionSwitchLang: string;
    actionCopyEmail: string;
    actionGithub: string;
    actionLinkedin: string;
    escHint: string;
  };
  tabs: {
    experience: string;
    education: string;
    works: string;
  };
  works: {
    viewCaseStudy: string;
    liveDemo: string;
    quickPreview: string;
    techStackAria: string;
  };
  techLoadout: {
    ariaLabel: string;
    badge: string;
    equippedLabel: string;
    resetAll: string;
    releaseOne: string;
    equipAction: string;
    filterSector: string;
    showAll: string;
    allLabel: string;
    orbitUnit: string;
    standbyTitle: string;
    equippedTag: string;
    sectorHint: string;
    emptyTray: string;
    stackCountLabel: string;
    trayTitle: string;
    trayPlaceholder: string;
    equippedListAria: string;
    allEquippedTitle: string;
  };
  footer: {
    rights: string;
    navAria: string;
  };
  modal: {
    backToWorks: string;
    liveSite: string;
    visitLiveSite: string;
    githubRepo: string;
    inspectGithubRepo: string;
    sourceAcademic: string;
    closeAria: string;
    sec01Title: string;
    sec01Sub: string;
    sec02Title: string;
    sec03Title: string;
    sec04Title: string;
    sec05Title: string;
    sec06Title: string;
    codeSnippetLabel: string;
    sec07Title: string;
    colMetric: string;
    colOutput: string;
    colBenchmark: string;
    sec08Title: string;
    secRefTitle: string;
  };
}

export const translations: Record<Language, Translations> = {
  id: {
    nav: {
      homeAria: "beranda novan.arm",
      langSwitchAria: "Ganti bahasa (ID / EN)",
      scrollMore: "scroll kebawah",
      scrollMoreAria: "Scroll kebawah ke segmen berikutnya",
    },
    heatmap: {
      ariaLabel: "Kalender kontribusi GitHub",
      tooltipHover: "arahkan kursor ke kotak untuk melihat riwayat kontribusi",
      contribution: "kontribusi",
      contributions: "kontribusi",
      on: "pada",
      yearSummary: (count: number) => `${count} kontribusi dalam satu tahun terakhir`,
      less: "Sedikit",
      more: "Banyak",
      days: ["Sen", "Rab", "Jum"],
    },
    hero: {
      helloIm: "halo, saya",
      name: "Novandi Ahmad Ramdhan",
      leadBefore: "seorang software engineer dengan fondasi kuat dalam rekayasa informatika dan pengembangan web modern.",
      leadMuted: "saya memiliki ketertarikan mendalam pada apa yang terjadi di balik layar—mulai dari arsitektur backend yang bersih, keamanan dan kriptografi digital, hingga bagaimana sistem cerdas bertenaga AI mempercepat alur kerja industri nyata.",
      leadShare: "saya membagikan perjalanan dan wawasan di",
      and: "dan",
      leadKeep: ", serta mendokumentasikan seluruh proyek yang saya bangun di",
      statusAvailable: "Tersedia untuk kerja",
      exploreWorks: "Jelajahi Karya",
      contactMe: "Hubungi Saya",
      discipline: "S1 Informatika · Software Engineering & Cryptography",
    },
    bento: {
      ariaLabel: "Playground & Utilitas Interaktif",
      typing: {
        badge: "Code Typing Test · 15d",
        idleHint: "Klik kotak kode lalu ketik untuk mulai",
        doneHint: "Selesai! Tekan reset untuk ulang",
        inputAria: "Ketik cuplikan kode di sini",
        restartAria: "Ulangi tes mengetik",
        wpmLabel: "WPM",
        accLabel: "Akurasi",
        bestLabel: "Rekor",
      },
      location: {
        badge: "Zona Waktu Lokal",
        city: "Cibinong, Bogor",
        coords: "6.48° LS · 106.85° BT",
        timezone: "WIB · UTC+7",
        morning: "Pagi di Bogor",
        afternoon: "Siang di Bogor",
        evening: "Sore di Bogor",
        night: "Malam di Bogor",
        copied: "Tersalin!",
      },
      audio: {
        badge: "Focus Audio",
        title: "Ambient Synth",
        playing: "Sedang diputar",
        paused: "Siap diputar",
        playAria: "Putar audio fokus ambient",
        pauseAria: "Jeda audio fokus ambient",
        presets: [
          { id: "aurora", label: "Aurora Pad" },
          { id: "deep", label: "Deep Focus" },
        ],
      },
      command: {
        badge: "Pintasan Keyboard",
        subtitle: "Navigasi cepat seluruh bagian situs via keyboard.",
        triggerLabel: "Buka Command Palette...",
        shortcutHint: "Ctrl + K",
        stepHint: "Pindah segmen",
        paletteHint: "Cari & lompat cepat",
        escHint: "Tutup modal",
      },
    },
    commandPalette: {
      ariaLabel: "Menu perintah cepat",
      searchPlaceholder: "Ketik nama proyek, bagian halaman, atau aksi...",
      noResults: "Tidak ada perintah yang cocok.",
      groupProjects: "Studi Kasus Proyek",
      groupNavigation: "Navigasi Halaman",
      groupActions: "Aksi Cepat",
      navHeatmap: "Kalender Kontribusi GitHub",
      navWorks: "Daftar Karya & Proyek",
      navExperience: "Pengalaman (Program Asah)",
      navEducation: "Pendidikan & IPK",
      navTechStack: "Tech Stack Interaktif",
      actionToggleTheme: "Ubah Tema (Gelap / Terang)",
      actionSwitchLang: "Ganti Bahasa (ID / EN)",
      actionCopyEmail: "Salin Email (novandiramdhan5@gmail.com)",
      actionGithub: "Buka Profil GitHub",
      actionLinkedin: "Buka Profil LinkedIn",
      escHint: "ESC untuk tutup",
    },
    tabs: {
      experience: "pengalaman",
      education: "pendidikan",
      works: "karya",
    },
    works: {
      viewCaseStudy: "lihat studi kasus lengkap",
      liveDemo: "live demo",
      quickPreview: "pratinjau cepat",
      techStackAria: "Teknologi yang digunakan",
    },
    techLoadout: {
      ariaLabel: "Tech Stack",
      badge: "Tech Stack",
      equippedLabel: "Dipilih",
      resetAll: "Reset",
      releaseOne: "Hapus",
      equipAction: "Pilih",
      filterSector: "Filter kategori",
      showAll: "Tampilkan semua",
      allLabel: "Semua",
      orbitUnit: "item",
      standbyTitle: "Pilih Kategori atau Ikon",
      equippedTag: "Dipilih",
      sectorHint: "Klik ikon untuk melihat detail.",
      emptyTray: "Klik kategori atau ikon untuk melihat detail.",
      stackCountLabel: "Teknologi",
      trayTitle: "Tech Stack Dipilih",
      trayPlaceholder: "Belum ada teknologi yang dipilih.",
      equippedListAria: "Daftar teknologi dipilih",
      allEquippedTitle: "Semua Teknologi Dipilih",
    },
    footer: {
      rights: "hak cipta dilindungi",
      navAria: "Navigasi footer",
    },
    modal: {
      backToWorks: "kembali ke daftar karya",
      liveSite: "live site",
      visitLiveSite: "kunjungi website live",
      githubRepo: "kunjungi repositori github",
      inspectGithubRepo: "periksa repositori github",
      sourceAcademic: "sumber: riset akademik & rekayasa internal",
      closeAria: "Tutup Studi Kasus",
      sec01Title: "01. latar belakang masalah & motivasi",
      sec01Sub: "Mengapa masalah ini krusial untuk diselesaikan",
      sec02Title: "02. tujuan & ruang lingkup rekayasa",
      sec03Title: "03. peran & kontribusi terverifikasi",
      sec04Title: "04. teknologi & stack teknis terverifikasi",
      sec05Title: "05. arsitektur sistem & alur pemrosesan",
      sec06Title: "06. keputusan implementasi utama",
      codeSnippetLabel: "cuplikan implementasi",
      sec07Title: "07. hasil terverifikasi & validasi empiris",
      colMetric: "metrik evaluasi",
      colOutput: "output terverifikasi",
      colBenchmark: "teoretis / acuan benchmark",
      sec08Title: "08. batasan transparan & pengembangan masa depan",
      secRefTitle: "standar teknis & referensi",
    },
  },
  en: {
    nav: {
      homeAria: "novan.arm home",
      langSwitchAria: "Switch language (EN / ID)",
      scrollMore: "scroll down",
      scrollMoreAria: "Scroll down to next segment",
    },
    heatmap: {
      ariaLabel: "GitHub contribution calendar",
      tooltipHover: "hover on any block to see live contributions",
      contribution: "contribution",
      contributions: "contributions",
      on: "on",
      yearSummary: (count: number) => `${count} contributions in the last year`,
      less: "Less",
      more: "More",
      days: ["Mon", "Wed", "Fri"],
    },
    hero: {
      helloIm: "hello, i'm",
      name: "Novandi Ahmad Ramdhan",
      leadBefore: "a software engineer with a strong foundation in informatics and web development.",
      leadMuted: "i'm curious about what happens behind the screen—from clean backend architectures and digital security to how AI-driven systems power real-world industrial workflows.",
      leadShare: "i share my journey on",
      and: "and",
      leadKeep: ", and keep everything i build on",
      statusAvailable: "Available for work",
      exploreWorks: "Explore Works",
      contactMe: "Get in Touch",
      discipline: "B.Sc. Informatics · Software Engineering & Cryptography",
    },
    bento: {
      ariaLabel: "Interactive Playground & Utilities",
      typing: {
        badge: "Code Typing Test · 15s",
        idleHint: "Click the code box and start typing",
        doneHint: "Finished! Hit reset to try again",
        inputAria: "Type the code snippet here",
        restartAria: "Restart typing test",
        wpmLabel: "WPM",
        accLabel: "Accuracy",
        bestLabel: "Best",
      },
      location: {
        badge: "Local Timezone",
        city: "Cibinong, Bogor",
        coords: "6.48° S · 106.85° E",
        timezone: "WIB · UTC+7",
        morning: "Morning in Bogor",
        afternoon: "Afternoon in Bogor",
        evening: "Evening in Bogor",
        night: "Night in Bogor",
        copied: "Copied!",
      },
      audio: {
        badge: "Focus Audio",
        title: "Ambient Synth",
        playing: "Now playing",
        paused: "Ready to play",
        playAria: "Play ambient focus synth",
        pauseAria: "Pause ambient focus synth",
        presets: [
          { id: "aurora", label: "Aurora Pad" },
          { id: "deep", label: "Deep Focus" },
        ],
      },
      command: {
        badge: "Keyboard Shortcuts",
        subtitle: "Navigate every section quickly from your keyboard.",
        triggerLabel: "Open Command Palette...",
        shortcutHint: "Ctrl + K",
        stepHint: "Step sections",
        paletteHint: "Quick search & jump",
        escHint: "Close modal",
      },
    },
    commandPalette: {
      ariaLabel: "Quick command menu",
      searchPlaceholder: "Search projects, page sections, or actions...",
      noResults: "No matching commands found.",
      groupProjects: "Project Case Studies",
      groupNavigation: "Page Navigation",
      groupActions: "Quick Actions",
      navHeatmap: "GitHub Contribution Calendar",
      navWorks: "Featured Works & Projects",
      navExperience: "Experience (Program Asah)",
      navEducation: "Education & GPA",
      navTechStack: "Interactive Tech Stack",
      actionToggleTheme: "Toggle Theme (Dark / Light)",
      actionSwitchLang: "Switch Language (ID / EN)",
      actionCopyEmail: "Copy Email (novandiramdhan5@gmail.com)",
      actionGithub: "Open GitHub Profile",
      actionLinkedin: "Open LinkedIn Profile",
      escHint: "ESC to close",
    },
    tabs: {
      experience: "experience",
      education: "education",
      works: "works",
    },
    works: {
      viewCaseStudy: "view full case study",
      liveDemo: "live demo",
      quickPreview: "quick preview",
      techStackAria: "Tech stack",
    },
    techLoadout: {
      ariaLabel: "Tech Stack",
      badge: "Tech Stack",
      equippedLabel: "Selected",
      resetAll: "Reset",
      releaseOne: "Remove",
      equipAction: "Select",
      filterSector: "Filter category",
      showAll: "Show all",
      allLabel: "All",
      orbitUnit: "items",
      standbyTitle: "Select a Category or Icon",
      equippedTag: "Selected",
      sectorHint: "Click an icon to view details.",
      emptyTray: "Click a category or icon to view details.",
      stackCountLabel: "Technologies",
      trayTitle: "Selected Tech Stack",
      trayPlaceholder: "No technologies selected yet.",
      equippedListAria: "Selected technologies",
      allEquippedTitle: "All Technologies Selected",
    },
    footer: {
      rights: "all right reserved",
      navAria: "Footer navigation",
    },
    modal: {
      backToWorks: "back to works",
      liveSite: "live site",
      visitLiveSite: "open live website",
      githubRepo: "visit github repository",
      inspectGithubRepo: "inspect github repository",
      sourceAcademic: "source: academic & internal engineering",
      closeAria: "Close Case Study",
      sec01Title: "01. problem statement & motivation",
      sec01Sub: "Why this problem matters",
      sec02Title: "02. objectives & engineering scope",
      sec03Title: "03. verified role & contribution",
      sec04Title: "04. verified technical stack",
      sec05Title: "05. system architecture & processing workflow",
      sec06Title: "06. key implementation decisions",
      codeSnippetLabel: "implementation snippet",
      sec07Title: "07. verified results & empirical validation",
      colMetric: "evaluation metric",
      colOutput: "verified output",
      colBenchmark: "theoretical / benchmark",
      sec08Title: "08. transparent limitations & future work",
      secRefTitle: "technical standards & references",
    },
  },
};
