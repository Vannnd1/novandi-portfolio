import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TimelineSection } from '../components/portfolio/TimelineSection';
import { LanguageProvider } from '../context/LanguageContext';

describe('TimelineSection', () => {
  it('renders Dicoding blog proof link on Program Asah experience entry', () => {
    const dicodingUrl =
      'https://www.dicoding.com/blog/asah-pelatihan-teknologi-intensif-dari-dicoding-untuk-siapkan-mahasiswa-jadi-tech-talent-siap-karier/';

    render(
      <LanguageProvider>
        <TimelineSection type="experience" />
      </LanguageProvider>
    );

    const link = screen.getByRole('link', { name: /dicoding blog/i });
    expect(link).toHaveAttribute('href', dicodingUrl);
    expect(link).toHaveAttribute('target', '_blank');
  });
});
