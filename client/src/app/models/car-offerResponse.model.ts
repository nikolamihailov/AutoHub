import { CarOffer } from './car-offer.model';

export interface PaginatedCarOffersResponse {
  carOffers: CarOffer[];
  pageCount: number;
  usersCount: number;
  /** Total number of offers matching the filters (named by the API). */
  categoryCount?: number;
}
