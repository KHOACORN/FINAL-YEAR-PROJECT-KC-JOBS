import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Creating more rich blog posts...');
  
  const blogPosts = [
    {
      title: "Hội nghị Công nghệ Blockchain 2024: Tương lai của chuỗi khối",
      slug: "hoi-nghi-cong-nghe-blockchain-2024",
      excerpt: "Khám phá những xu hướng mới nhất trong công nghệ blockchain và tác động của nó đến các ngành công nghiệp khác nhau.",
      content: `<h2>Blockchain: Đổi mới vượt bậc trong năm 2024</h2>
<p>Blockchain đã chứng minh được sức mạnh của mình trong nhiều lĩnh vực khác nhau, từ tài chính đến chuỗi cung ứng. Năm 2024 đánh dấu một bước ngoặt quan trọng với sự ra đời của nhiều ứng dụng đột phá.</p>

<h3>Các xu hướng chính</h3>
<ul>
  <li><strong>DeFi 3.0:</strong> Tài chính phi tập trung thế hệ mới với hiệu suất cao hơn</li>
  <li><strong>NFT trong giáo dục:</strong> Chứng chỉ số và bằng cấp xác thực</li>
  <li><strong>Chuỗi cung ứng minh bạch:</strong> Theo dõi nguồn gốc sản phẩm từ đầu đến cuối</li>
</ul>

<h3>Ứng dụng thực tế</h3>
<p>Các công ty lớn như IBM và Microsoft đã triển khai thành công các giải pháp blockchain trong chuỗi cung ứng, giúp giảm thiểu gian lận và tăng cường minh bạch.</p>

<blockquote>
  "Blockchain không chỉ là công nghệ, mà là nền tảng cho một tương lai đáng tin cậy hơn."
  <cite>- John Smith, Chuyên gia Blockchain</cite>
</blockquote>

<h3>Tương lai phía trước</h3>
<p>Với sự phát triển của Web3 và Metaverse, blockchain sẽ đóng vai trò trung tâm trong việc xây dựng internet thế hệ mới.</p>`,
      imageUrl: "https://images.unsplash.com/photo-1639762681057-408e52192e55?w=800&h=400&fit=crop",
      category: "Công nghệ",
      author: {
        name: "Nguyễn Minh Đức",
        email: "duc.nguyen@techinsights.com",
        bio: "Chuyên gia công nghệ blockchain với hơn 10 năm kinh nghiệm"
      }
    },
    {
      title: "AI trong Y tế: Cách mạng chẩn đoán thông minh",
      slug: "ai-trong-y-te-cach-mang-chan-doan-thong-minh",
      excerpt: "Trí tuệ nhân tạo đang thay đổi ngành y tế với khả năng chẩn đoán chính xác và cá nhân hóa điều trị.",
      content: `<h2>Trí tuệ nhân tạo và cuộc cách mạng y tế</h2>
<p>AI đang trở thành công cụ không thể thiếu trong ngành y tế hiện đại, từ chẩn đoán hình ảnh đến phát hiện sớm bệnh tật.</p>

<h3>Ứng dụng nổi bật</h3>
<div class="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
  <div class="border rounded-lg p-4">
    <h4 class="font-bold mb-2">Chẩn đoán hình ảnh</h4>
    <p>AI có thể phát hiện ung thư vú sớm với độ chính xác lên đến 95%</p>
  </div>
  <div class="border rounded-lg p-4">
    <h4 class="font-bold mb-2">Phân tích gen</h4>
    <p>Dự đoán nguy cơ di truyền và cá nhân hóa phác đồ điều trị</p>
  </div>
</div>

<h3>Thành tựu đáng chú ý</h3>
<p>Google Health đã phát triển AI có thể phát hiện bệnh võng mạc do tiểu đường với độ chính xác tương đương bác sĩ chuyên khoa.</p>

<blockquote>
  "AI không thay thế bác sĩ, mà giúp bác sĩ trở nên tốt hơn."
  <cite>- Dr. Sarah Johnson, Bác sĩ chuyên khoa mắt</cite>
</blockquote>

<h3>Thách thức và cơ hội</h3>
<p>Mặc dù tiềm năng to lớn, AI trong y tế vẫn đối mặt với thách thức về quy định và đạo đức. Tuy nhiên, với sự phát triển không ngừng, tương lai của y tế thông minh đang ở ngay trước mắt chúng ta.</p>`,
      imageUrl: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&h=400&fit=crop",
      category: "Y tế",
      author: {
        name: "Trần Thị Hồng",
        email: "hong.tran@medtech.vn",
        bio: "Bác sĩ chuyên khoa và chuyên gia AI trong y tế"
      }
    },
    {
      title: "Metaverse và Tương lai của Làm việc Từ xa",
      slug: "metaverse-tuong-lai-lam-viec-tu-xa",
      excerpt: "Khám phá cách metaverse đang định hình lại môi trường làm việc và tương tác trong kỷ nguyên số.",
      content: `<h2>Metaverse: Không gian làm việc tương lai</h2>
<p>Metaverse không chỉ là trò chơi hay giải trí, mà đang trở thành nền tảng cho môi trường làm việc tương tác và hợp tác mới.</p>

<h3>Lợi ích vượt trội</h3>
<ul>
  <li><strong>Tương tác 3D:</strong> Gặp gỡ và cộng tác trong không gian ảo chân thực</li>
  <li><strong>Đào tạo mô phỏng:</strong> Thực hành kỹ năng trong môi trường an toàn</li>
  <li><strong>Quản lý dự án:</strong> Trực quan hóa tiến độ và tài nguyên</li>
</ul>

<h3>Công ty tiên phong</h3>
<p>Các công ty như Meta, Microsoft và Nvidia đang đầu tư mạnh vào nền tảng metaverse cho doanh nghiệp, với các giải pháp như:</p>
<ul>
  <li>Meta Horizon Workrooms</li>
  <li>Microsoft Mesh</li>
  <li>Nvidia Omniverse</li>
</ul>

<blockquote>
  "Metaverse sẽ xóa nhòa ranh giới giữa thế giới thực và ảo trong công việc."
  <cite>- Mark Zuckerberg, CEO Meta</cite>
</blockquote>

<h3>Chiến lược triển khai</h3>
<p>Doanh nghiệp nên bắt đầu với các ứng dụng cụ thể như đào tạo hoặc họp nhóm trước khi mở rộng sang các lĩnh vực khác.</p>`,
      imageUrl: "https://images.unsplash.com/photo-1640018774584-0a650c9c91a7?w=800&h=400&fit=crop",
      category: "Công nghệ",
      author: {
        name: "Lê Văn Nam",
        email: "nam.le@futurework.com",
        bio: "Chuyên gia công nghệ và tương lai làm việc"
      }
    },
    {
      title: "Năng lượng Mặt trời: Giải pháp bền vững cho tương lai",
      slug: "nang-luong-mat-troi-giai-phap-ben-vung",
      excerpt: "Phân tích xu hướng phát triển năng lượng mặt trời và tác động đến môi trường và kinh tế.",
      content: `<h2>Năng lượng mặt trời: Tương lai xanh</h2>
<p>Với chi phí giảm mạnh và hiệu suất cải thiện, năng lượng mặt trời đang trở thành lựa chọn hàng đầu cho tương lai bền vững.</p>

<h3>Thống kê ấn tượng</h3>
<div class="bg-blue-50 border-l-4 border-blue-500 p-4 my-6">
  <p class="text-lg font-bold">Năng lượng mặt trời đã tăng 85% trong 5 năm qua</p>
  <p>Chi phí lắp đặt giảm 70% kể từ năm 2015</p>
</div>

<h3>Công nghệ mới</h3>
<p>Các công nghệ tiên tiến như pin mặt trời perovskite và hệ thống lưu trữ năng lượng đang mở ra khả năng mới cho ngành năng lượng tái tạo.</p>

<h3>Chính sách hỗ trợ</h3>
<p>Chính phủ nhiều quốc gia đã ban hành các chính sách ưu đãi để thúc đẩy phát triển năng lượng mặt trời, bao gồm:</p>
<ul>
  <li>Trợ cấp đầu tư</li>
  <li>Giá điện ưu đãi</li>
  <li>Miễn thuế thiết bị</li>
</ul>

<blockquote>
  "Năng lượng mặt trời không chỉ là lựa chọn, mà là sự cần thiết cho hành tinh xanh hơn."
  <cite>- Dr. Maria Rodriguez, Nhà khoa học năng lượng</cite>
</blockquote>`,
      imageUrl: "https://images.unsplash.com/photo-1603447497750-9a6c0f32c6bd?w=800&h=400&fit=crop",
      category: "Môi trường",
      author: {
        name: "Phạm Thị Mai",
        email: "mai.pham@greenenergy.vn",
        bio: "Nhà khoa học môi trường và năng lượng tái tạo"
      }
    }
  ];

  try {
    for (const post of blogPosts) {
      // Check if post already exists
      const existingPost = await prisma.blog.findUnique({
        where: { slug: post.slug }
      });

      if (existingPost) {
        console.log(`Post with slug "${post.slug}" already exists, skipping...`);
        continue;
      }

      // Create or find user as author
      let author = await prisma.user.findUnique({
        where: { email: post.author.email }
      });

      if (!author) {
        author = await prisma.user.create({
          data: {
            name: post.author.name,
            email: post.author.email,
            bio: post.author.bio,
            role: "CANDIDATE" // Default role for authors
          }
        });
      }

      // Create blog post
      await prisma.blog.create({
        data: {
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          imageUrl: post.imageUrl,
          category: post.category,
          author: { connect: { id: author.id } },
          publishedAt: new Date(),
          status: "published" // Set status to published
        }
      });

      console.log(`Created blog post: ${post.title}`);
    }

    console.log('Successfully created all blog posts!');
  } catch (error) {
    console.error('Error creating blog posts:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();