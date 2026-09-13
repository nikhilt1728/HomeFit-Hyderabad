import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
} from 'drizzle-orm/sqlite-core';

export const listings = sqliteTable(
  'listings',
  {
    id: text('id').primaryKey(),
    ownerId: text('owner_id').notNull(),
    ownerEmail: text('owner_email').notNull(),
    title: text('title').notNull(),
    locality: text('locality').notNull(),
    address: text('address').notNull(),
    propertyType: text('property_type').notNull(),
    priceLakh: integer('price_lakh').notNull(),
    bedrooms: integer('bedrooms').notNull(),
    bathrooms: integer('bathrooms').notNull(),
    areaSqft: integer('area_sqft').notNull(),
    description: text('description').notNull(),
    imageUrl: text('image_url'),
    latitude: real('latitude'),
    longitude: real('longitude'),
    resolvedAddress: text('resolved_address'),
    nearbyJson: text('nearby_json').notNull().default('[]'),
    status: text('status').notNull().default('active'),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [
    index('idx_listings_owner_created').on(table.ownerId, table.createdAt),
    index('idx_listings_status_locality').on(table.status, table.locality),
  ],
);

export const favorites = sqliteTable(
  'favorites',
  {
    userId: text('user_id').notNull(),
    listingId: text('listing_id').notNull(),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.listingId] }),
    index('idx_favorites_user_created').on(table.userId, table.createdAt),
  ],
);

export const visitRequests = sqliteTable(
  'visit_requests',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull(),
    listingId: text('listing_id').notNull(),
    visitDate: text('visit_date').notNull(),
    visitTime: text('visit_time').notNull(),
    note: text('note').notNull().default(''),
    status: text('status').notNull().default('requested'),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [
    index('idx_visits_user_created').on(table.userId, table.createdAt),
    index('idx_visits_listing_status').on(table.listingId, table.status),
  ],
);
