import { dbConfig } from "../src/back/config";
import { getModels } from "../src/back/db";
import { getInstance } from "../src/back/db/client";

const [username, email, password] = process.argv.slice(2);

if (!username || !email || !password) {
	console.error("Usage: createAdmin <username> <email> <password>");
	process.exit(1);
}

const db = await getInstance(dbConfig);
const models = await getModels(db);
await models.userModel.createUser(
	username,
	email,
	await Bun.password.hash(password),
);
