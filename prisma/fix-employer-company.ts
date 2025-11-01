/**
 * Script để gán company cho employer chưa có company
 * 
 * Chạy: pnpm tsx prisma/fix-employer-company.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('\n🔧 Fix employers không có company...\n');
  
  // Tìm employers không có company
  const employersWithoutCompany = await prisma.user.findMany({
    where: { 
      role: 'EMPLOYER',
      companyId: null,
    },
  });

  if (employersWithoutCompany.length === 0) {
    console.log('✅ Tất cả employers đều đã có company!');
    return;
  }

  console.log(`⚠️  Tìm thấy ${employersWithoutCompany.length} employer(s) chưa có company:\n`);
  
  for (const emp of employersWithoutCompany) {
    console.log(`- ${emp.email} (${emp.name})`);
    
    // Tạo company mới cho employer này
    const companyName = `${emp.name}'s Company`;
    
    const newCompany = await prisma.company.create({
      data: {
        name: companyName,
        location: 'Hà Nội',
        description: `Công ty của ${emp.name}`,
        website: `https://${emp.email.split('@')[0]}.com`,
      },
    });

    console.log(`  ✅ Đã tạo company: ${companyName}`);

    // Gán company cho employer
    await prisma.user.update({
      where: { id: emp.id },
      data: { companyId: newCompany.id },
    });

    console.log(`  ✅ Đã gán company cho ${emp.email}\n`);
  }

  console.log('\n🎉 Hoàn tất! Tất cả employers đã có company.');
  
  // Hiển thị lại danh sách employers
  console.log('\n📊 Danh sách employers sau khi fix:\n');
  const allEmployers = await prisma.user.findMany({
    where: { role: 'EMPLOYER' },
    include: { company: true },
  });

  allEmployers.forEach((emp, idx) => {
    console.log(`${idx + 1}. ${emp.email}`);
    console.log(`   - Company: ${emp.company?.name}`);
    console.log(`   - Location: ${emp.company?.location}`);
    console.log('');
  });
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
