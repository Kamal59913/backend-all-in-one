export interface FileUploadOptions {
    fieldName: string;
    maxCount: number;
    allowedExtensions: string[];
    maxSize: {
      value: number;
      unit: 'KB' | 'MB';
    };
    destination?: string;
  }