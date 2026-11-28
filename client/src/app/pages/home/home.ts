import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { catchError, of } from 'rxjs';
import { CarOffersLatest } from '../../features';
import { CategoryService } from '../../core/services';
import { Category } from '../../models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, MatIconModule, CarOffersLatest, MatExpansionModule],
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
})
export class Home {
  private router = inject(Router);

  protected categories = toSignal(
    inject(CategoryService)
      .getAllCategories()
      .pipe(catchError(() => of([] as Category[]))),
  );

  // Placeholder tiles shown while categories load (undefined = still loading)
  protected readonly skeletonTiles = Array.from({ length: 8 });

  protected perks = [
    { icon: 'verified_user', title: 'Trusted sellers', text: 'Listings are monitored and kept clean and transparent.' },
    { icon: 'price_check', title: 'Fair prices', text: 'Compare offers side by side and sort by price instantly.' },
    { icon: 'tune', title: 'Fast search', text: 'Filter by brand, model and body type in a couple of taps.' },
    { icon: 'favorite', title: 'Save & track', text: 'Save the offers you like and come back to them any time.' },
  ];

  protected faq = [
    { q: 'How do I contact a seller?', a: 'Open the offer and use the email shown in the seller card.' },
    { q: 'Can I save car offers?', a: 'Yes. Click the heart on any offer to add it to your saved list.' },
    { q: 'Do you verify listings?', a: 'We monitor and remove suspicious posts to keep the marketplace clean.' },
    { q: 'Is it free to post an offer?', a: 'Yes. Create an account, add photos and details, and your offer goes live right away.' },
    { q: 'Can I edit or remove my offer later?', a: 'Any time. Open "My offers" to update the details, mark the car as sold or delete the listing.' },
  ];

  search(event: Event, term: string) {
    event.preventDefault();
    const search = term.trim();
    this.router.navigate(['/car-offers'], { queryParams: search ? { search } : {} });
  }
}
