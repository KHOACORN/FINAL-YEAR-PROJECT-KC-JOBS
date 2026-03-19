const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// English blog posts data
const englishBlogs = [
  {
    slug: "workshop-lap-trinh-web-react-nextjs",
    title: "Workshop: Web Programming with React and Next.js",
    excerpt: "Learn modern web development with React and Next.js frameworks.",
    content: `<h2>Workshop Overview</h2>
<p>This hands-on workshop will teach you how to build modern web applications using React and Next.js. Perfect for developers looking to enhance their frontend skills.</p>
<h2>What You'll Learn</h2>
<ul>
  <li>React fundamentals and component architecture</li>
  <li>State management with hooks and context</li>
  <li>Server-side rendering with Next.js</li>
  <li>API routes and data fetching</li>
  <li>Deployment and optimization</li>
</ul>
<h2>Prerequisites</h2>
<p>Basic knowledge of HTML, CSS, and JavaScript is required.</p>
<h2>Duration</h2>
<p>2 days, 8 hours each day with hands-on labs.</p>`
  },
  {
    slug: "hackathon-mua-xuan-2025-thanh-pho-thong-minh",
    title: "Hackathon Spring 2025: Solutions for Smart Cities",
    excerpt: "Join the hackathon to develop innovative solutions for urban challenges.",
    content: `<h2>About the Event</h2>
<p>The Hackathon Spring 2025 invites developers, designers, and innovators to create solutions for smart city challenges. Over 48 hours, teams will work on projects addressing urban mobility, energy efficiency, and citizen engagement.</p>
<h2>Challenges</h2>
<ul>
  <li>Smart Transportation Systems</li>
  <li>Energy Management Solutions</li>
  <li>Waste Reduction Technologies</li>
  <li>Digital Citizen Services</li>
</ul>
<h2>Prizes</h2>
<p>Winners will receive cash prizes, mentorship opportunities, and potential investment.</p>
<h2>Registration</h2>
<p>Teams of 3-5 members can register now. Early bird registration ends March 1st.</p>`
  },
  {
    slug: "tech-conference-2025-future-ai-ml",
    title: "Tech Conference 2025: The Future of AI and Machine Learning",
    excerpt: "Explore the latest advancements in artificial intelligence and machine learning.",
    content: `<h2>Conference Highlights</h2>
<p>Join industry leaders and researchers to discuss the future of AI and ML technologies. This conference will feature keynote speeches, technical sessions, and networking opportunities.</p>
<h2>Key Topics</h2>
<ul>
  <li>Deep Learning and Neural Networks</li>
  <li>Natural Language Processing</li>
  <li>Computer Vision Applications</li>
  <li>AI Ethics and Governance</li>
  <li>Edge AI and IoT Integration</li>
</ul>
<h2>Who Should Attend</h2>
<p>Data scientists, AI researchers, software engineers, and technology enthusiasts.</p>
<h2>Venue</h2>
<p>International Conference Center, Ho Chi Minh City</p>`
  }
];

