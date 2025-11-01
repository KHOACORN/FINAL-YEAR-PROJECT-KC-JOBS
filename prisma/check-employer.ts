/**
 * Script để kiểm tra và tạo tài khoản employer test
 * 
 * Chạy: pnpm tsx prisma/check-employer.ts
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('\n🔍 Kiểm tra employers hiện tại...\n');
  
  // 1. Kiểm tra employers hiện có
  const employers = await prisma.user.findMany({
    where: { role: 'EMPLOYER' },
    include: { company: true },
  });

  console.log(`📊 Tìm thấy ${employers.length} employer(s):\n`);
  
  employers.forEach((emp, idx) => {
    console.log(`${idx + 1}. ${emp.email}`);
    console.log(`   - Name: ${emp.name}`);
    console.log(`   - Company: ${emp.company?.name || '❌ CHƯA CÓ COMPANY'}`);
    console.log(`   - Active: ${emp.isActive ? '✅' : '❌'}`);
    console.log('');
  });

  // 2. Kiểm tra companies
  const companies = await prisma.company.findMany();
  console.log(`🏢 Tìm thấy ${companies.length} company(ies):\n`);
  
  companies.forEach((company, idx) => {
    console.log(`${idx + 1}. ${company.name}`);
    console.log(`   - ID: ${company.id}`);
    console.log(`   - Location: ${company.location || 'N/A'}`);
    console.log('');
  });

  // 3. Tạo test employer nếu chưa có
  const testEmployerEmail = 'employer@test.com';
  const existingEmployer = await prisma.user.findUnique({
    where: { email: testEmployerEmail },
  });

  if (!existingEmployer) {
    console.log('\n🔨 Tạo test employer account...\n');
    
    // Tạo test company nếu chưa có
    let testCompany = await prisma.company.findFirst({
      where: { name: 'Test Company' },
    });

    if (!testCompany) {
      testCompany = await prisma.company.create({
        data: {
          name: 'Test Company',
          location: 'Hà Nội',
          description: 'Công ty test cho việc đăng tin tuyển dụng',
          website: 'https://test-company.com',
        },
      });
      console.log('✅ Đã tạo Test Company');
    }

    // Tạo employer
    const passwordHash = await bcrypt.hash('password123', 10);
    const newEmployer = await prisma.user.create({
      data: {
        email: testEmployerEmail,
        name: 'Test Employer',
        passwordHash,
        role: 'EMPLOYER',
        isActive: true,
        companyId: testCompany.id,
      },
    });

    console.log('✅ Đã tạo test employer:');
    console.log(`   Email: ${newEmployer.email}`);
    console.log(`   Password: password123`);
    console.log(`   Company: ${testCompany.name}`);
    console.log('');
  } else {
    console.log(`\n✅ Employer ${testEmployerEmail} đã tồn tại`);
    
    if (!existingEmployer.companyId) {
      console.log('⚠️  CẢNH BÁO: Employer này chưa có company!');
      console.log('   Đang gán company...');
      
      let testCompany = await prisma.company.findFirst({
        where: { name: 'Test Company' },
      });

      if (!testCompany) {
        testCompany = await prisma.company.create({
          data: {
            name: 'Test Company',
            location: 'Hà Nội',
            description: 'Công ty test cho việc đăng tin tuyển dụng',
          },
        });
      }

      await prisma.user.update({
        where: { id: existingEmployer.id },
        data: { companyId: testCompany.id },
      });

      console.log('✅ Đã gán company cho employer');
    }
  }

  console.log('\n==============================================');
  console.log('📝 HƯỚNG DẪN SỬ DỤNG:');
  console.log('==============================================');
  console.log('1. Login với: employer@test.com / password123');
  console.log('2. Vào trang: /post-job');
  console.log('3. Điền form và submit');
  console.log('4. Kiểm tra job mới tại: /jobs');
  console.log('==============================================\n');
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
