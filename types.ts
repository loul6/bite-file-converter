
export interface ConversionType {
  label: string;
  fromExtension: string;
  toExtension: string;
}

export type AppScreen = 'welcome' | 'selection' | 'upload' | 'loading' | 'success' | 'download';
