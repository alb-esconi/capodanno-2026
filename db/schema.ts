import {sqliteTable,text,integer} from "drizzle-orm/sqlite-core";
export const menu=sqliteTable("menu",{
 id:text().primaryKey(),person:text().notNull(),dish:text().notNull(),qty:text().notNull(),cat:integer().notNull(),rev:integer().notNull().default(1)
});
