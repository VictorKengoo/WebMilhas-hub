/**
 * Cria dois logins de demonstração (comprador + vendedor).
 * Uso: cd WebMilhas-backend && set DATABASE_URL=file:./prisma/dev.db && node scripts/seed-demo-users.mjs
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();
const SALT = 10;
const PASSWORD = "Demo123456";

const users = [
  {
    email: "comprador@webmilhas.dev",
    fullName: "Maria Compradora",
    preferredMode: "buyer",
  },
  {
    email: "vendedor@webmilhas.dev",
    fullName: "João Vendedor",
    preferredMode: "seller",
  },
];

async function main() {
  const hash = await bcrypt.hash(PASSWORD, SALT);
  for (const u of users) {
    const email = u.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      await prisma.profile.update({
        where: { userId: existing.id },
        data: {
          preferredMode: u.preferredMode,
          fullName: u.fullName,
          displayName: u.fullName,
        },
      });
      await prisma.user.update({
        where: { id: existing.id },
        data: { passwordHash: hash },
      });
      console.log("Atualizado:", email, "| senha:", PASSWORD);
    } else {
      await prisma.user.create({
        data: {
          email,
          passwordHash: hash,
          profile: {
            create: {
              email,
              fullName: u.fullName,
              displayName: u.fullName,
              userType: "PF",
              preferredMode: u.preferredMode,
              lancesBalance: 20,
            },
          },
        },
      });
      console.log("Criado:", email, "| senha:", PASSWORD);
    }
  }
  console.log("\n--- Login app / API ---");
  console.log("Comprador:", users[0].email, "/", PASSWORD);
  console.log("Vendedor: ", users[1].email, "/", PASSWORD);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
