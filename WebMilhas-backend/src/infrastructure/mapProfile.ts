import type { Profile } from "@prisma/client";

export function mapProfileToApi(profile: Profile) {
  return {
    id: profile.userId,
    email: profile.email,
    full_name: profile.fullName,
    display_name: profile.displayName,
    avatar_url: profile.avatarUrl,
    phone: profile.phone,
    bio: profile.bio,
    user_type: profile.userType,
    reputation_score: profile.reputationScore,
    total_reviews: profile.totalReviews,
    total_sales: profile.totalSales,
    total_purchases: profile.totalPurchases,
    preferred_language: profile.preferredLanguage,
    preferred_theme: profile.preferredTheme,
    preferred_mode: profile.preferredMode,
    subscription_plan: profile.subscriptionPlan,
    credits: profile.credits,
    lances_balance: profile.lancesBalance,
    has_used_free_ad: profile.hasUsedFreeAd,
    notification_preferences: profile.notificationPreferences
      ? JSON.parse(profile.notificationPreferences)
      : null,
    created_at: profile.createdAt,
    updated_at: profile.updatedAt,
  };
}
