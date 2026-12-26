// Run with node --env-file=.env scripts/reset-admin.mjs after setting ADMIN_PASSWORD.
import { randomBytes, scryptSync } from "node:crypto";
import postgres from "postgres";

const { DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!DATABASE_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 16) {
  throw new Error("Set DATABASE_URL, ADMIN_EMAIL and a password of at least 16 characters.");
}
const salt = randomBytes(16);
const hash = salt.toString("hex") + ":" + scryptSync(ADMIN_PASSWORD, salt, 64).toString("hex");
const sql = postgres(DATABASE_URL);
try {
  await sql.begin(async (tx) => {
    const [admin] = await tx`update admin_users set password_hash = ${hash}
      where email = ${ADMIN_EMAIL.toLowerCase()} returning id`;
    if (!admin) throw new Error("Admin email was not found");
    await tx`delete from sessions where admin_user_id = ${admin.id}`;
  });
  console.log("Admin password updated and sessions revoked.");
} finally {
  await sql.end();
}
