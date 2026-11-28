import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { FormArray, FormControl } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { UploadService } from '../../../core/services';

const MAX_GALLERY = 10;

/**
 * Main image + gallery picker for car offers. Files are uploaded as soon as they
 * are picked; the form controls only ever hold the resulting Blob URLs.
 */
@Component({
  selector: 'app-car-offer-images',
  imports: [MatIconModule, MatButtonModule, MatProgressSpinnerModule],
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

  protected pending = signal(0);
  protected readonly maxGallery = MAX_GALLERY;

  protected onMainSelected(event: Event) {
    const file = this.takeFiles(event)[0];
    if (!file) return;
    this.uploadFile(file, (url) => {
      this.mainImage().setValue(url);
      this.mainImage().markAsDirty();
    });
  }

  protected onGallerySelected(event: Event) {
    const free = MAX_GALLERY - this.images().length - this.pending();
    const files = this.takeFiles(event);
    if (files.length > free) this.toast.warning(`You can add up to ${MAX_GALLERY} gallery images`);
    files.slice(0, Math.max(free, 0)).forEach((file) =>
      this.uploadFile(file, (url) => {
        this.images().push(new FormControl(url, { nonNullable: true }));
        this.images().markAsDirty();
      }),
    );
  }

  protected removeMain() {
    this.mainImage().setValue('');
    this.mainImage().markAsTouched();
  }

  protected removeImage(i: number) {
    this.images().removeAt(i);
    this.images().markAsDirty();
  }

  private takeFiles(event: Event): File[] {
    const el = event.target as HTMLInputElement;
    const files = Array.from(el.files ?? []).filter((f) => f.type.startsWith('image/'));
    el.value = ''; // allow re-selecting the same file
    return files;
  }

  private uploadFile(file: File, onDone: (url: string) => void) {
    this.setPending(+1);
    this.uploadService
      .upload(file, 'car-offers')
      .pipe(
        finalize(() => this.setPending(-1)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: onDone,
        error: (err) => this.toast.error(err?.error?.errors?.[0] ?? `Failed to upload ${file.name}`),
      });
  }

  private setPending(delta: number) {
    this.pending.update((n) => n + delta);
    this.uploadingChange.emit(this.pending() > 0);
  }
}
