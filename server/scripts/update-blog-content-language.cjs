const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Sample English content templates
const englishContentTemplates = [
  {
    title: "Technology Conference 2025: Trends and Career Opportunities",
    excerpt: "Explore the latest trends in technology and career opportunities for 2025.",
    content: `<h2>Introduction</h2>
<p>The year 2025 marks a significant milestone in the IT industry with the explosion of artificial intelligence, cloud computing, and blockchain technology. Join us at the Technology Conference 2025 to explore these trends and discover career opportunities.</p>
<h2>Key Topics</h2>
<ul>
  <li>Artificial Intelligence and Machine Learning</li>
  <li>Cloud Computing and Edge Computing</li>
  <li>Blockchain and Distributed Ledger Technology</li>
  <li>Cybersecurity and Data Privacy</li>
  <li>Internet of Things (IoT) and Smart Cities</li>
</ul>
<h2>Who Should Attend</h2>
<p>This conference is ideal for IT professionals, developers, entrepreneurs, and anyone interested in the future of technology.</p>
<div class="bg-blue-50 border-l-4 border-blue-500 p-4 my-6">
  <p class="text-lg font-bold">Technology has grown by 85% in the past 5 years</p>
  <p>Installation costs have decreased by 70% since 2015</p>
</div>
<h2>Registration</h2>
<p>Register now to secure your spot at this premier technology event.</p>`
  },
  {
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
  }
];

// Sample Vietnamese content templates
const vietnameseContentTemplates = [
  {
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
    title: "Workshop: Lập trình Web với React và Next.js",
    excerpt: "Học phát triển web hiện đại với các framework React và Next.js.",
    content: `<h2>Tổng quan Workshop</h2>
<p>Workshop thực hành này sẽ dạy bạn cách xây dựng các ứng dụng web hiện đại bằng React và Next.js. Lý tưởng cho các lập trình viên muốn nâng cao kỹ năng frontend.</p>
<h2>Những gì bạn sẽ học</h2>
<ul>
  <li>Cơ bản React và kiến trúc component</li>
  <li>Quản lý trạng thái với hooks và context</li>
  <li>Server-side rendering với Next.js</li>
  <li>API routes và lấy dữ liệu</li>
  <li>Triển khai và tối ưu hóa</li>
</ul>
<h2>Yêu cầu tiên quyết</h2>
<p>Cần có kiến thức cơ bản về HTML, CSS và JavaScript.</p>
<h2>Thời lượng</h2>
<p>2 ngày, mỗi ngày 8 giờ với các bài thực hành.</p>`
  },
  {
    title: "Hackathon Mùa Xuân 2025: Giải pháp cho Thành phố Thông minh",
    excerpt: "Tham gia hackathon để phát triển các giải pháp sáng tạo cho thách thức đô thị.",
    content: `<h2>Về Sự kiện</h2>
<p>Hackathon Mùa Xuân 2025 mời gọi các lập trình viên, nhà thiết kế và nhà đổi mới sáng tạo để tạo ra các giải pháp cho thách thức thành phố thông minh. Trong vòng 48 giờ, các đội sẽ làm việc trên các dự án giải quyết vấn đề di chuyển đô thị, hiệu quả năng lượng và tương tác công dân.</p>
<h2>Thách thức</h2>
<ul>
  <li>Hệ thống Giao thông Thông minh</li>
  <li>Giải pháp Quản lý Năng lượng</li>
  <li>Công nghệ Giảm Thiểu Rác</li>
  <li>Dịch vụ Công dân Số</li>
</ul>
<h2>Giải thưởng</h2>
<p>Người chiến thắng sẽ nhận được tiền thưởng, cơ hội cố vấn và tiềm năng đầu tư.</p>
<h2>Đăng ký</h2>
<p>Các đội từ 3-5 thành viên có thể đăng ký ngay. Đăng ký sớm kết thúc vào ngày 1 tháng 3.</p>`
  }
];

async function main() {
  console.log('Updating blog content for language consistency...');
  
  try {
    // Get all blog posts
    const blogs = await prisma.blog.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        content: true,
        excerpt: true,
        category: true
      }
    });

    console.log(`Found ${blogs.length} blog posts`);
    
    // Update each blog post with consistent language content
    for (let i = 0; i < blogs.length; i++) {
      const blog = blogs[i];
      
      // Determine if this should be English or Vietnamese based on title
      const isEnglish = blog.title.includes('Technology') || 
                        blog.title.includes('Workshop') || 
                        blog.title.includes('Hackathon') ||
                        blog.title.includes('Tech') ||
                        blog.title.includes('Conference') ||
                        blog.title.includes('Startup') ||
                        blog.title.includes('AI') ||
                        blog.title.includes('Machine Learning');
      
      // Select appropriate template
      const templates = isEnglish ? englishContentTemplates : vietnameseContentTemplates;
      const templateIndex = i % templates.length;
      const template = templates[templateIndex];
      
      // Update the blog post
      await prisma.blog.update({
        where: { id: blog.id },
        data: {
          title: template.title,
          excerpt: template.excerpt,
          content: template.content
        }
      });
      
      console.log(`✅ Updated: ${blog.title} -> ${template.title}`);
      console.log(`   Language: ${isEnglish ? 'English' : 'Vietnamese'}`);
    }
    
    console.log('\n✅ All blog posts updated for language consistency!');
    
  } catch (error) {
    console.error('Error updating blog content:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();