export type ScreenId =
  | 'home'
  | 'explorer'
  | 'search'
  | 'ask'
  | 'categories'
  | 'language'
  | 'sources'
  | 'about'
  | 'disclaimer';

export type Language = 'en' | 'kn';

export interface SampleArticle {
  id: string;
  number: string;
  part: string;
  schedule?: string;
  title: string;
  summary: string;
  sampleText: string;
  sourceRef: string;
  verified: boolean;
}

export interface LegalCategory {
  id: string;
  name: string;
  kannadaName: string;
  description: string;
  sampleCount: number;
}

export interface SourceDocument {
  id: string;
  title: string;
  filePath: string;
  fileSizeBytes: number;
  status: 'official-pending-verification' | 'sample-placeholder';
  publicationDate: string;
  edition: string;
  notes: string;
}
