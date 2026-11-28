import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { FormArray, FormControl } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { UploadService } from '../../../core/services';

const MAX_GALLERY = 10;

/**
 * Main image + gallery picker for car offers. Files are uploaded as soon as they
 * are picked or dropped; the form controls only ever hold the resulting Blob URLs.
 */
@Component({
  selector: 'app-car-offer-images',
  imports: [MatIconModule, MatProgressSpinnerModule],
  templateUrl: './car-offer-images.html',
  styleUrl: './car-offer-images.scss',
})
export class CarOfferImages {
  private uploadService = inject(UploadService);
  private toast = inject(ToastrService);
  private destroyRef = inject(DestroyRef);

  mainImage = input.required<FormControl<string>>();
  images = input.required<FormArray<FormControl<string>>>();
  uploadingChange = output<boolean>();

  protected mainUploading = signal(false);
  protected galleryPending = signal(0);
  protected dragOver = signal<'main' | 'gallery' | null>(null);
  protected readonly maxGallery = MAX_GALLERY;

  // ---- File selection (input or drag & drop) --------------------------------
  protected onMainSelected(event: Event) {
    this.setMain(this.takeFiles(event)[0]);
  }

  protected onGallerySelected(event: Event) {
    this.addToGallery(this.takeFiles(event));
  }

  protected onDragOver(event: DragEvent, zone: 'main' | 'gallery') {
    event.preventDefault();
    this.dragOver.set(zone);
  }

  protected onDrop(event: DragEvent, zone: 'main' | 'gallery') {
    event.preventDefault();
    this.dragOver.set(null);
    const files = this.imageFiles(event.dataTransfer?.files);
    if (zone === 'main') {
      this.setMain(files[0]);
      this.addToGallery(files.slice(1)); // extra dropped files go to the gallery
    } else {
      this.addToGallery(files);
    }
  }

  // ---- Actions ---------------------------------------------------------------
  protected removeMain() {
    this.mainImage().setValue('');
    this.mainImage().markAsTouched();
  }

  protected removeImage(i: number) {
    this.images().removeAt(i);
    this.images().markAsDirty();
  }

  /** Swap a gallery photo with the main photo. */
  protected makeMain(i: number) {
    const current = this.mainImage().value;
    const picked = this.images().at(i).value;
    this.mainImage().setValue(picked);
    if (current) this.images().at(i).setValue(current);
    else this.images().removeAt(i);
    this.images().markAsDirty();
  }

  // ---- Internals -------------------------------------------------------------
  private setMain(file: File | undefined) {
    if (!file) return;
    this.mainUploading.set(true);
    this.emitUploading();
    this.upload(file, () => this.mainUploading.set(false), (url) => {
      this.mainImage().setValue(url);
      this.mainImage().markAsDirty();
    });
  }

  private addToGallery(files: File[]) {
    if (!files.length) return;
    const free = MAX_GALLERY - this.images().length - this.galleryPending();
    if (files.length > free) this.toast.warning(`You can add up to ${MAX_GALLERY} gallery photos`);
    for (const file of files.slice(0, Math.max(free, 0))) {
      this.galleryPending.update((n) => n + 1);
      this.emitUploading();
      this.upload(file, () => this.galleryPending.update((n) => n - 1), (url) => {
        this.images().push(new FormControl(url, { nonNullable: true }));
        this.images().markAsDirty();
      });
    }
  }

  private upload(file: File, done: () => void, onUrl: (url: string) => void) {
    this.uploadService
      .upload(file, 'car-offers')
      .pipe(
        finalize(() => {
          done();
          this.emitUploading();
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: onUrl,
        error: (err) => this.toast.error(err?.error?.errors?.[0] ?? `Failed to upload ${file.name}`),
      });
  }

  private emitUploading() {
    this.uploadingChange.emit(this.mainUploading() || this.galleryPending() > 0);
  }

  private takeFiles(event: Event): File[] {
    const el = event.target as HTMLInputElement;
    const files = this.imageFiles(el.files);
    el.value = ''; // allow re-selecting the same file
    return files;
  }

  private imageFiles(list: FileList | null | undefined): File[] {
    return Array.from(list ?? []).filter((f) => f.type.startsWith('image/'));
  }
}
