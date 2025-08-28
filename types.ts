export interface ImageData {
  base64: string;
  mimeType: string;
}

export interface Person {
  id: string;
  name: string;
  avatarUrls: string[];
  description: string;
}
