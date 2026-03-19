import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function addMoreBlogPosts() {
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

    // Create additional blog posts with event-related content
    const blogPosts = [
      {
        title: "Tech Conference 2025: The Future of AI and Machine Learning",
        slug: "tech-conference-2025-future-ai-ml",
        excerpt: "Join us for an exciting conference exploring the latest advancements in artificial intelligence and machine learning technologies.",
        content: `
          <h2>Event Overview</h2>
          <p>Tech Conference 2025 brings together industry leaders, researchers, and innovators to explore the cutting-edge developments in artificial intelligence and machine learning. This three-day event will feature keynote presentations, technical sessions, and networking opportunities with experts from around the world.</p>
          
          <h2>Key Topics</h2>
          <h3>1. Deep Learning Breakthroughs</h3>
          <p>Discover the latest research in neural networks, natural language processing, and computer vision that are pushing the boundaries of what AI can achieve.</p>
          
          <h3>2. Ethical AI and Responsible Innovation</h3>
          <p>Learn about frameworks and practices for developing AI systems that are fair, transparent, and accountable.</p>
          
          <h3>3. AI in Healthcare</h3>
          <p>Explore how artificial intelligence is revolutionizing diagnostics, drug discovery, and personalized medicine.</p>
          
          <h3>4. Edge AI and IoT Integration</h3>
          <p>Understand how AI is being deployed on edge devices to create smarter, more responsive IoT ecosystems.</p>
          
          <h2>Featured Speakers</h2>
          <ul>
            <li><strong>Dr. Sarah Chen</strong> - Chief AI Scientist, TechGlobal</li>
            <li><strong>Prof. Michael Rodriguez</strong> - Director, AI Research Lab, Stanford University</li>
            <li><strong>Jennifer Park</strong> - Head of Machine Learning, InnovateCorp</li>
            <li><strong>Dr. Raj Patel</strong> - Founder, Ethical AI Foundation</li>
          </ul>
          
          <h2>Event Details</h2>
          <p><strong>Date:</strong> March 15-17, 2025</p>
          <p><strong>Location:</strong> International Convention Center, San Francisco, CA</p>
          <p><strong>Registration:</strong> <a href="#">Register Now</a></p>
          
          <img src="https://images.unsplash.com/photo-1504384764586-bb4cdc1707b0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80" alt="Tech Conference 2025" style="width:100%;height:auto;border-radius:8px;margin:20px 0;" />
        `,
        category: "Conference",
        status: "published",
        imageUrl: "https://images.unsplash.com/photo-1504384764586-bb4cdc1707b0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80"
      },
      {
        title: "Startup Pitch Night: Showcasing Tomorrow's Tech Leaders",
        slug: "startup-pitch-night-tech-leaders",
        excerpt: "Watch promising startups pitch their innovative solutions to a panel of industry experts and investors.",
        content: `
          <h2>About the Event</h2>
          <p>Startup Pitch Night is a monthly showcase where emerging technology companies present their groundbreaking ideas to a distinguished panel of investors, industry veterans, and fellow entrepreneurs. This is your chance to discover the next big thing in tech and connect with the innovators shaping our future.</p>
          
          <h2>Participating Startups</h2>
          <h3>1. NeuroLink Solutions</h3>
          <p>Developing brain-computer interfaces for medical applications, enabling paralyzed patients to control digital devices with their thoughts.</p>
          
          <h3>2. GreenGrid Energy</h3>
          <p>Creating AI-powered smart grids that optimize renewable energy distribution and storage in urban environments.</p>
          
          <h3>3. SkillBridge Academy</h3>
          <p>An immersive learning platform that uses virtual reality to provide hands-on training for high-demand technical skills.</p>
          
          <h3>4. HealthSync</h3>
          <p>A blockchain-based platform for secure, interoperable health data sharing between patients and healthcare providers.</p>
          
          <h2>Investment Opportunities</h2>
          <p>Each startup is seeking funding between $500K and $2M to accelerate their growth and bring their solutions to market. Investors will have the opportunity to schedule follow-up meetings with the teams after the presentations.</p>
          
          <h2>Networking Reception</h2>
          <p>Following the pitches, join us for a networking reception where you can connect with founders, investors, and other members of the tech community. Light refreshments and beverages will be provided.</p>
          
          <h2>Event Information</h2>
          <p><strong>Date:</strong> April 5, 2025, 6:00 PM - 9:30 PM</p>
          <p><strong>Location:</strong> Innovation Hub, Downtown Tech District</p>
          <p><strong>Tickets:</strong> $25 (Students: $10)</p>
          <p><strong>Register:</strong> <a href="#">Get Your Tickets</a></p>
          
          <img src="https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80" alt="Startup Pitch Night" style="width:100%;height:auto;border-radius:8px;margin:20px 0;" />
        `,
        category: "Startup Event",
        status: "published",
        imageUrl: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80"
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

    console.log('Additional blog posts added successfully!');
  } catch (error) {
    console.error('Error adding blog posts:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addMoreBlogPosts();