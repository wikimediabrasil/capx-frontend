import {
  formatCampaignDateString,
  parseUTCDate,
  getLocaleFromLanguage,
} from '@/lib/utils/dateLocale';

describe('dateLocale utilities', () => {
  describe('parseUTCDate', () => {
    it('parses valid UTC date string', () => {
      const date = parseUTCDate('2024-06-15');
      expect(date).not.toBeNull();
      expect(date?.getUTCFullYear()).toBe(2024);
      expect(date?.getUTCMonth()).toBe(5); // 0-indexed
      expect(date?.getUTCDate()).toBe(15);
    });

    it('returns null for empty string', () => {
      expect(parseUTCDate('')).toBeNull();
    });

    it('returns null for invalid date string', () => {
      expect(parseUTCDate('invalid')).toBeNull();
      expect(parseUTCDate('2024-13-01')).toBeNull();
      expect(parseUTCDate('2024-01-32')).toBeNull();
    });

    it('returns null for null/undefined', () => {
      expect(parseUTCDate(null as any)).toBeNull();
      expect(parseUTCDate(undefined as any)).toBeNull();
    });
  });

  describe('getLocaleFromLanguage', () => {
    it('returns correct locale for known languages', () => {
      expect(getLocaleFromLanguage('en')).toBe('en-US');
      expect(getLocaleFromLanguage('pt')).toBe('pt-PT');
      expect(getLocaleFromLanguage('es')).toBe('es-ES');
      expect(getLocaleFromLanguage('fr')).toBe('fr-FR');
      expect(getLocaleFromLanguage('de')).toBe('de-DE');
    });

    it('falls back to en-US for unknown languages', () => {
      expect(getLocaleFromLanguage('unknown')).toBe('en-US');
      expect(getLocaleFromLanguage('')).toBe('en-US');
    });
  });

  describe('formatCampaignDateString', () => {
    it('returns null when both dates are null', () => {
      expect(formatCampaignDateString(null, null, 'en')).toBeNull();
    });

    it('returns null when both dates are empty strings', () => {
      expect(formatCampaignDateString('', '', 'en')).toBeNull();
    });

    it('formats single start date', () => {
      const result = formatCampaignDateString('2024-06-15', null, 'en');
      expect(result).toBe('06/15/2024');
    });

    it('formats single end date', () => {
      const result = formatCampaignDateString(null, '2024-12-31', 'en');
      expect(result).toBe('12/31/2024');
    });

    it('formats same start and end date as single date', () => {
      const result = formatCampaignDateString('2024-06-15', '2024-06-15', 'en');
      expect(result).toBe('06/15/2024');
    });

    it('formats different start and end dates as range', () => {
      const result = formatCampaignDateString('2024-06-15', '2024-12-31', 'en');
      expect(result).toBe('06/15/2024 - 12/31/2024');
    });

    it('formats dates in Portuguese locale', () => {
      const result = formatCampaignDateString('2024-06-15', '2024-12-31', 'pt');
      // pt-PT uses DD/MM/YYYY format
      expect(result).toBe('15/06/2024 - 31/12/2024');
    });

    it('formats dates in German locale', () => {
      const result = formatCampaignDateString('2024-06-15', '2024-12-31', 'de');
      // de-DE uses DD.MM.YYYY format
      expect(result).toBe('15.06.2024 - 31.12.2024');
    });

    it('formats dates in Japanese locale', () => {
      const result = formatCampaignDateString('2024-06-15', '2024-12-31', 'ja');
      // ja-JP uses YYYY/MM/DD format
      expect(result).toBe('2024/06/15 - 2024/12/31');
    });

    it('handles dates at year boundaries', () => {
      const result = formatCampaignDateString('2024-12-31', '2025-01-01', 'en');
      expect(result).toBe('12/31/2024 - 01/01/2025');
    });

    it('handles leap year dates', () => {
      const result = formatCampaignDateString('2024-02-29', '2024-02-29', 'en');
      expect(result).toBe('02/29/2024');
    });

    it('does not apply timezone conversion - date stays the same regardless of locale', () => {
      // The date 2024-06-15 should stay 2024-06-15 in all locales
      // when parsed as UTC and formatted with timeZone: 'UTC'
      const resultEn = formatCampaignDateString('2024-06-15', null, 'en');
      const resultPt = formatCampaignDateString('2024-06-15', null, 'pt');
      const resultJa = formatCampaignDateString('2024-06-15', null, 'ja');

      // All should represent the same date (June 15, 2024)
      expect(resultEn).toBe('06/15/2024');
      expect(resultPt).toBe('15/06/2024');
      expect(resultJa).toBe('2024/06/15');
    });
  });
});
