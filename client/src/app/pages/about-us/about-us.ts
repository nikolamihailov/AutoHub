import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Statistics } from '../../shared/components';

@Component({
  selector: 'app-about-us',
  imports: [MatIconModule, Statistics, RouterLink],
  templateUrl: './about-us.html',
  styleUrl: './about-us.scss',
})
export class AboutUs {
  protected features = [
    { icon: 'tune', title: 'Advanced search & filters', text: 'Find the right car by brand, model and body type.' },
    { icon: 'devices', title: 'Works on every device', text: 'A clean, fast experience on phone, tablet and desktop.' },
    { icon: 'verified_user', title: 'Moderated listings', text: 'Our admins keep the marketplace accurate and safe.' },
    { icon: 'support_agent', title: 'Helpful support', text: 'Real people ready to help with any question.' },
  ];
}
