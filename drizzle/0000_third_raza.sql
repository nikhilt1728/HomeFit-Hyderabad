CREATE TABLE `favorites` (
	`user_id` text NOT NULL,
	`listing_id` text NOT NULL,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `listing_id`)
);
--> statement-breakpoint
CREATE INDEX `idx_favorites_user_created` ON `favorites` (`user_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `listings` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`owner_email` text NOT NULL,
	`title` text NOT NULL,
	`locality` text NOT NULL,
	`address` text NOT NULL,
	`property_type` text NOT NULL,
	`price_lakh` integer NOT NULL,
	`bedrooms` integer NOT NULL,
	`bathrooms` integer NOT NULL,
	`area_sqft` integer NOT NULL,
	`description` text NOT NULL,
	`image_url` text,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_listings_owner_created` ON `listings` (`owner_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_listings_status_locality` ON `listings` (`status`,`locality`);--> statement-breakpoint
CREATE TABLE `visit_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`listing_id` text NOT NULL,
	`visit_date` text NOT NULL,
	`visit_time` text NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'requested' NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_visits_user_created` ON `visit_requests` (`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_visits_listing_status` ON `visit_requests` (`listing_id`,`status`);--> statement-breakpoint
PRAGMA optimize;
