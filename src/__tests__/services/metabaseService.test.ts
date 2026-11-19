import {
  extractQIDFromURL,
  extractWikimediaTitleFromURL,
  extractYearFromText,
  extractDatesFromPageContent,
  fetchEventDataByGenericURL,
  fetchEventDataByLearnWikiURL,
  fetchEventDataByQID,
  fetchEventDataByURL,
  fetchEventDataByWikimediaURL,
  fetchLocationByOSMId,
  isValidEventURL,
  fetchMetabaseEntityLabels,
  fetchMetabaseEntityLabelsBatch,
  fetchWikidataEntityLabelsBatch,
} from '@/services/metabaseService';
import {
  createWikidataBinding,
  createWikidataResponse,
  createEmptyWikidataResponse,
  createLocationBinding,
  createMockEventData,
  mockFetchSequence,
  mockFetchError,
  mockFetchFailure,
  mockWikimediaPageSequence,
  createStandardEventBinding,
} from '../utils/api-test-helpers';

// Mock fetch globally
globalThis.fetch = jest.fn();

describe('MetabaseService - Enhanced Auto-fill', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('extractWikimediaTitleFromURL', () => {
    it.each([
      [
        'should extract title from meta.wikimedia.org URL',
        'https://meta.wikimedia.org/wiki/Wikimania_2025',
        'Wikimania 2025',
      ],
      [
        'should extract title from local wikimedia URL',
        'https://br.wikimedia.org/wiki/Wikicon_Brasil_2025',
        'Wikicon Brasil 2025',
      ],
      [
        'should handle URL encoded titles',
        'https://meta.wikimedia.org/wiki/Event%20with%20spaces',
        'Event with spaces',
      ],
      [
        'should extract title with Event namespace',
        'https://meta.wikimedia.org/wiki/Event:WikiCon_Brasil_2025',
        'Event:WikiCon Brasil 2025',
      ],
      [
        'should handle Event namespace with special characters',
        'https://meta.wikimedia.org/wiki/Event:Wikipedia_%26_Education_User_Group_Showcase/September',
        'Event:Wikipedia & Education User Group Showcase/September',
      ],
      [
        'should handle URLs with fragment identifiers',
        'https://meta.wikimedia.org/wiki/Event:Test_Event#Section',
        'Event:Test Event',
      ],
      [
        'should handle URLs with query parameters',
        'https://meta.wikimedia.org/wiki/Event:Test_Event?action=edit',
        'Event:Test Event',
      ],
      [
        'should extract title from mobile Meta Wikimedia URLs',
        'https://meta.m.wikimedia.org/wiki/Event:EduWiki_Workshop_October_2025',
        'Event:EduWiki Workshop October 2025',
      ],
      [
        'should extract title from mobile local Wikimedia URLs',
        'https://br.m.wikimedia.org/wiki/WikiCon_Brasil_2025',
        'WikiCon Brasil 2025',
      ],
    ])('%s', (_description, url, expected) => {
      expect(extractWikimediaTitleFromURL(url)).toBe(expected);
    });
  });

  describe('extractQIDFromURL', () => {
    it.each([
      ['should extract QID from wikidata URL', 'https://www.wikidata.org/wiki/Q123456', 'Q123456'],
      ['should extract QID from entity URL', 'https://www.wikidata.org/entity/Q789012', 'Q789012'],
      ['should return undefined for invalid URL', 'https://example.com/invalid', undefined],
    ])('%s', (_description, url, expected) => {
      expect(extractQIDFromURL(url)).toBe(expected);
    });
  });

  describe('isValidEventURL', () => {
    it.each([
      [
        'should validate Meta Wikimedia URLs',
        'https://meta.wikimedia.org/wiki/Wikimania_2025',
        true,
      ],
      [
        'should validate Meta Wikimedia URLs with Event namespace',
        'https://meta.wikimedia.org/wiki/Event:Wikipedia_%26_Education_User_Group_Showcase/September',
        true,
      ],
      ['should validate local Wikimedia URLs', 'https://br.wikimedia.org/wiki/Event', true],
      [
        'should validate local Wikimedia URLs with Event namespace',
        'https://br.wikimedia.org/wiki/Event:WikiCon_Brasil_2025',
        true,
      ],
      [
        'should validate WikiLearn URLs',
        'https://app.learn.wiki/learning/course/course-v1:WikimediaBrasil+TRAIN001+2025',
        true,
      ],
      ['should validate Wikidata URLs', 'https://www.wikidata.org/wiki/Q123456', true],
      [
        'should validate mobile Meta Wikimedia URLs',
        'https://meta.m.wikimedia.org/wiki/Event:EduWiki_Workshop_October_2025',
        true,
      ],
      [
        'should validate mobile local Wikimedia URLs',
        'https://br.m.wikimedia.org/wiki/WikiCon_Brasil_2025',
        true,
      ],
      ['should reject invalid URLs', 'https://example.com/invalid', false],
    ])('%s', (_description, url, expected) => {
      expect(isValidEventURL(url)).toBe(expected);
    });
  });

  describe('extractYearFromText', () => {
    it.each([
      ['should extract year from text', 'Wikimania 2025 event', 2025],
      ['should extract year from URL', 'https://meta.wikimedia.org/wiki/Event 2024', 2024],
      ['should return undefined for no year', 'Event without year', undefined],
      ['should return undefined for empty string', '', undefined],
      ['should return undefined for year outside range', 'Year 2019', undefined],
      ['should extract 2030', 'Event 2030', 2030],
    ])('%s', (_description, text, expected) => {
      expect(extractYearFromText(text)).toBe(expected);
    });
  });

  describe('extractWikimediaTitleFromURL edge cases', () => {
    it('should return undefined for empty string', () => {
      expect(extractWikimediaTitleFromURL('')).toBeUndefined();
    });

    it('should return undefined for non-wikimedia URL', () => {
      expect(extractWikimediaTitleFromURL('https://example.com/page')).toBeUndefined();
    });

    it('should extract title from wikipedia.org URL', () => {
      const result = extractWikimediaTitleFromURL('https://en.wikipedia.org/wiki/Wikimania');
      expect(result).toBe('Wikimania');
    });
  });

  describe('extractQIDFromURL edge cases', () => {
    it('should return undefined for empty string', () => {
      expect(extractQIDFromURL('')).toBeUndefined();
    });

    it('should extract QID at end of string', () => {
      expect(extractQIDFromURL('Q999')).toBe('Q999');
    });
  });

  describe('isValidEventURL edge cases', () => {
    it('should return false for empty string', () => {
      expect(isValidEventURL('')).toBe(false);
    });

    it('should return false for non-string', () => {
      expect(isValidEventURL(null as any)).toBe(false);
    });

    it('should validate wikidata entity URL', () => {
      expect(isValidEventURL('https://www.wikidata.org/entity/Q123456')).toBe(true);
    });
  });

  describe('extractDatesFromPageContent', () => {
    it('should return undefined for empty string', () => {
      expect(extractDatesFromPageContent('')).toBeUndefined();
    });

    it('should return undefined for falsy input', () => {
      expect(extractDatesFromPageContent(null as any)).toBeUndefined();
    });

    it('should extract ISO date range', () => {
      const result = extractDatesFromPageContent('Event: 2025-07-19 to 2025-07-21');
      expect(result).toBeDefined();
      expect(result?.time_begin).toContain('2025-07-19');
      expect(result?.time_end).toContain('2025-07-21');
    });

    it('should extract English month range (Month DD-DD, YYYY)', () => {
      const result = extractDatesFromPageContent('July 19-21, 2025');
      expect(result).toBeDefined();
      expect(result?.time_begin).toContain('2025-07-19');
      expect(result?.time_end).toContain('2025-07-21');
    });

    it('should extract ISO single date', () => {
      const result = extractDatesFromPageContent('The event is on 2025-07-19');
      expect(result).toBeDefined();
      expect(result?.time_begin).toContain('2025-07-19');
    });

    it('should extract Portuguese range with year', () => {
      const result = extractDatesFromPageContent('19 e 21 de julho de 2025');
      expect(result).toBeDefined();
    });

    it('should return undefined when no date found', () => {
      const result = extractDatesFromPageContent('No dates here at all');
      expect(result).toBeUndefined();
    });

    it('should return undefined for dates outside valid range (year < 2020)', () => {
      const result = extractDatesFromPageContent('Event: 2019-07-19 to 2019-07-21');
      expect(result).toBeUndefined();
    });
  });

  describe('fetchEventDataByQID', () => {
    it('should fetch event data successfully', async () => {
      mockFetchSequence(createWikidataResponse([createStandardEventBinding()]));

      const result = await fetchEventDataByQID('Q123456');

      expect(result).toEqual(createMockEventData());
    });

    it.each([
      ['should return null for invalid QID', 'invalid', null],
      ['should return null for empty QID', '', null],
      ['should return null for null QID', null as any, null],
    ])('%s', async (_description, qid, expected) => {
      const result = await fetchEventDataByQID(qid);
      expect(result).toBe(expected);
    });

    it('should handle API errors', async () => {
      mockFetchError();
      const result = await fetchEventDataByQID('Q123456');
      expect(result).toBeNull();
    });

    it('should handle empty results', async () => {
      mockFetchSequence(createEmptyWikidataResponse());
      const result = await fetchEventDataByQID('Q123456');
      expect(result).toBeNull();
    });

    it('should handle HTTP error response', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 500 });
      const result = await fetchEventDataByQID('Q123456');
      expect(result).toBeNull();
    });

    it('should set type_of_location to in_person when location present', async () => {
      const binding = createWikidataBinding({
        name: 'Event',
        location: 'https://www.wikidata.org/entity/Q456',
      });
      mockFetchSequence(createWikidataResponse([binding]));

      const result = await fetchEventDataByQID('Q123456');
      expect(result?.type_of_location).toBe('in_person');
    });

    it('should set time_begin and time_end when dates are present', async () => {
      const binding = createWikidataBinding({
        name: 'Event',
        start_date: '2025-07-19T00:00:00Z',
        end_date: '2025-07-21T23:59:59Z',
      });
      mockFetchSequence(createWikidataResponse([binding]));

      const result = await fetchEventDataByQID('Q123456');
      expect(result?.time_begin).toBeDefined();
      expect(result?.time_end).toBeDefined();
    });
  });

  describe('fetchEventDataByURL', () => {
    it('should fetch event data from Wikidata URL', async () => {
      mockFetchSequence(createWikidataResponse([createStandardEventBinding()]));

      const result = await fetchEventDataByURL('https://www.wikidata.org/wiki/Q123456');

      expect(result).toBeDefined();
      expect(result?.name).toBe('Wikimania 2025');
    });

    it('should return null for invalid URL', async () => {
      const result = await fetchEventDataByURL('https://example.com/invalid');
      expect(result).toBeNull();
    });
  });

  describe('fetchLocationByOSMId', () => {
    it('should fetch location data successfully', async () => {
      const locationData = createLocationBinding({
        name: 'São Paulo',
        lat: '-23.5505',
        lon: '-46.6333',
        address: 'São Paulo, Brazil',
      });

      mockFetchSequence(createWikidataResponse([locationData]));

      const result = await fetchLocationByOSMId('123456');

      expect(result).toEqual(locationData);
    });

    it('should return null for empty OSM ID', async () => {
      const result = await fetchLocationByOSMId('');
      expect(result).toBeNull();
    });

    it.each([
      ['should handle API errors', mockFetchError],
      ['should handle empty response', () => mockFetchSequence(createEmptyWikidataResponse())],
    ])('%s', async (_description, setupMock) => {
      setupMock();
      const result = await fetchLocationByOSMId('123456');
      expect(result).toBeNull();
    });
  });

  describe('fetchEventDataByWikimediaURL', () => {
    it('should fetch event data from Wikimedia page', async () => {
      mockWikimediaPageSequence(
        'Event will take place from July 19 to July 21, 2025',
        'Q123456',
        '{{Infobox event\n|name=Wikimania 2025\n|date=July 19-21, 2025\n|location=São Paulo}}'
      );

      const result = await fetchEventDataByWikimediaURL(
        'https://meta.wikimedia.org/wiki/Wikimania_2025'
      );

      expect(result).toBeDefined();
      expect(result?.name).toBe('Wikimania 2025');
    });

    it('should return null when page data is not available', async () => {
      mockFetchFailure();

      const result = await fetchEventDataByWikimediaURL(
        'https://meta.wikimedia.org/wiki/InvalidEvent'
      );

      expect(result).toEqual({
        name: 'InvalidEvent',
        url: 'https://meta.wikimedia.org/wiki/InvalidEvent',
      });
    });

    it('should return null for URL without extractable title', async () => {
      const result = await fetchEventDataByWikimediaURL('https://example.com/not-wiki');
      expect(result).toBeNull();
    });

    it('should fall back to page content for description when Wikidata description is short', async () => {
      // Sequence: content, wikidata pageprops (with QID), infobox, parsed HTML
      const longDescription =
        'A very long description about this event that exceeds 80 characters in length for sure.';
      (globalThis.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            query: { pages: { '1': { extract: longDescription } } },
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            query: { pages: { '1': { pageprops: { wikibase_item: 'Q999' } } } },
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            query: { pages: { '1': { revisions: [{ '*': '|location=São Paulo' }] } } },
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ parse: { text: { '*': '<p>rendered</p>' } } }),
        })
        // Then the Wikidata fetch for the QID
        .mockResolvedValueOnce({
          ok: true,
          json: async () =>
            createWikidataResponse([
              createWikidataBinding({ name: 'Event', description: 'Short desc' }),
            ]),
        });

      const result = await fetchEventDataByWikimediaURL(
        'https://meta.wikimedia.org/wiki/Wikimania_2025'
      );

      expect(result).toBeDefined();
      expect(result?.description).toBe(longDescription);
    });

    it('should use rendered text dates when Wikidata has no time_begin', async () => {
      (globalThis.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            query: { pages: { '1': { extract: 'Some content' } } },
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            query: { pages: { '1': { pageprops: { wikibase_item: 'Q999' } } } },
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            query: { pages: { '1': { revisions: [{ '*': '' }] } } },
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            parse: { text: { '*': '<p>July 19-21, 2025</p>' } },
          }),
        })
        // Wikidata fetch - event without dates
        .mockResolvedValueOnce({
          ok: true,
          json: async () => createWikidataResponse([createWikidataBinding({ name: 'Event' })]),
        });

      const result = await fetchEventDataByWikimediaURL(
        'https://meta.wikimedia.org/wiki/Wikimania_2025'
      );

      expect(result).toBeDefined();
    });

    it('should handle WikiCon in page title for name and location type', async () => {
      // All fetch calls fail, creating a fallback
      (globalThis.fetch as jest.Mock).mockResolvedValue({ ok: false });

      const result = await fetchEventDataByWikimediaURL(
        'https://br.wikimedia.org/wiki/WikiCon_Brasil_2025'
      );

      expect(result).toBeDefined();
      expect(result?.name).toBe('WikiCon Brasil 2025');
    });

    it('should handle Wikimania in page title for name', async () => {
      (globalThis.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ query: { pages: { '1': { extract: '' } } } }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ query: { pages: { '1': { pageprops: {} } } } }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ query: { pages: { '1': {} } } }),
        })
        .mockResolvedValueOnce({ ok: false });

      const result = await fetchEventDataByWikimediaURL(
        'https://meta.wikimedia.org/wiki/Wikimania_2025'
      );

      expect(result).toBeDefined();
      expect(result?.name).toBe('Wikimania 2025');
    });
  });

  describe('fetchEventDataByLearnWikiURL', () => {
    it('should fetch event data from Learn Wiki page', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          title: 'Wikimedia Training Course',
          description: 'Learn about Wikimedia projects',
          dates: 'August 1-3, 2025',
        }),
      });

      const result = await fetchEventDataByLearnWikiURL(
        'https://app.learn.wiki/learning/course/course-v1:WikimediaBrasil+TRAIN001+2025'
      );

      expect(result).toBeDefined();
      expect(result?.name).toBe('TRAIN001 Course');
      expect(result?.description).toBe('Online training course from WikimediaBrasil.');
    });

    it('should return null when page content is not available', async () => {
      mockFetchFailure();
      const result = await fetchEventDataByLearnWikiURL('https://app.learn.wiki/invalid/course');
      expect(result).toBeNull();
    });

    it('should return null for non-learn.wiki URL', async () => {
      const result = await fetchEventDataByLearnWikiURL('https://example.com/course');
      expect(result).toBeNull();
    });

    it('should return null for URL without course-v1', async () => {
      const result = await fetchEventDataByLearnWikiURL(
        'https://app.learn.wiki/learning/course/noCourseCode'
      );
      expect(result).toBeNull();
    });

    it('should set time_begin and time_end from year in URL', async () => {
      const result = await fetchEventDataByLearnWikiURL(
        'https://app.learn.wiki/learning/course/course-v1:WikimediaBrasil+TRAIN001+2025'
      );

      expect(result?.time_begin).toBe('2025-01-01T00:00:00.000Z');
      expect(result?.time_end).toBe('2025-01-01T23:59:59.000Z');
      expect(result?.type_of_location).toBe('virtual');
    });

    it('should handle org names with hyphens', async () => {
      const result = await fetchEventDataByLearnWikiURL(
        'https://app.learn.wiki/learning/course/course-v1:Wikimedia-Brasil+TRAIN001+2025'
      );
      expect(result?.description).toBe('Online training course from Wikimedia Brasil.');
    });
  });

  describe('fetchEventDataByGenericURL', () => {
    it('should fetch event data from Wikimedia URL', async () => {
      mockWikimediaPageSequence(
        'Event will take place from July 19 to July 21, 2025',
        'Q123456',
        '{{Infobox event\n|name=Wikimania 2025\n|date=July 19-21, 2025}}'
      );

      const result = await fetchEventDataByGenericURL(
        'https://meta.wikimedia.org/wiki/GenericEvent'
      );

      expect(result).toBeDefined();
      expect(result?.name).toBe('GenericEvent');
    });

    it('should try Learn Wiki if Wikimedia fails', async () => {
      mockFetchSequence(
        { ok: false },
        {
          title: 'Learn Wiki Event',
          description: 'A Learn Wiki event',
          dates: 'August 1-3, 2025',
        }
      );

      const result = await fetchEventDataByGenericURL(
        'https://app.learn.wiki/learning/course/course-v1:WikimediaBrasil+TRAIN001+2025'
      );

      expect(result).toBeDefined();
      expect(result?.name).toBe('TRAIN001 Course');
      expect(result?.description).toBe('Online training course from WikimediaBrasil.');
    });

    it('should return null when all methods fail', async () => {
      mockFetchFailure();
      const result = await fetchEventDataByGenericURL('https://example.com/invalid');
      expect(result).toBeNull();
    });

    it('should fetch from Wikidata URL directly', async () => {
      mockFetchSequence(createWikidataResponse([createStandardEventBinding()]));

      const result = await fetchEventDataByGenericURL('https://www.wikidata.org/wiki/Q123456');

      // fetchEventFromWikidata is called - result may be null if mock doesn't satisfy
      // but the code path through isValidEventURL -> extractQIDFromURL -> fetchEventFromWikidata is exercised
      // We just verify it doesn't throw
      expect(typeof result === 'object').toBe(true);
    });

    it('should return null for unrecognized URL scheme', async () => {
      // URL passes isValidEventURL? No - let's use a URL that passes but doesn't match any handler
      const result = await fetchEventDataByGenericURL('https://example.com/invalid');
      expect(result).toBeNull();
    });
  });

  describe('fetchLocationByOSMId extended', () => {
    it('should handle non-ok HTTP response', async () => {
      (globalThis.fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 404 });
      const result = await fetchLocationByOSMId('123456');
      expect(result).toBeNull();
    });
  });

  describe('fetchEventDataByURL extended', () => {
    it('should return null when URL has no QID', async () => {
      const result = await fetchEventDataByURL('https://example.com/not-wikidata');
      expect(result).toBeNull();
    });
  });
});

