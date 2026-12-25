import { spawnSync } from "node:child_process";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

async function main() {
  const connectionString =
    process.env.DATABASE_DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();
  if (!connectionString) throw new Error("Set DATABASE_URL or DATABASE_DIRECT_URL before starting the app.");

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  let empty: boolean;
  try {
    const [admin, page, site] = await Promise.all([
      prisma.adminUser.findFirst({ select: { id: true } }),
      prisma.page.findFirst({ select: { id: true } }),
      prisma.siteSetting.findFirst({ select: { id: true } }),
    ]);
    empty = !admin && !page && !site;
  } finally {
    await prisma.$disconnect();
  }

  if (!empty) {
    console.log("Existing CMS data detected; automatic seed skipped.");
    return;
  }
  const required = ["ADMIN_INITIAL_USERNAME", "ADMIN_INITIAL_EMAIL", "ADMIN_INITIAL_PASSWORD"] as const;
  if (required.some(key => !process.env[key]?.trim())) {
    throw new Error("Fresh database: set ADMIN_INITIAL_USERNAME, ADMIN_INITIAL_EMAIL and ADMIN_INITIAL_PASSWORD, then restart to finish setup.");
  }

  console.log("Initializing the fresh CMS database...");
  const result = spawnSync(process.execPath, ["node_modules/tsx/dist/cli.mjs", "prisma/seed.ts"], {
    stdio: "inherit",
    env: process.env,
  });
  if (result.error || result.status !== 0) throw new Error("Initial database seed failed. Check the seed logs before restarting.");
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : "Database initialization failed.");
  process.exitCode = 1;
});