// Vietnamese blog posts data
const vietnameseBlogs = [
  {
    slug: "hoi-thao-cong-nghe-2025-xu-huong-va-co-hoi-nghe-nghiep",
    title: "Hội thảo Công nghệ 2025: Xu hướng và Cơ hội Nghề nghiệp",
    excerpt: "Khám phá các xu hướng công nghệ mới nhất và cơ hội nghề nghiệp năm 2025.",
    content: `<h2>Giới thiệu</h2>
<p>Năm 2025 đánh dấu một bước ngoặt quan trọng trong ngành công nghệ thông tin với sự bùng nổ của trí tuệ nhân tạo, điện toán đám mây và công nghệ blockchain. Hãy tham gia Hội thảo Công nghệ 2025 để khám phá những xu hướng này và tìm hiểu cơ hội nghề nghiệp.</p>
<h2>Chủ đề chính</h2>
<ul>
  <li>Trí tuệ nhân tạo và Học máy</li>
  <li>Điện toán đám mây và Điện toán biên</li>
  <li>Blockchain và Công nghệ sổ cái phân tán</li>
  <li>An ninh mạng và Bảo mật dữ liệu</li>
  <li>Internet vạn vật (IoT) và Thành phố thông minh</li>
</ul>
<h2>Ai nên tham dự</h2>
<p>Hội thảo này lý tưởng cho các chuyên gia IT, lập trình viên, doanh nhân và bất kỳ ai quan tâm đến tương lai của công nghệ.</p>
<div class="bg-blue-50 border-l-4 border-blue-500 p-4 my-6">
  <p class="text-lg font-bold">Công nghệ đã tăng 85% trong 5 năm qua</p>
  <p>Chi phí lắp đặt giảm 70% kể từ năm 2015</p>
</div>
<h2>Đăng ký</h2>
<p>Đăng ký ngay để đảm bảo chỗ tham dự sự kiện công nghệ hàng đầu này.</p>`
  },
  {
    slug: "hoi-cho-viec-lam-cong-nghe-2025",
    title: "Hội chợ Việc làm Công nghệ 2025",
    excerpt: "Kết nối nhà tuyển dụng và ứng viên công nghệ tại hội chợ việc làm lớn nhất năm.",
    content: `<h2>Thông tin Sự kiện</h2>
<p>Hội chợ Việc làm Công nghệ 2025 là cơ hội tuyệt vời để kết nối với các nhà tuyển dụng hàng đầu trong ngành công nghệ. Tham gia để tìm kiếm cơ hội nghề nghiệp phù hợp với kỹ năng của bạn.</p>
<h2>Các Công ty Tham gia</h2>
<ul>
  <li>Các công ty khởi nghiệp công nghệ</li>
  <li>Công ty phát triển phần mềm quốc tế</li>
  <li>Doanh nghiệp chuyển đổi số</li>
  <li>Công ty sản xuất thiết bị công nghệ</li>
</ul>
<h2>Vị trí Tuyển dụng</h2>
<p>Kỹ sư phần mềm, Nhà phát triển web, Chuyên gia bảo mật, Nhà phân tích dữ liệu, Quản lý dự án công nghệ.</p>
<h2>Đăng ký Tham dự</h2>
<p>Ứng viên có thể đăng ký tham dự miễn phí. Chuẩn bị CV và hồ sơ cá nhân để tạo ấn tượng với nhà tuyển dụng.</p>`
  },
  {
    slug: "hoi-nghi-cong-nghe-blockchain-2024",
    title: "Hội nghị Công nghệ Blockchain 2024: Tương lai của chuỗi khối",
    excerpt: "Khám phá tiềm năng và ứng dụng của công nghệ blockchain trong tương lai.",
    content: `<h2>Tổng quan Hội nghị</h2>
<p>Hội nghị Công nghệ Blockchain 2024 sẽ tập trung vào các xu hướng mới nhất và ứng dụng thực tế của công nghệ blockchain trong các ngành công nghiệp khác nhau.</p>
<h2>Chủ đề Thảo luận</h2>
<ul>
  <li>Blockchain trong tài chính và ngân hàng</li>
  <li>Hợp đồng thông minh và ứng dụng DeFi</li>
  <li>Blockchain trong chuỗi cung ứng</li>
  <li>Bảo mật và quyền riêng tư trong blockchain</li>
  <li>Tiền điện tử và tài sản kỹ thuật số</li>
</ul>
<h2>Diễn giả</h2>
<p>Các chuyên gia hàng đầu trong lĩnh vực blockchain từ các công ty và viện nghiên cứu uy tín.</p>
<h2>Thời gian và Địa điểm</h2>
<p>Ngày 15-16 tháng 12 năm 2024, Trung tâm Hội nghị Quốc gia</p>`
  }
];

async function main() {
  console.log('Updating blog content accurately...');
  
  try {
    // Update English blog posts
    for (const blogData of englishBlogs) {
      try {
        const updatedBlog = await prisma.blog.update({
          where: { slug: blogData.slug },
          data: {
            title: blogData.title,
            excerpt: blogData.excerpt,
            content: blogData.content
          }
        });
        console.log(`✅ Updated English blog: ${updatedBlog.title}`);
      } catch (error) {
        console.log(`⚠️  Could not update blog with slug: ${blogData.slug}`);
      }
    }
    
    // Update Vietnamese blog posts
    for (const blogData of vietnameseBlogs) {
      try {
        const updatedBlog = await prisma.blog.update({
          where: { slug: blogData.slug },
          data: {
            title: blogData.title,
            excerpt: blogData.excerpt,
            content: blogData.content
          }
        });
        console.log(`✅ Updated Vietnamese blog: ${updatedBlog.title}`);
      } catch (error) {
        console.log(`⚠️  Could not update blog with slug: ${blogData.slug}`);
      }
    }
    
    console.log('\n✅ All blog posts updated with consistent language content!');
    
    // Verify the updates
    console.log('\n--- Verification ---');
    const allBlogs = await prisma.blog.findMany({
      select: {
        title: true,
        slug: true,
        excerpt: true
      }
    });
    
    allBlogs.forEach(blog => {
      console.log(`${blog.title}: ${blog.excerpt}`);
    });
    
  } catch (error) {
    console.error('Error updating blog content:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();