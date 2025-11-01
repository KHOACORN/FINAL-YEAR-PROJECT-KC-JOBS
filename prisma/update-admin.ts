import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function updateAdmin() {
  console.log('🔧 Đang cập nhật thông tin admin...');

  // ✏️ THAY ĐỔI THÔNG TIN ADMIN TẠI ĐÂY
  const NEW_ADMIN_EMAIL = 'khoacorn938@gmail.com';
  const NEW_ADMIN_PASSWORD = 'KhoaNgo9999';
  const NEW_ADMIN_NAME = 'Khoa Corn';
  const NEW_ADMIN_PHONE = '0389902649';

  try {
    // Hash mật khẩu mới
    const hashedPassword = await bcrypt.hash(NEW_ADMIN_PASSWORD, 10);

    // Tìm user theo email
    const existingUser = await prisma.user.findUnique({
      where: { email: NEW_ADMIN_EMAIL },
    });

    if (!existingUser) {
      // Tạo admin mới nếu chưa có user với email này
      const newAdmin = await prisma.user.create({
        data: {
          email: NEW_ADMIN_EMAIL,
          name: NEW_ADMIN_NAME,
          passwordHash: hashedPassword,
          role: Role.ADMIN,
          phone: NEW_ADMIN_PHONE,
          bio: 'Quản trị viên hệ thống',
        },
      });
      console.log('✅ Tạo admin mới thành công!');
      console.log(`📧 Email: ${NEW_ADMIN_EMAIL}`);
      console.log(`🔑 Mật khẩu: ${NEW_ADMIN_PASSWORD}`);
    } else {
      // Cập nhật user hiện có thành ADMIN
      const updatedAdmin = await prisma.user.update({
        where: { email: NEW_ADMIN_EMAIL },
        data: {
          name: NEW_ADMIN_NAME,
          passwordHash: hashedPassword,
          role: Role.ADMIN, // Cập nhật role thành ADMIN
          phone: NEW_ADMIN_PHONE,
        },
      });
      console.log('✅ Khôi phục quyền admin thành công!');
      console.log(`📧 Email: ${NEW_ADMIN_EMAIL}`);
      console.log(`🔑 Mật khẩu: ${NEW_ADMIN_PASSWORD}`);
      console.log(`👤 Role: ${updatedAdmin.role}`);
    }
  } catch (error) {
    console.error('❌ Lỗi khi cập nhật admin:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

updateAdmin();
