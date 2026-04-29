export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Signup: undefined;
  MainTabs: undefined;
  TripDetail: { id: string };
  PlaceBid: { tripRequestId: string; origin?: string; dest?: string };
  OrderDetail: { id: string };
  ListingDetail: { id: string };
  Chat: { id: string; title?: string };
  Notifications: undefined;
  Favorites: undefined;
  Sellers: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  ExploreTab: undefined;
  OrdersTab: undefined;
  MessagesTab: undefined;
  ProfileTab: undefined;
};
