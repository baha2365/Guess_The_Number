// auth.js
const { prisma } = require('./prismaClient');
const bcrypt = require('bcrypt');

async function register(name, password) {
  const existing = await prisma.user.findUnique({ where: { name } });
  if (existing) return null;

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, passwordHash },
  });
  return user;
}

async function login(name, password) {
  const user = await prisma.user.findUnique({ where: { name } });
  if (!user) return null;

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return null;

  return user;
}

module.exports = { register, login };