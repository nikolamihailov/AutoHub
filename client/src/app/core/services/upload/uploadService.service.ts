import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, map, switchMap } from 'rxjs';
import imageCompression from 'browser-image-compression';
import { environment } from '../../../../environments/environments';

export type ImageFolder = 'car-offers' | 'categories' | 'avatars';

// Longest side per folder: car photos fill the gallery, the rest are thumbnails.
const MAX_SIDE: Record<ImageFolder, number> = {
  'car-offers': 1280,
  categories: 512,
  avatars: 400,
};

/**
 * Resizes and converts an image to WebP in the browser, then uploads it to the
 * API, which stores it in Vercel Blob and returns its URL.
 *
 * The server has no image library (Vercel Services ships only a JS bundle, so
 * native modules like sharp can't run), and the file is sent as base64 JSON
 * because Vercel Services rejects raw binary bodies over ~1MB.
 */
@Injectable({ providedIn: 'root' })
export class UploadService {
  private http = inject(HttpClient);
  private BASE_URL = environment.BASE_URL;

  upload(file: File, folder: ImageFolder): Observable<string> {
    return from(this.toWebpBase64(file, folder)).pipe(
      switchMap((data) =>
        this.http.post<{ url: string }>(`${this.BASE_URL}/uploads`, { data }, { params: { folder } }),
      ),
      map((res) => res.url),
    );
  }

  private async toWebpBase64(file: File, folder: ImageFolder): Promise<string> {
    const webp = await imageCompression(file, {
      fileType: 'image/webp',
      maxWidthOrHeight: MAX_SIDE[folder],
      initialQuality: 0.75,
      maxSizeMB: 1,
      useWebWorker: true,
    });
    const dataUrl = await imageCompression.getDataUrlFromFile(webp);
    return dataUrl.slice(dataUrl.indexOf(',') + 1);
  }
}