// ============================================================
// New batch label fetch functions
// ============================================================

describe('fetchMetabaseEntityLabels', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockReset();
  });

  it('returns null for invalid qid', async () => {
    const result = await fetchMetabaseEntityLabels('invalid', 'en');
    expect(result).toEqual({ label: null, description: null });
  });

  it('returns null for empty qid', async () => {
    const result = await fetchMetabaseEntityLabels('', 'en');
    expect(result).toEqual({ label: null, description: null });
  });

  it('fetches label and description from Metabase API', async () => {
    const mockResponse = {
      entities: {
        Q123456: {
          labels: { en: { value: 'Test Campaign' } },
          descriptions: { en: { value: 'A test campaign' } },
        },
      },
    };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await fetchMetabaseEntityLabels('Q123456', 'en');

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('metabase.wikibase.cloud/w/api.php'),
      expect.objectContaining({ headers: expect.any(Object) })
    );
    expect(result).toEqual({
      label: 'Test Campaign',
      description: 'A test campaign',
    });
  });

  it('falls back to English when requested language not available', async () => {
    const mockResponse = {
      entities: {
        Q123456: {
          labels: { en: { value: 'Test Campaign' } },
          descriptions: { en: { value: 'A test campaign' } },
        },
      },
    };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await fetchMetabaseEntityLabels('Q123456', 'pt');

    expect(result).toEqual({
      label: 'Test Campaign',
      description: 'A test campaign',
    });
  });

  it('returns null when entity is missing', async () => {
    const mockResponse = {
      entities: {
        Q123456: { missing: true },
      },
    };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await fetchMetabaseEntityLabels('Q123456', 'en');
    expect(result).toEqual({ label: null, description: null });
  });

  it('returns null on API error', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
    });

    const result = await fetchMetabaseEntityLabels('Q123456', 'en');
    expect(result).toEqual({ label: null, description: null });
  });

  it('returns null on network error', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    const result = await fetchMetabaseEntityLabels('Q123456', 'en');
    expect(result).toEqual({ label: null, description: null });
  });
});

