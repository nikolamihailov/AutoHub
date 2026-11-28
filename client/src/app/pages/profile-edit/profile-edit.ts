import { Component } from '@angular/core';
import { ProfileEditForm } from '../../features';
import { BackBtn } from '../../shared/components';

@Component({
  selector: 'app-profile-edit',
  imports: [ProfileEditForm, BackBtn],
  templateUrl: './profile-edit.html',
  styleUrl: './profile-edit.scss',
})
export class ProfileEdit {}
