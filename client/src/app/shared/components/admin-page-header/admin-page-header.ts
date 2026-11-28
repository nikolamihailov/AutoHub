import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

/** Title + section tabs shown at the top of every admin page. Project actions as content. */
@Component({
  selector: 'app-admin-page-header',
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  templateUrl: './admin-page-header.html',
  styleUrl: './admin-page-header.scss',
})
export class AdminPageHeader {
  @Input() name!: string;
  @Input() descriptionTitle = '';
  /** Kept for backwards compatibility; no longer rendered. */
  @Input() descriptionText = '';

  protected tabs = [
    { link: '/admin-dashboard', label: 'Overview', icon: 'dashboard' },
    { link: '/admin-dashboard/users', label: 'Users', icon: 'group' },
    { link: '/admin-dashboard/categories', label: 'Categories', icon: 'category' },
    { link: '/admin-dashboard/car-offers', label: 'Car offers', icon: 'directions_car' },
  ];
}
