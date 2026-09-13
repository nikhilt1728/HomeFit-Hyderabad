ALTER TABLE `listings` ADD `latitude` real;--> statement-breakpoint
ALTER TABLE `listings` ADD `longitude` real;--> statement-breakpoint
ALTER TABLE `listings` ADD `resolved_address` text;--> statement-breakpoint
ALTER TABLE `listings` ADD `nearby_json` text DEFAULT '[]' NOT NULL;