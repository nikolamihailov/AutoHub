import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, of, switchMap } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import imageCompression from 'browser-image-compression';
import { AuthService, UserService, UploadService } from '../../../core/services';
import { FormErrMessagesComponent } from '../../../shared/components';
import { FormHelper } from '../../../shared/utils';
import { FORM_ERROR_MESSAGES } from '../../../shared/constants';
import { AccountType, User } from '../../../models';

@Component({
  selector: 'app-profile-edit-form',
  imports: [
    ReactiveFormsModule,
    FormErrMessagesComponent,
    MatIconModule,
    MatProgressSpinnerModule,
    CommonModule,
    RouterLink,
  ],
  templateUrl: './profile-edit-form.html',
  styleUrl: './profile-edit-form.scss',
})
export class ProfileEditForm implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastrService);
  private uploadService = inject(UploadService);
  private destroyRef = inject(DestroyRef);

  protected formHelper = FormHelper;
  protected editForm!: FormGroup;
  protected isLoading = true;
  protected errorMsg: string | null = null;
  protected avatarPreview: string | null = null;
  protected avatarFile: File | null = null;

  protected accountTypes = [
    { value: AccountType.PRIVATE_ACCOUNT, label: 'Private Account' },
    { value: AccountType.DEALERSHIP, label: 'Dealership' },
  ];

  errorMessages = FORM_ERROR_MESSAGES['registerForm'];
  isValid = (field: string) => FormHelper.isValid(this.editForm, field);
  isInvalid = (field: string) => FormHelper.isInvalid(this.editForm, field);
  getErrorKeys = (field: string) => FormHelper.getErrorKeys(this.editForm, field);

  ngOnInit(): void {
    this.userService.getUserInfo().subscribe({
      next: (user: User) => {
        this.editForm = this.fb.group({
          firstName: this.fb.nonNullable.control(user.firstName, [
            Validators.required,
            Validators.minLength(3),
            Validators.maxLength(15),
          ]),
          lastName: this.fb.nonNullable.control(user.lastName, [
            Validators.required,
            Validators.minLength(3),
            Validators.maxLength(15),
          ]),
          accountType: this.fb.nonNullable.control(user.accountType, [Validators.required]),
        });
        this.avatarPreview = user.avatar || null;
        this.isLoading = false;
      },
      error: (err) => {
        if (err.status === 401) {
          this.handleExpiredSession();
          return;
        }
        this.errorMsg = 'Failed to load profile info.';
        this.isLoading = false;
      },
    });
  }

  async onAvatarChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input?.files?.length) {
      const file = input.files[0];

      const compressedFile = await imageCompression(file, { maxSizeMB: 0.5 });

      const reader = new FileReader();
      reader.onload = (e) => {
        this.avatarPreview = e.target?.result as string;
      };
      reader.readAsDataURL(compressedFile);

      this.avatarFile = compressedFile;
    }
  }

  removeAvatar() {
    this.avatarPreview = null;
    this.avatarFile = null;
  }

  onSubmit() {
    if (this.editForm.invalid) return;

    this.isLoading = true;
    const { firstName, lastName, accountType } = this.editForm.value;

    // A newly picked file is uploaded first; otherwise keep the current avatar URL
    // (or '' when the avatar was removed).
    const avatar$ = this.avatarFile
      ? this.uploadService.upload(this.avatarFile, 'avatars')
      : of(this.avatarPreview ?? '');

    avatar$
      .pipe(
        switchMap((avatar) =>
          this.userService.updateProfile({ firstName, lastName, accountType, avatar }),
        ),
        finalize(() => (this.isLoading = false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.toast.success('Profile updated!');
          this.router.navigate(['/profile']);
        },
        error: (err) => {
          if (err.status === 401) {
            this.handleExpiredSession();
            return;
          }
          console.log(err);
          this.toast.error('Failed to update profile');
        },
      });
  }

  handleExpiredSession() {
    this.authService.logout();
    this.router.navigate(['/login']);
    this.toast.error('Your session has expired! Please login');
  }
}
