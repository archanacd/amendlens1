import type { Language, LegalCategory, SampleArticle, SourceDocument } from '../types';

export const UI_TEXT: Record<
  Language,
  {
    appName: string;
    tagline: string;
    demoBadge: string;
    nav: {
      home: string;
      explorer: string;
      search: string;
      ask: string;
      categories: string;
      language: string;
      sources: string;
      about: string;
      disclaimer: string;
    };
  }
> = {
  en: {
    appName: 'AmendLens',
    tagline: 'Indian Constitutional & Legal Awareness',
    demoBadge: 'Sample Demo UI',
    nav: {
      home: 'Home',
      explorer: 'Explorer',
      search: 'Search',
      ask: 'Ask AmendLens',
      categories: 'Categories',
      language: 'Language',
      sources: 'Sources',
      about: 'About',
      disclaimer: 'Legal Disclaimer',
    },
  },
  kn: {
    appName: 'AmendLens',
    tagline: 'ಭಾರತೀಯ ಸಂವಿಧಾನ ಮತ್ತು ಕಾನೂನು ಜಾಗೃತಿ',
    demoBadge: 'ಮಾದರಿ ಡೆಮೊ UI',
    nav: {
      home: 'ಮುಖಪುಟ',
      explorer: 'ಅನ್ವೇಷಕ',
      search: 'ಹುಡುಕಾಟ',
      ask: 'AmendLens ಕೇಳಿ',
      categories: 'ವರ್ಗಗಳು',
      language: 'ಭಾಷೆ',
      sources: 'ಮೂಲಗಳು',
      about: 'ಮಾಹಿತಿ',
      disclaimer: 'ಕಾನೂನು ಹಕ್ಕುತ್ಯಾಗ',
    },
  },
};

export const SAMPLE_ARTICLES: SampleArticle[] = [
  {
    id: 'art-14',
    number: 'Article 14',
    part: 'Part III — Fundamental Rights',
    title: 'Equality before law (Sample)',
    summary:
      'Sample placeholder summary: Illustrates how constitutional equality provisions will be presented once official text extraction is connected.',
    sampleText:
      'Sample demo text only. Official text will be loaded from data/raw/constitution_of_india.pdf after Phase 4 text extraction.',
    sourceRef: 'Constitution of India (Pending Extraction)',
    verified: false,
  },
  {
    id: 'art-19',
    number: 'Article 19',
    part: 'Part III — Fundamental Rights',
    title: 'Protection of certain rights regarding freedom of speech, etc. (Sample)',
    summary:
      'Sample placeholder summary: Demonstrates article card layout, part badge, and expandable reading view.',
    sampleText:
      'Sample demo text only. Official text will be loaded from data/raw/constitution_of_india.pdf after Phase 4 text extraction.',
    sourceRef: 'Constitution of India (Pending Extraction)',
    verified: false,
  },
  {
    id: 'art-21',
    number: 'Article 21',
    part: 'Part III — Fundamental Rights',
    title: 'Protection of life and personal liberty (Sample)',
    summary:
      'Sample placeholder summary: Shows how key constitutional protections are organized for quick reading.',
    sampleText:
      'Sample demo text only. Official text will be loaded from data/raw/constitution_of_india.pdf after Phase 4 text extraction.',
    sourceRef: 'Constitution of India (Pending Extraction)',
    verified: false,
  },
  {
    id: 'art-32',
    number: 'Article 32',
    part: 'Part III — Fundamental Rights',
    title: 'Remedies for enforcement of rights conferred by this Part (Sample)',
    summary:
      'Sample placeholder summary: Placeholder entry representing constitutional remedies.',
    sampleText:
      'Sample demo text only. Official text will be loaded from data/raw/constitution_of_india.pdf after Phase 4 text extraction.',
    sourceRef: 'Constitution of India (Pending Extraction)',
    verified: false,
  },
];

export const SAMPLE_CATEGORIES: LegalCategory[] = [
  {
    id: 'fundamental-rights',
    name: 'Fundamental Rights',
    kannadaName: 'ಮೂಲಭೂತ ಹಕ್ಕುಗಳು',
    description: 'Sample category for Part III constitutional rights and protections.',
    sampleCount: 4,
  },
  {
    id: 'directive-principles',
    name: 'Directive Principles',
    kannadaName: 'ರಾಜ್ಯ ನೀತಿ ನಿರ್ದೇಶಕ ತತ್ವಗಳು',
    description: 'Sample category for Part IV governance principles.',
    sampleCount: 3,
  },
  {
    id: 'fundamental-duties',
    name: 'Fundamental Duties',
    kannadaName: 'ಮೂಲಭೂತ ಕರ್ತವ್ಯಗಳು',
    description: 'Sample category for Part IVA citizen duties.',
    sampleCount: 2,
  },
  {
    id: 'union-judiciary',
    name: 'Union & Judiciary',
    kannadaName: 'ಒಕ್ಕೂಟ ಮತ್ತು ನ್ಯಾಯಾಂಗ',
    description: 'Sample category for constitutional structure and courts.',
    sampleCount: 3,
  },
];

export const SOURCE_DOCUMENTS: SourceDocument[] = [
  {
    id: 'constitution-pdf',
    title: 'Constitution of India (Initial Source PDF)',
    filePath: 'data/raw/constitution_of_india.pdf',
    fileSizeBytes: 2684622,
    status: 'official-pending-verification',
    publicationDate: 'Pending verification',
    edition: 'Pending verification',
    notes:
      'Preserved in data/raw/ without modification. Full text extraction and metadata verification will occur in Phase 4.',
  },
];
