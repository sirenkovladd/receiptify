import { serve } from "bun";
import index from "./index.html";
import { dbConfig } from "./src/back/config";
import { getModels } from "./src/back/db";
import { getInstance } from "./src/back/db/client";
import { getRouter } from "./src/back/router";

const onExit: (() => Promise<void>)[] = [];

async function main() {
	const sql = await getInstance(dbConfig, true);
	onExit.push(() => sql.close());
	const models = getModels(sql);
	const router = getRouter(models);
	const server = serve({
		routes: {
			...router,
			"/*": index,
		},
		error: (error) => {
			console.error("Error in server:", error);
			return new Response("Internal Server Error", { status: 500 });
		},
		fetch(_req) {
			return new Response("Not Found", { status: 404 });
		},
	});
	onExit.push(() => server.stop());

	console.log(`Listening on http://localhost:${server.port}`);
}

main().catch((error) => {
	console.error("Failed to start server:", error);
	onExit.forEach((fn) => fn());
	onExit.length = 0;
	process.exit(1);
});

process.on("SIGINT", async () => {
	console.log("SIGINT signal received.");
	if (onExit.length !== 0) {
		setTimeout(() => process.exit(0), 1000);
		const res = Promise.all(onExit.map((fn) => fn())).catch(() => {});
		onExit.length = 0;
		await res;
	}
	process.exit(0);
});
