import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateExistingUsers() {
  try {
    console.log('🔄 Đang cập nhật tất cả người dùng hiện có thành đã xác minh...');

    // Cập nhật tất cả người dùng hiện có thành đã xác minh
    const updatedUsers = await prisma.user.updateMany({
      where: {
        isVerified: false, // Những người dùng chưa xác minh
      },
      data: {
        isVerified: true, // Cập nhật thành đã xác minh
        verificationCode: null,
        verificationCodeExpires: null,
      },
    });

    console.log(`✅ Đã cập nhật ${updatedUsers.count} người dùng thành đã xác minh`);

    // Kiểm tra số lượng người dùng đã xác minh
    const verifiedUsers = await prisma.user.count({
      where: {
        isVerified: true,
      },
    });

    const unverifiedUsers = await prisma.user.count({
      where: {
        isVerified: false,
      },
    });

    console.log(`📊 Tổng số người dùng đã xác minh: ${verifiedUsers}`);
    console.log(`📊 Tổng số người dùng chưa xác minh: ${unverifiedUsers}`);

    console.log('🎉 Hoàn tất cập nhật người dùng!');
  } catch (error) {
    console.error('❌ Lỗi khi cập nhật người dùng:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Chạy script
updateExistingUsers()
  .catch((error) => {
    console.error('Script lỗi:', error);
    process.exit(1);
  });