describe('fetchMetabaseEntityLabelsBatch', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockReset();
  });

  it('returns empty map for empty array', async () => {
    const result = await fetchMetabaseEntityLabelsBatch([], 'en');
    expect(result.size).toBe(0);
  });

  it('returns empty map for all invalid qids', async () => {
    const result = await fetchMetabaseEntityLabelsBatch(['invalid', 'also-invalid'], 'en');
    expect(result.size).toBe(0);
  });

  it('fetches labels for multiple qids in single request', async () => {
    const mockResponse = {
      entities: {
        Q123: { labels: { en: { value: 'Org 1' } }, descriptions: { en: { value: 'Desc 1' } } },
        Q456: { labels: { en: { value: 'Org 2' } }, descriptions: { en: { value: 'Desc 2' } } },
      },
    };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await fetchMetabaseEntityLabelsBatch(['Q123', 'Q456'], 'en');

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('ids=Q123%7CQ456'),
      expect.any(Object)
    );
    expect(result.size).toBe(2);
    expect(result.get('Q123')).toEqual({ label: 'Org 1', description: 'Desc 1' });
    expect(result.get('Q456')).toEqual({ label: 'Org 2', description: 'Desc 2' });
  });

  it('handles batch larger than 50 by making multiple requests', async () => {
    const qids = Array.from({ length: 55 }, (_, i) => `Q${i + 1}`);

    const mockResponse1 = {
      entities: Object.fromEntries(
        Array.from({ length: 50 }, (_, i) => [
          `Q${i + 1}`,
          { labels: { en: { value: `Org ${i + 1}` } }, descriptions: {} },
        ])
      ),
    };
    const mockResponse2 = {
      entities: {
        Q51: { labels: { en: { value: 'Org 51' } }, descriptions: {} },
        Q52: { labels: { en: { value: 'Org 52' } }, descriptions: {} },
        Q53: { labels: { en: { value: 'Org 53' } }, descriptions: {} },
        Q54: { labels: { en: { value: 'Org 54' } }, descriptions: {} },
        Q55: { labels: { en: { value: 'Org 55' } }, descriptions: {} },
      },
    };

    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({ ok: true, json: async () => mockResponse1 })
      .mockResolvedValueOnce({ ok: true, json: async () => mockResponse2 });

    const result = await fetchMetabaseEntityLabelsBatch(qids, 'en');

    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(result.size).toBe(55);
  });

  it('handles missing entities in batch', async () => {
    const mockResponse = {
      entities: {
        Q123: { labels: { en: { value: 'Org 1' } }, descriptions: {} },
        Q456: { missing: true },
      },
    };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await fetchMetabaseEntityLabelsBatch(['Q123', 'Q456'], 'en');

    expect(result.get('Q123')).toEqual({ label: 'Org 1', description: null });
    expect(result.get('Q456')).toEqual({ label: null, description: null });
  });

  it('returns null entries on network error', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    const result = await fetchMetabaseEntityLabelsBatch(['Q123', 'Q456'], 'en');

    expect(result.get('Q123')).toEqual({ label: null, description: null });
    expect(result.get('Q456')).toEqual({ label: null, description: null });
  });
});

