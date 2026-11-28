import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, map, switchMap } from 'rxjs';
import imageCompression from 'browser-image-compression';
import { environment } from '../../../../environments/environments';

export type ImageFolder = 'car-offers' | 'categories' | 'avatars';

/**
 * Uploads an image to the API, which converts it to WebP and stores it in Vercel Blob.
 * The file is downscaled in the browser first so uploads stay well under the 4.5MB
 * Vercel request limit and are fast on mobile connections.
 */
@Injectable({ providedIn: 'root' })
export class UploadService {
  private http = inject(HttpClient);
  private BASE_URL = environment.BASE_URL;

  upload(file: File, folder: ImageFolder): Observable<string> {
    return from(
      imageCompression(file, { maxSizeMB: 1.5, maxWidthOrHeight: 1920, useWebWorker: true }),
    ).pipe(
      switchMap((compressed) => {
        const body = new FormData();
        body.append('image', compressed, file.name);
        return this.http.post<{ url: string }>(`${this.BASE_URL}/uploads`, body, {
          params: { folder },
        });
      }),
      map((res) => res.url),
    );
  }
}
