import type { Queryable } from "./client";

const migrations = [
	"CREATE SEQUENCE seq_id START 1;",
	/* Your migration strings remain the same */
	`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY DEFAULT nextval('seq_id'),
    username VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    photo VARCHAR(255),
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
	`CREATE TABLE IF NOT EXISTS cards (
    id INTEGER PRIMARY KEY DEFAULT nextval('seq_id'),
    "userId" INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    name VARCHAR(255) NOT NULL,
    last4 VARCHAR(4) NOT NULL,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
	`CREATE TABLE IF NOT EXISTS receipts (
    id INTEGER PRIMARY KEY DEFAULT nextval('seq_id'),
    "userId" INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    type VARCHAR(50) NOT NULL,
    "storeName" VARCHAR(255),
    datetime TIMESTAMP NOT NULL,
    "imageUrl" VARCHAR(255),
    "totalAmount" DECIMAL(10, 2) NOT NULL,
    description TEXT,
    "cardId" INTEGER REFERENCES cards(id),
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
	`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY DEFAULT nextval('seq_id'),
    "userId" INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50),
    "lastPrice" DECIMAL(10, 2),
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE("userId", name)
  )`,
	`CREATE TABLE IF NOT EXISTS receipt_items (
    id INTEGER PRIMARY KEY DEFAULT nextval('seq_id'),
    "receiptId" INTEGER NOT NULL REFERENCES receipts(id) ON DELETE RESTRICT,
    "productId" INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL,
    "unitPrice" DECIMAL(10, 2) NOT NULL,
    "lineTotal" DECIMAL(10, 2) NOT NULL,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE ("receiptId", "productId")
  )`,
	`CREATE TABLE IF NOT EXISTS tags (
    id INTEGER PRIMARY KEY DEFAULT nextval('seq_id'),
    name VARCHAR(50) NOT NULL,
    "userId" INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    "parentId" INTEGER REFERENCES tags(id),
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE("userId", name)
  )`,
	`CREATE TABLE IF NOT EXISTS receipt_tags (
    "receiptId" INTEGER NOT NULL REFERENCES receipts(id) ON DELETE RESTRICT,
    "tagId" INTEGER NOT NULL REFERENCES tags(id) ON DELETE RESTRICT,
    PRIMARY KEY ("receiptId", "tagId")
  )`,
	`CREATE TABLE IF NOT EXISTS user_tokens (
	  id INTEGER PRIMARY KEY DEFAULT nextval('seq_id'),
	  "userId" INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
	  "hashedToken" VARCHAR(255) NOT NULL,
	  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	  )`,
];

export let runMigrations = async (sql: Queryable) => {
	runMigrations = async () => {};

	let i = -1;
	try {
		await sql`CREATE TABLE IF NOT EXISTS migrations (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      "appliedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`;

		const lastAppliedMigrationResult =
			await sql`SELECT id FROM migrations ORDER BY id DESC LIMIT 1`;
		const lastAppliedId =
			lastAppliedMigrationResult.length > 0
				? (lastAppliedMigrationResult[0] as { id: number }).id
				: -1;

		for (i = lastAppliedId + 1; i < migrations.length; i++) {
			console.log(`Applying migration ${i}...`);
			await sql.unsafe(migrations[i] || "select 1");
			console.log(`Successfully applied migration ${i}`);
			await sql`INSERT INTO migrations (id, name) VALUES (${i}, ${`migration_${i}`})`;
		}
	} catch (error) {
		console.error("A migration failed to apply:", error);
		console.log(migrations[i]);
		throw error;
	}
};
