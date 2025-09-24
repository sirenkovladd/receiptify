import { type DuckDBConnection, DuckDBInstance } from "@duckdb/node-api";
import { SQL } from "bun";
import { AsyncLocalStorage } from "node:async_hooks";
import { runMigrations as runMigrationsDuckDB } from "./duckdb-migration";
import { runMigrations as runMigrationsPostgres } from "./migration";

// biome-ignore lint/suspicious/noExplicitAny: template
type Any = any;

export type Queryable<R extends Any = Any, T extends unknown[] = Any[]> = ((
	template: TemplateStringsArray,
	...values: T
) => Promise<R>) & {
	unsafe: (string: string, values?: T) => Promise<R[]>;
};

export interface IDatabase {
	sql: Queryable;
	transaction<T>(
		callback: (tx: Pick<IDatabase, "sql">) => Promise<T>,
	): Promise<T>;
	close(): Promise<void>;
}

class PostgresDatabase implements IDatabase {
	private db: SQL;
	private storage: AsyncLocalStorage<SQL>;

	constructor() {
		this.db = new SQL();
		this.storage = new AsyncLocalStorage<SQL>();
	}

	private getClient(): SQL {
		return this.storage.getStore() || this.db;
	}

	get sql(): Queryable {
		return this.getClient();
	}

	transaction<T>(callback: (tx: IDatabase) => Promise<T>): Promise<T> {
		return this.db.begin(async (tx) => {
			return this.storage.run(tx, () => callback(this));
		});
	}

	close() {
		return this.db.close();
	}
}

export class DuckDBDatabase implements IDatabase {
	private storage: AsyncLocalStorage<DuckDBConnection>;

	constructor(private db: DuckDBInstance) {
		this.storage = new AsyncLocalStorage<DuckDBConnection>();
	}

	static async create(dbPath: string) {
		const instance = await DuckDBInstance.create(dbPath);
		return new DuckDBDatabase(instance);
	}

	private getQueryable(): Queryable {
		const unsafe = async (
			string: string,
			values: any[] = [],
		): Promise<any[]> => {
			const conn = this.storage.getStore() || (await this.db.connect());
			// console.log(string, values);
			const result = await conn.runAndReadAll(string, values);
			return result.getRowObjectsJson();
		};
		const query = async (
			template: TemplateStringsArray,
			...values: any[]
		): Promise<any[]> => {
			const query = String.raw(template, ...values.map((_, i) => `$${i + 1}`));

			return unsafe(query, values);
		};
		query.unsafe = unsafe;

		return query;
	}

	get sql(): Queryable {
		return this.getQueryable();
	}

	async transaction<T>(callback: (tx: IDatabase) => Promise<T>): Promise<T> {
		if (this.storage.getStore()) {
			throw new Error("Nested transactions are not supported.");
		}

		const connection = await this.db.connect();
		await connection.run("BEGIN");
		try {
			// const result = await callback(txDb);
			const result = await this.storage.run(connection, () => callback(this));
			await connection.run("COMMIT");
			return result;
		} catch (e) {
			await connection.run("ROLLBACK");
			throw e;
		} finally {
			connection.closeSync();
		}
	}

	async close() {
		this.db.closeSync();
	}
}

let instance: IDatabase | undefined;
export async function getInstance(
	{
		type,
		dbPath,
	}: {
		type: string;
		dbPath?: string;
	},
	runMigrations = true,
): Promise<IDatabase> {
	if (!instance) {
		if (type === "duckdb") {
			instance = await DuckDBDatabase.create(dbPath || ":memory:");
			if (runMigrations) {
				try {
					await runMigrationsDuckDB(instance.sql);
				} catch (err) {
					instance.close();
					throw err;
				}
			}
		} else if (type === "postgres") {
			instance = new PostgresDatabase();
			if (runMigrations) {
				await runMigrationsPostgres(instance.sql);
			}
		} else {
			throw new Error(`Unknown database type: ${type}`);
		}
	}
	return instance;
}
