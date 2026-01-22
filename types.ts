
export interface UploadedImage {
  data: string; // Base64 string
  mimeType: string;
  previewUrl: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export type AspectRatio = '1:1' | '9:16' | '16:9';
export type ImageSize = '1K' | '2K' | '4K';
