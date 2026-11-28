import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AdminPageHeader, Statistics } from '../../shared/components';

@Component({
  selector: 'app-admin-dashboard',
  imports: [AdminPageHeader, Statistics, RouterLink, MatIconModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.scss',
})
export class AdminDashboard {
  protected links = [
    {
      route: '/admin-dashboard/users',
      icon: 'group',
      title: 'Users',
      text: 'Search users and remove accounts without offers.',
    },
    {
      route: '/admin-dashboard/categories',
      icon: 'category',
      title: 'Categories',
      text: 'Add, rename or remove body-type categories.',
    },
    {
      route: '/admin-dashboard/car-offers',
      icon: 'directions_car',
      title: 'Car offers',
      text: 'Moderate every listing on the platform.',
    },
  ];
}
