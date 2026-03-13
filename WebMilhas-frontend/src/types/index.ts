// WebMilhas Data Models

export type UserType = 'PF' | 'PJ';

export type ListingStatus = 'Active' | 'Sold' | 'Pending';

export type ListingType = 'trecho' | 'milhas';

export type Airline = 
  | 'LATAM' 
  | 'GOL' 
  | 'Azul' 
  | 'Smiles' 
  | 'TudoAzul' 
  | 'Multiplus'
  | 'American Airlines'
  | 'TAP'
  | 'United';

export type CabinClass = 'economy' | 'premium_economy' | 'business' | 'first';

export interface User {
  id: string;
  email: string;
  name: string;
  type: UserType;
  phone?: string;
  reputationScore: number;
  reviewsReceived: Review[];
  avatar?: string;
  createdAt: Date;
}

export interface Listing {
  id: string;
  sellerId: string;
  seller: User;
  status: ListingStatus;
  listingType: ListingType;
  title: string;
  description?: string;
  priceTotal: number;
  airline: Airline;
  // For trecho (route) listings
  origin?: string;
  originCode?: string;
  destination?: string;
  destinationCode?: string;
  departureDate?: Date;
  returnDate?: Date;
  isRoundTrip?: boolean;
  cabinClass?: CabinClass;
  passengers?: number;
  // For milhas listings
  mileageQuantity?: number;
  isMileageHidden: boolean;
  pricePerMile?: number;
  // Metrics
  viewsCount?: number;
  contactsCount?: number;
  createdAt: Date;
  expiresAt?: Date;
}

export interface Review {
  id: string;
  listingId: string;
  reviewerId: string;
  reviewer: User;
  reviewedUserId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  createdAt: Date;
}

export interface Conversation {
  id: string;
  listingId: string;
  listing: Listing;
  buyerId: string;
  buyer: User;
  sellerId: string;
  seller: User;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  sender: User;
  content: string;
  createdAt: Date;
  isRead: boolean;
}

// Filter types
export interface ListingFilters {
  search?: string;
  listingType?: ListingType;
  airline?: Airline;
  sellerType?: UserType;
  minPrice?: number;
  maxPrice?: number;
  minMiles?: number;
  maxMiles?: number;
  status?: ListingStatus;
  origin?: string;
  destination?: string;
  cabinClass?: CabinClass;
  sortBy?: 'recent' | 'price_asc' | 'price_desc' | 'views' | 'contacts';
}

// Helper for cabin class labels
export const cabinClassLabels: Record<CabinClass, string> = {
  economy: 'Econômica',
  premium_economy: 'Premium Economy',
  business: 'Executiva',
  first: 'Primeira Classe',
};
