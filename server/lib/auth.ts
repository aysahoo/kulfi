import { expo } from "@better-auth/expo";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { z } from "zod";
import { createDb } from "@/db";
import * as schema from "@/db/schema";

const config = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  BETTER_AUTH_SECRET: z.string().trim().min(32),
  BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
});

function createAuth() {
  const env = config.parse(process.env);
  return betterAuth({
    appName: "Miliyo",
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(createDb(env.DATABASE_URL), { provider: "pg", schema }),
    emailAndPassword: { enabled: true },
    plugins: [expo()],
    trustedOrigins: ["kulfi://"],
  });
}

// Keep credentials and database initialization out of the Next.js build.
let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  return (auth ??= createAuth());
}
