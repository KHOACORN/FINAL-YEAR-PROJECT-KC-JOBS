const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkJobs() {
  try {
    const jobs = await prisma.job.findMany();
    console.log('Jobs count:', jobs.length);
    if (jobs.length > 0) {
      console.log('First job ID:', jobs[0].id);
      console.log('First job title:', jobs[0].title);
    }
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

checkJobs();