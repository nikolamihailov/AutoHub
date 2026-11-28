import { Component, inject, input } from '@angular/core';
import { Location } from '@angular/common';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-back-btn',
  imports: [MatIcon],
  templateUrl: './back-btn.html',
  styleUrl: './back-btn.scss',
})
export class BackBtn {
  private location = inject(Location);

  /** Render in normal flow (inside a page header) instead of pinned top-left. */
  inline = input(false);

  goBack() {
    this.location.back();
  }
}
