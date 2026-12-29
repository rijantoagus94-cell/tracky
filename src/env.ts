export interface TrackyEnv {
  BETTER_AUTH_SECRET?: string;
  BETTER_AUTH_URL?: string;
  DB: D1Database;
  MEDIA?: R2Bucket;
}
