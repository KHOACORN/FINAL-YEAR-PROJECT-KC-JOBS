import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedBlogData() {
  try {
    // First, find an admin user to be the author
    const adminUser = await prisma.user.findFirst({
      where: {
        role: 'ADMIN'
      }
    });

    if (!adminUser) {
      console.log('No admin user found. Please create an admin user first.');
      return;
    }

    console.log('Using admin user as author:', adminUser.name);

    // Create sample blog posts with event-related content
    const blogPosts = [
      {
        title: "Hội thảo Công nghệ 2025: Xu hướng và Cơ hội Nghề nghiệp",
        slug: "hoi-thao-cong-nghe-2025-xu-huong-va-co-hoi-nghe-nghiep",
        excerpt: "Khám phá những xu hướng công nghệ mới nhất và cơ hội nghề nghiệp đang chờ đợi bạn trong năm 2025.",
        content: `
          <h2>Giới thiệu</h2>
          <p>Năm 2025 đánh dấu một bước ngoặt quan trọng trong ngành công nghệ thông tin với sự bùng nổ của trí tuệ nhân tạo, điện toán đám mây và công nghệ blockchain. Hội thảo Công nghệ 2025 sẽ mang đến cho bạn cái nhìn toàn diện về những xu hướng đang định hình lại ngành công nghiệp và tạo ra cơ hội nghề nghiệp mới.</p>
          
          <h2>Những Xu hướng Công nghệ Nổi bật</h2>
          <h3>1. Trí tuệ Nhân tạo (AI) và Học Máy</h3>
          <p>AI đang thay đổi cách chúng ta làm việc và sống. Từ chatbots thông minh đến các hệ thống phân tích dữ liệu tự động, AI đang tạo ra những cơ hội nghề nghiệp mới trong nhiều lĩnh vực.</p>
          
          <h3>2. Điện toán Đám mây và Edge Computing</h3>
          <p>Với sự phát triển của IoT, edge computing đang trở thành xu hướng tất yếu. Các doanh nghiệp đang chuyển đổi sang các giải pháp điện toán đám mây linh hoạt và hiệu quả hơn.</p>
          
          <h3>3. Blockchain và Công nghệ Tài chính</h3>
          <p>Blockchain không chỉ giới hạn trong tiền điện tử. Công nghệ này đang được áp dụng rộng rãi trong chuỗi cung ứng, bảo mật dữ liệu và các ứng dụng phi tập trung.</p>
          
          <h2>Cơ hội Nghề nghiệp</h2>
          <ul>
            <li>Kỹ sư AI/ML - Lương khởi điểm từ 30-50 triệu VNĐ/tháng</li>
            <li>Chuyên gia Cloud Solutions - Lương khởi điểm từ 25-40 triệu VNĐ/tháng</li>
            <li>Blockchain Developer - Lương khởi điểm từ 35-60 triệu VNĐ/tháng</li>
            <li>Data Scientist - Lương khởi điểm từ 28-45 triệu VNĐ/tháng</li>
          </ul>
          
          <h2>Thông tin Sự kiện</h2>
          <p><strong>Thời gian:</strong> 15/12/2025, 9:00 AM - 5:00 PM</p>
          <p><strong>Địa điểm:</strong> Trung tâm Hội nghị Quốc gia, Hà Nội</p>
          <p><strong>Đăng ký:</strong> <a href="#">Đăng ký ngay</a></p>
          
          <img src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80" alt="Hội thảo Công nghệ 2025" style="width:100%;height:auto;border-radius:8px;margin:20px 0;" />
        `,
        category: "Sự kiện",
        status: "published",
        imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80"
      },
      {
        title: "Workshop: Lập trình Web với React và Next.js",
        slug: "workshop-lap-trinh-web-react-nextjs",
        excerpt: "Khóa học thực hành chuyên sâu về React và Next.js giúp bạn xây dựng ứng dụng web hiện đại.",
        content: `
          <h2>Giới thiệu Khóa học</h2>
          <p>Khóa workshop 2 ngày này được thiết kế dành cho các lập trình viên muốn nâng cao kỹ năng phát triển web với React và Next.js. Bạn sẽ học cách xây dựng các ứng dụng web hiệu suất cao, SEO-friendly và dễ bảo trì.</p>
          
          <h2>Nội dung Chương trình</h2>
          <h3>Ngày 1: Nền tảng React</h3>
          <ul>
            <li>Giới thiệu React và JSX</li>
            <li>State và Props</li>
            <li>Hooks (useState, useEffect, useContext)</li>
            <li>React Router</li>
            <li>Quản lý state với Context API</li>
          </ul>
          
          <h3>Ngày 2: Next.js và Triển khai</h3>
          <ul>
            <li>Giới thiệu Next.js</li>
            <li>Server-side Rendering (SSR) và Static Site Generation (SSG)</li>
            <li>API Routes</li>
            <li>Image Optimization</li>
            <li>Triển khai với Vercel</li>
          </ul>
          
          <h2>Yêu cầu Tiên quyết</h2>
          <ul>
            <li>Hiểu biết cơ bản về HTML, CSS và JavaScript</li>
            <li>Cài đặt Node.js và npm</li>
            <li>Máy tính cá nhân với IDE (VS Code khuyến nghị)</li>
          </ul>
          
          <h2>Thông tin Workshop</h2>
          <p><strong>Thời gian:</strong> 20-21/12/2025, 9:00 AM - 4:00 PM</p>
          <p><strong>Địa điểm:</strong> Phòng học số 3, Tòa nhà ABC, TP.HCM</p>
          <p><strong>Học phí:</strong> 1.500.000 VNĐ</p>
          <p><strong>Đăng ký:</strong> <a href="#">Đăng ký ngay</a></p>
          
          <img src="https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80" alt="Workshop React và Next.js" style="width:100%;height:auto;border-radius:8px;margin:20px 0;" />
        `,
        category: "Workshop",
        status: "published",
        imageUrl: "https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80"
      },
      {
        title: "Hackathon Mùa Xuân 2025: Giải pháp cho Thành phố Thông minh",
        slug: "hackathon-mua-xuan-2025-thanh-pho-thong-minh",
        excerpt: "Tham gia hackathon 48 giờ để tạo ra các giải pháp công nghệ cho các vấn đề đô thị hiện đại.",
        content: `
          <h2>Giới thiệu Sự kiện</h2>
          <p>Hackathon Mùa Xuân 2025 là cơ hội tuyệt vời để các lập trình viên, nhà thiết kế và doanh nhân gặp gỡ, hợp tác và xây dựng các giải pháp công nghệ cho các thách thức đô thị hiện đại. Trong vòng 48 giờ, các đội thi sẽ làm việc không ngừng để tạo ra các sản phẩm có thể thay đổi cách chúng ta sống trong các thành phố thông minh.</p>
          
          <h2>Chủ đề Hackathon</h2>
          <ul>
            <li><strong>Giao thông Thông minh:</strong> Giải pháp tối ưu hóa giao thông, giảm tắc nghẽn</li>
            <li><strong>Quản lý Năng lượng:</strong> Hệ thống tiết kiệm năng lượng cho tòa nhà và khu phố</li>
            <li><strong>An ninh Công cộng:</strong> Công nghệ cải thiện an toàn cho người dân</li>
            <li><strong>Quản lý Rác thải:</strong> Giải pháp thông minh cho thu gom và tái chế rác</li>
            <li><strong>Y tế Cộng đồng:</strong> Ứng dụng chăm sóc sức khỏe cho cư dân</li>
          </ul>
          
          <h2>Giải thưởng</h2>
          <ul>
            <li><strong>Giải Nhất:</strong> 50 triệu VNĐ + Cơ hội làm việc tại các công ty đối tác</li>
            <li><strong>Giải Nhì:</strong> 30 triệu VNĐ + Mentorship 6 tháng</li>
            <li><strong>Giải Ba:</strong> 15 triệu VNĐ + Voucher học tập</li>
            <li><strong>Giải Đặc biệt:</strong> 100 triệu VNĐ cho giải pháp xuất sắc nhất</li>
          </ul>
          
          <h2>Lịch trình Sự kiện</h2>
          <ul>
            <li><strong>Đăng ký:</strong> Đến hết ngày 10/01/2025</li>
            <li><strong>Khai mạc:</strong> 15/01/2025, 9:00 AM</li>
            <li><strong>Bắt đầu Hackathon:</strong> 15/01/2025, 10:00 AM</li>
            <li><strong>Kết thúc & Demo:</strong> 17/01/2025, 6:00 PM</li>
            <li><strong>Công bố Kết quả:</strong> 17/01/2025, 8:00 PM</li>
          </ul>
          
          <h2>Thông tin Đăng ký</h2>
          <p><strong>Thời gian:</strong> 15-17/01/2025</p>
          <p><strong>Địa điểm:</strong> Khu công nghệ sáng tạo Innovation Hub, Đà Nẵng</p>
          <p><strong>Phí tham gia:</strong> Miễn phí</p>
          <p><strong>Đăng ký:</strong> <a href="#">Đăng ký ngay</a></p>
          
          <img src="https://images.unsplash.com/photo-1581091226033-d5c48150dbaa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80" alt="Hackathon Mùa Xuân 2025" style="width:100%;height:auto;border-radius:8px;margin:20px 0;" />
        `,
        category: "Hackathon",
        status: "published",
        imageUrl: "https://images.unsplash.com/photo-1581091226033-d5c48150dbaa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80"
      },
      {
        title: "Hội chợ Việc làm Công nghệ 2025",
        slug: "hoi-cho-viec-lam-cong-nghe-2025",
        excerpt: "Cơ hội việc làm từ hơn 100 công ty công nghệ hàng đầu trong ngành.",
        content: `
          <h2>Giới thiệu Hội chợ Việc làm</h2>
          <p>Hội chợ Việc làm Công nghệ 2025 là sự kiện quy tụ hơn 100 công ty công nghệ hàng đầu trong ngành, từ các startup năng động đến các tập đoàn đa quốc gia. Đây là cơ hội tuyệt vời để bạn kết nối trực tiếp với nhà tuyển dụng, tìm hiểu về văn hóa công ty và ứng tuyển vào các vị trí phù hợp.</p>
          
          <h2>Các Công ty Tham gia</h2>
          <ul>
            <li>Google Vietnam</li>
            <li>Microsoft Vietnam</li>
            <li>FPT Software</li>
            <li>Vingroup</li>
            <li>VNG Corporation</li>
            <li>Momo</li>
            <li>Grab Vietnam</li>
            <li>Tiki</li>
            <li>Shopee Vietnam</li>
            <li>VinAI</li>
          </ul>
          
          <h2>Vị trí Tuyển dụng</h2>
          <ul>
            <li>Kỹ sư Phần mềm (Software Engineer)</li>
            <li>Kỹ sư DevOps</li>
            <li>Chuyên gia AI/ML</li>
            <li>Kỹ sư Frontend/Backend</li>
            <li>Chuyên gia Bảo mật</li>
            <li>Product Manager</li>
            <li>UI/UX Designer</li>
            <li>Data Engineer</li>
            <li>Mobile Developer</li>
            <li>QA Engineer</li>
          </ul>
          
          <h2>Hoạt động Đặc biệt</h2>
          <ul>
            <li><strong>Mini Tech Talk:</strong> Chia sẻ từ CTO các công ty hàng đầu</li>
            <li><strong>Coding Challenge:</strong> Thử thách lập trình với cơ hội nhận quà</li>
            <li><strong>Resume Review:</strong> Tư vấn cải thiện hồ sơ từ HR chuyên nghiệp</li>
            <li><strong>Networking Session:</strong> Gặp gỡ đồng nghiệp tiềm năng</li>
          </ul>
          
          <h2>Thông tin Hội chợ</h2>
          <p><strong>Thời gian:</strong> 25/01/2025, 9:00 AM - 5:00 PM</p>
          <p><strong>Địa điểm:</strong> Trung tâm Triển lãm Sài Gòn (SECC), TP.HCM</p>
          <p><strong>Vé tham gia:</strong> Miễn phí (Đăng ký trước để nhận ưu tiên)</p>
          <p><strong>Đăng ký:</strong> <a href="#">Đăng ký ngay</a></p>
          
          <img src="https://images.unsplash.com/photo-1573164713988-8665fc963095?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80" alt="Hội chợ Việc làm Công nghệ 2025" style="width:100%;height:auto;border-radius:8px;margin:20px 0;" />
        `,
        category: "Tuyển dụng",
        status: "published",
        imageUrl: "https://images.unsplash.com/photo-1573164713988-8665fc963095?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80"
      }
    ];

    // Create blog posts
    for (const post of blogPosts) {
      const existingPost = await prisma.blog.findUnique({
        where: { slug: post.slug }
      });

      if (!existingPost) {
        await prisma.blog.create({
          data: {
            title: post.title,
            slug: post.slug,
            excerpt: post.excerpt,
            content: post.content,
            category: post.category,
            status: post.status,
            imageUrl: post.imageUrl,
            author: {
              connect: { id: adminUser.id }
            },
            publishedAt: new Date()
          }
        });
        console.log(`Created blog post: ${post.title}`);
      } else {
        console.log(`Blog post already exists: ${post.title}`);
      }
    }

    console.log('Blog data seeding completed!');
  } catch (error) {
    console.error('Error seeding blog data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedBlogData();