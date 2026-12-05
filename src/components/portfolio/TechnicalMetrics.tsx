import React from 'react';
import { useLanguage } from '../../context/useLanguage';
import { RevealOnScroll } from '../RevealOnScroll';

export const TechnicalMetrics: React.FC = () => {
  const { profile, t } = useLanguage();

  return (
    <RevealOnScroll delay={30} distance={16} className="w-full">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-white/90 dark:bg-[#0a1222] border border-[#cfe2f5] dark:border-[#182b4a] shadow-2xs transition-colors">
        <div className="space-y-1">
          <div className="font-dm-sans italic font-bold text-2xl sm:text-3xl text-[#0c192c] dark:text-[#f0f7ff] transition-colors">{profile.verifiedMetrics.gpa}</div>
          <div className="font-space text-xs sm:text-[13px] text-[#577399] dark:text-[#8fb0d8] uppercase tracking-wider font-semibold transition-colors">{t.credibility.gpaSub}</div>
        </div>
        <div className="space-y-1">
          <div className="inline-block pr-1 font-dm-sans italic font-bold text-2xl sm:text-3xl bg-gradient-to-r from-[#2563eb] to-[#0d9488] dark:from-[#38bdf8] dark:to-[#2dd4bf] bg-clip-text text-transparent">{t.credibility.tests}</div>
          <div className="font-space text-xs sm:text-[13px] text-[#577399] dark:text-[#8fb0d8] uppercase tracking-wider font-semibold transition-colors">{t.credibility.testsSub}</div>
        </div>
        <div className="space-y-1">
          <div className="font-dm-sans italic font-bold text-2xl sm:text-3xl text-[#0c192c] dark:text-[#f0f7ff] transition-colors">{t.credibility.nist}</div>
          <div className="font-space text-xs sm:text-[13px] text-[#577399] dark:text-[#8fb0d8] uppercase tracking-wider font-semibold transition-colors">{t.credibility.nistSub}</div>
        </div>
        <div className="space-y-1">
          <div className="font-dm-sans italic font-bold text-2xl sm:text-3xl text-[#0c192c] dark:text-[#f0f7ff] transition-colors">{t.credibility.data}</div>
          <div className="font-space text-xs sm:text-[13px] text-[#577399] dark:text-[#8fb0d8] uppercase tracking-wider font-semibold transition-colors">{t.credibility.dataSub}</div>
        </div>
      </div>
    </RevealOnScroll>
  );
};
