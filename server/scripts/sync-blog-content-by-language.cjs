const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Function to get language preference (in real implementation, this would come from user settings)
function getUserLanguage() {
  // For now, we'll default to Vietnamese, but this could be changed to English
  // In a real app, this would come from user preferences or browser settings
  return process.argv[2] || 'vi'; // vi for Vietnamese, en for English
}

// Vietnamese content templates
const vietnameseTemplates = [
  {
    title: "Hội thảo Công nghệ 2025: Xu hướng và Cơ hội Nghề nghiệp",
    excerpt: "Khám phá các xu hướng công nghệ mới nhất và cơ hội nghề nghiệp năm 2025.",
    content: `<h2>Giới thiệu</h2>
<p>Năm 2025 đánh dấu một bước ngoặt quan trọng trong ngành công nghệ thông tin với sự bùng nở của trí tuệ nhân tạo, điện toán đám mây và công nghệ blockchain. Hãy tham gia Hội thảo Công nghệ 2025 để khám phá những xu hướng này và tìm hiểu cơ hội nghề nghiệp.</p>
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
  },
  {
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

// English content templates
const englishTemplates = [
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
  },
  {
    title: "Tech Job Fair 2025",
    excerpt: "Connect employers and tech candidates at the largest job fair of the year.",
    content: `<h2>Event Information</h2>
<p>The Tech Job Fair 2025 is a great opportunity to connect with leading employers in the technology industry. Join to find career opportunities that match your skills.</p>
<h2>Participating Companies</h2>
<ul>
  <li>Tech startups</li>
  <li>International software development companies</li>
  <li>Digital transformation enterprises</li>
  <li>Technology equipment manufacturers</li>
</ul>
<h2>Job Positions</h2>
<p>Software engineers, Web developers, Security specialists, Data analysts, Technology project managers.</p>
<h2>How to Attend</h2>
<p>Candidates can register for free attendance. Prepare your CV and personal profile to make a good impression with employers.</p>`
  },
  {
    title: "Blockchain Technology Conference 2024: The Future of the Chain",
    excerpt: "Discover the potential and applications of blockchain technology in the future.",
    content: `<h2>Conference Overview</h2>
<p>The Blockchain Technology Conference 2024 will focus on the latest trends and real-world applications of blockchain technology across various industries.</p>
<h2>Discussion Topics</h2>
<ul>
  <li>Blockchain in finance and banking</li>
  <li>Smart contracts and DeFi applications</li>
  <li>Blockchain in supply chains</li>
  <li>Security and privacy in blockchain</li>
  <li>Cryptocurrencies and digital assets</li>
</ul>
<h2>Speakers</h2>
<p>Leading experts in the field of blockchain from reputable companies and research institutes.</p>
<h2>Time and Venue</h2>
<p>December 15-16, 2024, National Convention Center</p>`
  }
];

async function main() {
  const userLanguage = getUserLanguage();
  console.log(`Syncing blog content to ${userLanguage === 'vi' ? 'Vietnamese' : 'English'}...`);
  
  try {
    // Get all blog posts
    const blogs = await prisma.blog.findMany({
      select: {
        id: true,
        title: true,
        slug: true
      }
    });

    console.log(`Found ${blogs.length} blog posts`);
    
    // Select appropriate templates based on user language
    const templates = userLanguage === 'vi' ? vietnameseTemplates : englishTemplates;
    
    // Update each blog post
    for (let i = 0; i < blogs.length; i++) {
      const blog = blogs[i];
      const template = templates[i % templates.length];
      
      try {
        const updatedBlog = await prisma.blog.update({
          where: { id: blog.id },
          data: {
            title: template.title,
            excerpt: template.excerpt,
            content: template.content
          }
        });
        
        console.log(`✅ Updated: ${blog.title} -> ${updatedBlog.title}`);
      } catch (error) {
        console.log(`⚠️  Failed to update: ${blog.title}`);
      }
    }
    
    console.log(`\n✅ All blog posts synced to ${userLanguage === 'vi' ? 'Vietnamese' : 'English'}!`);
    
  } catch (error) {
    console.error('Error syncing blog content:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script with language parameter
// Usage: node sync-blog-content-by-language.cjs vi (for Vietnamese)
// Usage: node sync-blog-content-by-language.cjs en (for English)
main();