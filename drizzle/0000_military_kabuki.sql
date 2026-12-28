CREATE TABLE `menu` (
	`id` text PRIMARY KEY NOT NULL,
	`person` text NOT NULL,
	`dish` text NOT NULL,
	`qty` text NOT NULL,
	`cat` integer NOT NULL,
	`rev` integer DEFAULT 1 NOT NULL
);