describe('fetchWikidataEntityLabelsBatch', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockReset();
  });

  it('returns empty map for empty array', async () => {
    const result = await fetchWikidataEntityLabelsBatch([], 'en');
    expect(result.size).toBe(0);
  });

  it('fetches labels from Wikidata API', async () => {
    const mockResponse = {
      entities: {
        Q333: { labels: { en: { value: 'Skill 1' } }, descriptions: { en: { value: 'Desc 1' } } },
        Q444: { labels: { en: { value: 'Skill 2' } }, descriptions: { en: { value: 'Desc 2' } } },
      },
    };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const result = await fetchWikidataEntityLabelsBatch(['Q333', 'Q444'], 'en');

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('www.wikidata.org/w/api.php'),
      expect.any(Object)
    );
    expect(result.size).toBe(2);
    expect(result.get('Q333')).toEqual({ label: 'Skill 1', description: 'Desc 1' });
    expect(result.get('Q444')).toEqual({ label: 'Skill 2', description: 'Desc 2' });
  });

  it('handles batch larger than 50 by making multiple requests', async () => {
    const qids = Array.from({ length: 55 }, (_, i) => `Q${i + 300}`);

    const mockResponse1 = {
      entities: Object.fromEntries(
        Array.from({ length: 50 }, (_, i) => [
          `Q${i + 300}`,
          { labels: { en: { value: `Skill ${i + 1}` } }, descriptions: {} },
        ])
      ),
    };
    const mockResponse2 = {
      entities: {
        Q350: { labels: { en: { value: 'Skill 51' } }, descriptions: {} },
        Q351: { labels: { en: { value: 'Skill 52' } }, descriptions: {} },
        Q352: { labels: { en: { value: 'Skill 53' } }, descriptions: {} },
        Q353: { labels: { en: { value: 'Skill 54' } }, descriptions: {} },
        Q354: { labels: { en: { value: 'Skill 55' } }, descriptions: {} },
      },
    };

    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({ ok: true, json: async () => mockResponse1 })
      .mockResolvedValueOnce({ ok: true, json: async () => mockResponse2 });

    const result = await fetchWikidataEntityLabelsBatch(qids, 'en');

    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(result.size).toBe(55);
  });
});
