import type { Language } from './translations';

export type TechFishId =
  | 'react'
  | 'typescript'
  | 'javascript'
  | 'python'
  | 'nodejs'
  | 'express'
  | 'postgresql'
  | 'tailwindcss'
  | 'supabase'
  | 'vite'
  | 'vitest'
  | 'gemini'
  | 'claude'
  | 'chatgpt'
  | 'antigravity'
  | 'scikit-learn'
  | 'git';

export type TechRoleId = 'frontend' | 'backend' | 'ai-data' | 'tooling';

export interface TechRoleSector {
  id: TechRoleId;
  label: Record<Language, string>;
  shortLabel: string;
  color: string;
  summary: Record<Language, string>;
}

export const TECH_ROLE_SECTORS: TechRoleSector[] = [
  {
    id: 'frontend',
    label: { id: 'Frontend & UI', en: 'Frontend & UI' },
    shortLabel: 'Frontend',
    color: '#00d9ff',
    summary: {
      id: 'Antarmuka web interaktif, manajemen state, dan sistem desain responsif.',
      en: 'Interactive web interfaces, client state management, and responsive UI systems.',
    },
  },
  {
    id: 'backend',
    label: { id: 'Backend & DB', en: 'Backend & DB' },
    shortLabel: 'Backend',
    color: '#3b82f6',
    summary: {
      id: 'RESTful API, otorisasi RBAC/SoD, transaksi ACID, dan pipeline data.',
      en: 'RESTful APIs, RBAC/SoD authorization, ACID transactions, and ETL pipelines.',
    },
  },
  {
    id: 'ai-data',
    label: { id: 'AI, Data & ML', en: 'AI, Data & ML' },
    shortLabel: 'AI & Data',
    color: '#2dd4bf',
    summary: {
      id: 'Kriptografi citra medis, analitik retail, NLP bahasa Indonesia, dan LLM.',
      en: 'Medical image cryptography, retail analytics, Indonesian NLP, and LLM integration.',
    },
  },
  {
    id: 'tooling',
    label: { id: 'Build, Test & Git', en: 'Build, Test & Git' },
    shortLabel: 'Test & Git',
    color: '#818cf8',
    summary: {
      id: 'Pengujian otomatis (252 tes), bundling cepat, Git tim, serta AI tools (Claude, ChatGPT, Antigravity) sebagai pembantu workflow.',
      en: 'Automated testing (252 tests), fast production builds, team Git workflows, and AI tools (Claude, ChatGPT, Antigravity) as workflow accelerators.',
    },
  },
];

export interface TechFishItem {
  id: TechFishId;
  name: string;
  role: TechRoleId;
  accentColor: string;
  category: Record<Language, string>;
  usedIn: Record<Language, string>;
}

