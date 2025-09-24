const getEnvVariable = (name: string, defaultValue?: string): string => {
	const value = process.env[name];
	if (value) {
		return value;
	}
	if (defaultValue === undefined) {
		throw new Error(`Missing required environment variable: ${name}`);
	}
	return defaultValue;
};

export const GEMINI_API_KEY = getEnvVariable("GEMINI_API_KEY");
export const PREDICTION_MODEL = getEnvVariable(
	"PREDICTION_MODEL",
	"gemini-1.5-flash",
);

export const DB_TYPE = getEnvVariable("DB_TYPE", "postgres") as
	| "postgres"
	| "duckdb";
export const dbPath = getEnvVariable("DB_PATH", ":memory:");

export const dbConfig = {
	type: DB_TYPE,
	dbPath,
};

const preSecretKeyHex = getEnvVariable("ENCRYPTION_KEY");
export const secretKeyHex = Buffer.from(preSecretKeyHex, "base64url");

export const mockAnalyzer =
	getEnvVariable("USE_MOCK_ANALYZER", "false") === "true";

if (secretKeyHex.length !== 32) {
	throw new Error(
		`ENCRYPTION_KEY environment variable must be a 32-byte key, but it is ${secretKeyHex.length} bytes long.`,
	);
}
