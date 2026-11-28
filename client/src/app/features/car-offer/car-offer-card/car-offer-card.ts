import { Component, Input } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CarOffer } from '../../../models';

@Component({
  selector: 'app-car-offer-card',
  imports: [DatePipe, CurrencyPipe, DecimalPipe, TitleCasePipe, RouterLink, MatIconModule],
  templateUrl: './car-offer-card.html',
  styleUrl: './car-offer-card.scss',
})
export class CarOfferCard {
  @Input() offer!: CarOffer;
}
