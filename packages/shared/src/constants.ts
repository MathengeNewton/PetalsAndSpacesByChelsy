// Shared constants across the platform

export const ROLES = {
  ADMIN: 'admin',
  STAFF: 'staff',
} as const;

export const PRODUCT_STATUSES = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
} as const;

export const POST_STATUSES = {
  DRAFT: 'draft',
  SCHEDULED: 'scheduled',
  PUBLISHING: 'publishing',
  PUBLISHED: 'published',
  FAILED: 'failed',
} as const;

export const ORDER_STATUSES = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  COMPLETE: 'complete',
  CANCELLED: 'cancelled',
} as const;

export const INTEGRATION_PROVIDERS = {
  INSTAGRAM: 'instagram',
  TIKTOK: 'tiktok',
} as const;

export const DESTINATION_TYPES = {
  INSTAGRAM_BUSINESS: 'instagram_business',
  TIKTOK_ACCOUNT: 'tiktok_account',
} as const;

// Media validation
export const ALLOWED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'video/mp4',
] as const;

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

// Caption limits per platform (from platform docs)
export const CAPTION_LIMITS = {
  instagram: 2200,
  tiktok: 2200,
} as const;

// Rate limits per platform (requests per minute)
export const RATE_LIMITS = {
  instagram: 200,
  tiktok: 6,
} as const;
