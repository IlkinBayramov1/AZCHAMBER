import bcrypt from "bcryptjs";
import { prisma } from "../config/db.js";

const email = process.env.SEED_ADMIN_EMAIL || "admin@azchamber.az";
const password = process.env.SEED_ADMIN_PASSWORD || "Admin12345!";

async function main() {
  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, role: "ADMIN", status: "ACTIVE" },
    create: { email, passwordHash, role: "ADMIN", status: "ACTIVE" },
    select: { id: true, email: true, role: true },
  });
  console.log("Seeded admin user:", admin);
}

main()
  .catch(err => {
    console.error("Failed to seed admin:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
