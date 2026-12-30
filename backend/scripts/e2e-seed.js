// Backend E2E user seed — creates/upserts a verified test account.
// Password hash matches Argon2id params used by PasswordService.
const { PrismaClient } = require('@prisma/client');
const argon2 = require('argon2');

const E2E_EMAIL = 'e2e-user@organized-week.test';
const E2E_PASSWORD = 'E2eTestPass1!';

async function main() {
  const prisma = new PrismaClient();
  try {
    const passwordHash = await argon2.hash(E2E_PASSWORD, {
      type: argon2.argon2id,
      memoryCost: 64 * 1024,
      timeCost: 3,
      parallelism: 1,
      saltLength: 16,
      hashLength: 32,
    });
    await prisma.user.upsert({
      where: { email: E2E_EMAIL },
      update: {
        passwordHash,
        status: 'ACTIVE',
        emailVerifiedAt: new Date(),
      },
      create: {
        email: E2E_EMAIL,
        passwordHash,
        firstName: 'E2E',
        lastName: 'User',
        status: 'ACTIVE',
        emailVerifiedAt: new Date(),
        authProvider: 'EMAIL',
      },
    });
    console.log('E2E user ready:', E2E_EMAIL);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});