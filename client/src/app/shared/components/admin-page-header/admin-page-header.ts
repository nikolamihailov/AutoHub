import { Component, Input } from '@angular/core';

/** Title shown at the top of every admin page. Project actions as content. */
@Component({
  selector: 'app-admin-page-header',
  imports: [],
  templateUrl: './admin-page-header.html',
  styleUrl: './admin-page-header.scss',
})
export class AdminPageHeader {
  @Input() name!: string;
  @Input() descriptionTitle = '';
  /** Kept for backwards compatibility; no longer rendered. */
  @Input() descriptionText = '';
}