export const TECH_POND_ITEMS: TechFishItem[] = [
  {
    id: 'react',
    name: 'React',
    role: 'frontend',
    accentColor: '#38bdf8',
    category: { id: 'Frontend UI', en: 'Frontend UI' },
    usedIn: {
      id: 'Digunakan di MOM/MES Enterprise, RetailInsight AI, Capstone Program Asah, dan portofolio ini.',
      en: 'Used across Enterprise MOM/MES, RetailInsight AI, Asah Capstone, and this portfolio.',
    },
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    role: 'frontend',
    accentColor: '#3178c6',
    category: { id: 'Bahasa Pemrograman', en: 'Language' },
    usedIn: {
      id: 'Digunakan pada arsitektur full-stack MOM/MES (React 19 + Express) dan kode portofolio ini.',
      en: 'Powers the MOM/MES full-stack monorepo (React 19 + Express) and this portfolio.',
    },
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    role: 'frontend',
    accentColor: '#eab308',
    category: { id: 'Bahasa Pemrograman', en: 'Language' },
    usedIn: {
      id: 'Digunakan untuk engine cross-filtering RetailInsight AI serta aplikasi edukasi Sahabat Dunia.',
      en: 'Used in RetailInsight AI in-memory cross-filtering and Sahabat Dunia web app.',
    },
  },
  {
    id: 'python',
    name: 'Python',
    role: 'ai-data',
    accentColor: '#3776ab',
    category: { id: 'Riset & AI', en: 'Research & AI' },
    usedIn: {
      id: 'Engine utama Skripsi Kriptografi Citra Medis (Numba JIT 18 ms) & pipeline NLP Sentimen YouTube.',
      en: 'Core engine for Medical Image Cryptography Thesis (18 ms Numba JIT) & YouTube Sentiment NLP.',
    },
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    role: 'backend',
    accentColor: '#22c55e',
    category: { id: 'Backend & ETL', en: 'Backend & ETL' },
    usedIn: {
      id: 'Backend API MOM/MES, skrip ETL pemrosesan 541.909 transaksi retail, dan backend Capstone Asah.',
      en: 'Powers MOM/MES backend APIs, 541,909-row retail ETL preprocessing, and Asah Capstone backend.',
    },
  },
  {
    id: 'express',
    name: 'Express',
    role: 'backend',
    accentColor: '#64748b',
    category: { id: 'Backend REST API', en: 'Backend REST API' },
    usedIn: {
      id: 'REST API server dengan RBAC & Segregation of Duties di MOM/MES serta layanan backend Capstone Asah.',
      en: 'REST API layer enforcing RBAC & Segregation of Duties in MOM/MES and Asah Capstone.',
    },
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    role: 'backend',
    accentColor: '#336791',
    category: { id: 'Basis Data', en: 'Database' },
    usedIn: {
      id: 'Ledger inventaris ACID dengan row-level locking di MOM/MES serta persistensi cloud Adaptive Learning Insight.',
      en: 'ACID inventory ledger with row-level locking in MOM/MES and cloud persistence in Asah Capstone.',
    },
  },
  {
    id: 'tailwindcss',
    name: 'Tailwind CSS',
    role: 'frontend',
    accentColor: '#06b6d4',
    category: { id: 'Styling & UI', en: 'Styling & UI' },
    usedIn: {
      id: 'Sistem desain responsif di MOM/MES, RetailInsight AI, Adaptive Learning Insight, dan portofolio ini.',
      en: 'Responsive design system in MOM/MES, RetailInsight AI, Asah Capstone, and this portfolio.',
    },
  },
  {
    id: 'supabase',
    name: 'Supabase',
    role: 'backend',
    accentColor: '#3ecf8e',
    category: { id: 'Cloud Database', en: 'Cloud Database' },
    usedIn: {
      id: 'Basis data cloud PostgreSQL untuk melacak progres belajar & metrik kuis di Capstone Program Asah.',
      en: 'Cloud PostgreSQL backend tracking student velocity & quiz mastery in the Asah Capstone.',
    },
  },
  {
    id: 'vite',
    name: 'Vite',
    role: 'tooling',
    accentColor: '#6366f1',
    category: { id: 'Build Tool', en: 'Build Tool' },
    usedIn: {
      id: 'Bundler frontend ultra-cepat (1,39 detik di MOM/MES), RetailInsight AI, dan portofolio pribadi.',
      en: 'High-speed frontend build toolchain (1.39s production bundle in MOM/MES) and RetailInsight AI.',
    },
  },
  {
    id: 'vitest',
    name: 'Vitest',
    role: 'tooling',
    accentColor: '#84cc16',
    category: { id: 'Automated Testing', en: 'Automated Testing' },
    usedIn: {
      id: 'Menjalankan 252 automated tests (96.6% core logic coverage) pada MOM/MES & test suite portofolio ini.',
      en: 'Runs 252 automated tests (96.6% core logic coverage) in MOM/MES and this portfolio test suite.',
    },
  },
  {
    id: 'gemini',
    name: 'Gemini AI',
    role: 'ai-data',
    accentColor: '#a855f7',
    category: { id: 'Generative AI & Workflow', en: 'Generative AI & Workflow' },
    usedIn: {
      id: 'Integrasi API asisten AI Analyst (failover 4-model) di RetailInsight AI, sekaligus alat bantu brainstorming dan percepatan workflow—bukan pengganti rekayasa mandiri.',
      en: 'API integration for RetailInsight AI Analyst (4-model failover), plus an assistive brainstorming tool to speed up workflows—not a replacement for human engineering.',
    },
  },
  {
    id: 'claude',
    name: 'Claude',
    role: 'tooling',
    accentColor: '#d97757',
    category: { id: 'AI Workflow Tool', en: 'AI Workflow Tool' },
    usedIn: {
      id: 'Alat bantu workflow untuk diskusi arsitektur, refactoring, dan tinjauan logika di seluruh proyek—keputusan desain dan validasi tetap dikerjakan manual.',
      en: 'Assistive workflow tool for architecture discussion, refactoring, and logic review across projects—final design decisions and validation remain human-driven.',
    },
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    role: 'tooling',
    accentColor: '#10a37f',
    category: { id: 'AI Workflow Tool', en: 'AI Workflow Tool' },
    usedIn: {
      id: 'Alat bantu eksplorasi ide, debugging cepat, dan penyusunan dokumentasi teknis agar pengerjaan proyek lebih efisien tanpa bergantung penuh pada AI.',
      en: 'Assistive tool for ideation, quick debugging, and technical documentation to accelerate project delivery without relying entirely on AI.',
    },
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    role: 'tooling',
    accentColor: '#00d9ff',
    category: { id: 'AI Workflow Tool', en: 'AI Workflow Tool' },
    usedIn: {
      id: 'Agentic coding assistant untuk mempercepat boilerplate, navigasi kode, dan iterasi UI—arsitektur, logika inti, dan pengujian tetap dikontrol penuh secara manual.',
      en: 'Agentic coding assistant to accelerate boilerplate, codebase navigation, and UI iteration—core architecture, logic, and testing stay fully human-controlled.',
    },
  },
  {
    id: 'scikit-learn',
    name: 'Scikit-Learn',
    role: 'ai-data',
    accentColor: '#f97316',
    category: { id: 'Machine Learning', en: 'Machine Learning' },
    usedIn: {
      id: 'Klasifikasi sentimen TF-IDF & Linear SVM berbobot seimbang (akurasi uji 86%) pada analisis Film Jumbo.',
      en: 'TF-IDF & class-weighted Linear SVM classifier (86% test accuracy) for YouTube Sentiment NLP.',
    },
  },
  {
    id: 'git',
    name: 'Git & GitHub',
    role: 'tooling',
    accentColor: '#f05032',
    category: { id: 'Version Control', en: 'Version Control' },
    usedIn: {
      id: 'Alur feature-branch, code review PR tim 5 orang, dan manajemen seluruh repositori proyek.',
      en: 'Feature-branch workflows, 5-member team PR code reviews, and all project repositories.',
    },
  },
];
