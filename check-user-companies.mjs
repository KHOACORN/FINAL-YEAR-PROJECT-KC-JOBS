import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function checkUserCompanies() {
  try {
    const userCompanies = await prisma.userCompany.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        },
        company: {
          select: {
            id: true,
            name: true,
            logoUrl: true
          }
        }
      }
    });
    
    console.log('\n=== USER COMPANIES IN DATABASE ===\n');
    userCompanies.forEach((uc, index) => {
      console.log(`${index + 1}. User: ${uc.user.name} (${uc.user.email}) - Role: ${uc.user.role}`);
      console.log(`   Company: ${uc.company.name}${uc.company.logoUrl ? ' [HAS LOGO]' : ''}`);
      console.log(`   User ID: ${uc.userId}, Company ID: ${uc.companyId}\n`);
    });
    
    console.log(`Total: ${userCompanies.length} user-company relationships\n`);
    
    // Also check employers without companies
    const employers = await prisma.user.findMany({
      where: { role: 'EMPLOYER' },
      select: {
        id: true,
        name: true,
        email: true,
        userCompanies: {
          select: {
            companyId: true,
            company: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });
    
    console.log('\n=== EMPLOYERS AND THEIR COMPANIES ===\n');
    employers.forEach((emp, index) => {
      console.log(`${index + 1}. ${emp.name} (${emp.email})`);
      if (emp.userCompanies.length > 0) {
        emp.userCompanies.forEach(uc => {
          console.log(`   ✓ Company: ${uc.company.name}`);
        });
      } else {
        console.log(`   ✗ NO COMPANIES`);
      }
    });
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkUserCompanies();
