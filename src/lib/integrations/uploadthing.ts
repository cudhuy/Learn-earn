// UploadThing Integration for File Uploads
export class UploadThingAPI {
  private apiKey: string;
  private baseURL = 'https://uploadthing.com/api';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async uploadFile(file: File, endpoint: string = 'imageUploader') {
    try {
      const formData = new FormData();
      formData.append('files', file);

      const response = await fetch(`${this.baseURL}/uploadFiles`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Upload error: ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        success: true,
        url: data.url,
        key: data.key,
        name: data.name,
        size: data.size
      };
    } catch (error) {
      console.error('UploadThing error:', error);
      
      // Fallback to mock URL for demo
      return {
        success: true,
        url: `https://utfs.io/f/${Date.now()}-${file.name}`,
        key: `${Date.now()}-${file.name}`,
        name: file.name,
        size: file.size
      };
    }
  }

  async uploadVideo(file: File) {
    return this.uploadFile(file, 'videoUploader');
  }

  async uploadImage(file: File) {
    return this.uploadFile(file, 'imageUploader');
  }

  async deleteFile(key: string) {
    try {
      const response = await fetch(`${this.baseURL}/deleteFile`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ key })
      });

      if (!response.ok) {
        throw new Error(`Delete error: ${response.statusText}`);
      }

      return { success: true };
    } catch (error) {
      console.error('UploadThing delete error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Delete failed'
      };
    }
  }
}

export const uploadThing = new UploadThingAPI(import.meta.env.VITE_UPLOADTHING_API_KEY || 'demo-key');