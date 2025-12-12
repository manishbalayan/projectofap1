const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function createUserWithPost({ name, email, title, content }) {
  if (!name || !email || !title || !content) {
    return { success: false };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
        },
      });

      const post = await tx.post.create({
        data: {
          title,
          content,
          authorId: user.id,
        },
      });

      return { user, post };
    });

    return { success: true };
  } catch (error) {
    // console.error(error); // Optional checking
    return { success: false };
  }
}

module.exports = { createUserWithPost, prisma };
