import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import i18n from "@/i18n";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  Calendar, 
  User, 
  Tag, 
  ChevronLeft, 
  ChevronRight,
  BookOpen,
  ArrowRight,
  Bookmark,
  Heart,
  Share2
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { blogApi } from "@/lib/api";
import type { BlogPost } from "@/lib/api";
import { toast } from "sonner";
import "./Blog.css";

export default function Blog() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Particle background effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    const particles: any[] = [];
    const particleCount = 50;
    
    class Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 1;
        this.speedX = Math.random() * 3 - 1.5;
        this.speedY = Math.random() * 3 - 1.5;
      }
      
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        
        if (this.x > canvas.width || this.x < 0) this.speedX = -this.speedX;
        if (this.y > canvas.height || this.y < 0) this.speedY = -this.speedY;
      }
      
      draw() {
        if (!ctx) return;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    
    const initParticles = () => {
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    };
    
    const animate = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      
      requestAnimationFrame(animate);
    };
    
    initParticles();
    animate();
    
    const handleResize = () => {
      if (!canvas) return;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);
  
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [suggestions, setSuggestions] = useState<BlogPost[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [bookmarkedPosts, setBookmarkedPosts] = useState<string[]>([]);
  const [likedPosts, setLikedPosts] = useState<{[key: string]: number}>({});
  const observer = useRef<IntersectionObserver | null>(null);
  const [isPageTransitioning, setIsPageTransitioning] = useState(false);
  
  // Load initial search params
  useEffect(() => {
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const page = parseInt(searchParams.get("page") || "1");
    
    setSearchTerm(search);
    setCategoryFilter(category);
    setCurrentPage(page);
  }, [searchParams]);

  // Fetch blogs
  useEffect(() => {
    fetchBlogs();
  }, [currentPage, searchTerm, categoryFilter]);

  const lastBlogElementRef = useCallback((node: HTMLDivElement) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setCurrentPage(prevPage => prevPage + 1);
      }
    });
    
    if (node) observer.current.observe(node);
  }, [loading, hasMore]);
  
  // Update fetchBlogs to properly handle pagination
  const fetchBlogs = async (page: number = currentPage) => {
    try {
      if (page !== currentPage) {
        // If fetching a specific page, set loading
        setLoading(true);
      }
      setError(null);
      
      const params: any = {
        page: page,
        limit: 6,
      };
      
      if (searchTerm) {
        params.search = searchTerm;
      }
      
      if (categoryFilter) {
        params.category = categoryFilter;
      }
      
      const response = await blogApi.getAll(params);
      
      // Only set blogs for the current page being viewed
      setBlogs(response.blogs);
      
      setTotalPages(response.pagination.totalPages);
      setHasMore(response.pagination.totalPages > page);
    } catch (err) {
      console.error("Failed to fetch blogs:", err);
      setError(t("blog.loadError", "Failed to load blogs"));
      toast.error(t("blog.loadError", "Failed to load blogs"));
    } finally {
      if (page === currentPage) {
        // Only set loading to false if we're fetching the current page
        setLoading(false);
      }
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    // Update URL params
    const params = new URLSearchParams();
    if (searchTerm) params.set("search", searchTerm);
    if (categoryFilter) params.set("category", categoryFilter);
    window.history.replaceState({}, "", `${window.location.pathname}?${params}`);
  };

  // Separate function for handling pagination clicks with animation
  const handlePageChange = async (newPage: number) => {
    if (newPage === currentPage) return;
    
    setIsPageTransitioning(true);
    // Small delay to allow animation to start
    await new Promise(resolve => setTimeout(resolve, 150));
    setCurrentPage(newPage);
  };
  
  // Get unique categories from blogs
  const categories = Array.from(
    new Set(blogs.flatMap(blog => blog.category ? [blog.category] : []))
  );

  // Fetch autocomplete suggestions
  const fetchSuggestions = async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    
    try {
      const params: any = {
        limit: 5,
      };
      
      if (query) {
        params.search = query;
      }
      
      const response = await blogApi.getAll(params);
      setSuggestions(response.blogs);
      setShowSuggestions(true);
    } catch (err) {
      console.error("Failed to fetch suggestions:", err);
    }
  };

  // Toggle bookmark
  const toggleBookmark = (postId: string) => {
    setBookmarkedPosts(prev => {
      if (prev.includes(postId)) {
        return prev.filter(id => id !== postId);
      } else {
        return [...prev, postId];
      }
    });
  };
  
  // Toggle like
  const toggleLike = (postId: string) => {
    setLikedPosts(prev => {
      if (prev[postId]) {
        // Unlike
        return {
          ...prev,
          [postId]: prev[postId] - 1
        };
      } else {
        // Like
        return {
          ...prev,
          [postId]: 1
        };
      }
    });
  };
  
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
            <div className="absolute top-0 left-0 w-12 h-12 rounded-full border-4 border-secondary border-b-transparent animate-spin animate-spin-reverse"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header with enhanced visual effects - restored to perfect version */}
      <motion.div
        initial={{ opacity: 0, y: -100 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ 
          duration: 0.8, 
          type: "spring", 
          stiffness: 150,
          damping: 15
        }}
        className="relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 p-8 md:p-12 shadow-2xl"
      >
        {/* Enhanced animated gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/30 via-purple-500/30 to-indigo-500/30 animate-pulse"></div>
        
        {/* Dynamic background elements */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Animated particles with glow effect */}
          <motion.div 
            className="absolute top-1/4 left-1/4 w-3 h-3 bg-white rounded-full shadow-[0_0_15px_5px_rgba(255,255,255,0.3)]"
            animate={{
              y: [0, -20, 0],
              x: [0, 10, 0],
              scale: [1, 1.5, 1]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              repeatType: "reverse"
            }}
          ></motion.div>
          
          <motion.div 
            className="absolute top-3/4 right-1/4 w-2 h-2 bg-yellow-300 rounded-full shadow-[0_0_15px_5px_rgba(255,217,0,0.3)]"
            animate={{
              y: [0, 15, 0],
              x: [0, -15, 0],
              scale: [1, 1.3, 1]
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              repeatType: "reverse",
              delay: 0.5
            }}
          ></motion.div>
          
          <motion.div 
            className="absolute top-1/2 left-3/4 w-2.5 h-2.5 bg-pink-400 rounded-full shadow-[0_0_15px_5px_rgba(244,114,182,0.3)]"
            animate={{
              y: [0, -25, 0],
              x: [0, 20, 0],
              scale: [1, 1.4, 1]
            }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              repeatType: "reverse",
              delay: 1
            }}
          ></motion.div>
          
          {/* Floating geometric shapes */}
          <motion.div 
            className="absolute top-20 left-20 w-16 h-16 border-2 border-white/20 rotate-45"
            animate={{
              rotate: [45, 135, 225, 315, 405],
              scale: [1, 1.2, 1]
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          ></motion.div>
          
          <motion.div 
            className="absolute bottom-16 right-16 w-12 h-12 border-2 border-yellow-300/30 rounded-full"
            animate={{
              rotate: [0, 180, 360],
              scale: [1, 1.3, 1]
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
          ></motion.div>
        </div>
        
        {/* Glowing border effect */}
        <div className="absolute inset-0 rounded-3xl border-4 border-white/20 pointer-events-none animate-pulse"></div>
        
        <div className="relative z-10 text-center">
          <motion.div
            initial={{ scale: 0, rotate: 180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ 
              delay: 0.3, 
              type: "spring", 
              stiffness: 250,
              damping: 15
            }}
            whileHover={{ 
              scale: 1.1, 
              rotate: 5,
              transition: { duration: 0.2 }
            }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm mb-6 shadow-lg"
          >
            <BookOpen className="h-10 w-10 text-white" />
          </motion.div>
          
          <motion.h1 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.7 }}
            whileInView={{ 
              textShadow: [
                "0 0 0px rgba(255,255,255,0)",
                "0 0 20px rgba(255,255,255,0.5)",
                "0 0 0px rgba(255,255,255,0)"
              ]
            }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl font-bold mb-6 text-white"
          >
            {t("blog.title")}
          </motion.h1>
          
          <motion.p 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.7 }}
            className="text-xl md:text-2xl text-white/95 max-w-3xl mx-auto mb-8 font-medium"
          >
            {t("blog.subtitle")}
          </motion.p>
          
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.7 }}
            className="flex flex-wrap justify-center gap-6 mt-10"
          >
            <motion.div 
              whileHover={{ y: -8, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="transform transition-all duration-300"
            >
              <Badge variant="secondary" className="py-3 px-6 text-lg shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white/20 backdrop-blur-sm">
                <span className="flex items-center gap-2">
                  <span className="animate-pulse">🚀</span>
                  {t("blog.badges.technology")}
                </span>
              </Badge>
            </motion.div>
            
            <motion.div 
              whileHover={{ y: -8, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="transform transition-all duration-300"
            >
              <Badge variant="secondary" className="py-3 px-6 text-lg shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white/20 backdrop-blur-sm">
                <span className="flex items-center gap-2">
                  <span className="animate-pulse">💼</span>
                  {t("blog.badges.career")}
                </span>
              </Badge>
            </motion.div>
            
            <motion.div 
              whileHover={{ y: -8, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="transform transition-all duration-300"
            >
              <Badge variant="secondary" className="py-3 px-6 text-lg shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white/20 backdrop-blur-sm">
                <span className="flex items-center gap-2">
                  <span className="animate-pulse">🎯</span>
                  {t("blog.badges.events")}
                </span>
              </Badge>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* Search and Filters */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            {t("blog.search.title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Input
                placeholder={t("blog.search.placeholder")}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  fetchSuggestions(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch();
                    setShowSuggestions(false);
                  }
                }}
                onFocus={() => searchTerm && setShowSuggestions(true)}
              />
              
              {/* Autocomplete suggestions */}
              {showSuggestions && suggestions.length > 0 && (
                <Card className="absolute top-full left-0 right-0 mt-2 z-50 shadow-lg">
                  <CardContent className="p-2">
                    {suggestions.map((blog) => (
                      <div
                        key={blog.id}
                        className="p-3 hover:bg-muted rounded-md cursor-pointer flex items-center gap-3"
                        onClick={() => {
                          setSearchTerm(blog.title);
                          setShowSuggestions(false);
                          // Navigate to blog post
                          window.location.href = `/blog/${blog.slug}`;
                        }}
                      >
                        {blog.imageUrl && (
                          <img
                            src={blog.imageUrl}
                            alt={blog.title}
                            className="w-10 h-10 object-cover rounded"
                          />
                        )}
                        <div>
                          <p className="font-medium text-sm line-clamp-1">{blog.title}</p>
                          <p className="text-xs text-muted-foreground">{blog.category}</p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>
            <Button onClick={() => {
              handleSearch();
              setShowSuggestions(false);
            }}>
              {t("blog.search.button")}
            </Button>
          </div>
          
          {/* Category Filters */}
          {categories.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-medium mb-3">{t("blog.categories")}</h3>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={categoryFilter ? "outline" : "default"}
                  size="sm"
                  onClick={() => {
                    setCategoryFilter("");
                    setCurrentPage(1);
                  }}
                >
                  {t("blog.allCategories")}
                </Button>
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant={categoryFilter === category ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setCategoryFilter(category);
                      setCurrentPage(1);
                    }}
                  >
                    {category}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Blog Posts */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex justify-center items-center h-64"
          >
            <div className="relative">
              {/* Harmonious loading spinner */}
              <motion.div 
                className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              ></motion.div>
                  
              {/* Subtle center dot */}
              <motion.div 
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-primary rounded-full"
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.5, 1, 0.5]
                }}
                transition={{ duration: 1.5, repeat: Infinity }}
              ></motion.div>
            </div>
          </motion.div>
        ) : error ? (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-red-500 mb-4">{error}</p>
                <Button onClick={() => fetchBlogs()}>{t("blog.retry")}</Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : blogs.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <CardContent className="text-center py-12">
                <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">{t("blog.noPosts")}</h3>
                <p className="text-muted-foreground">{t("blog.noPostsDescription")}</p>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key={`page-${currentPage}`}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="mb-12"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {blogs.map((blog, index) => (
                <motion.div
                  key={blog.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  whileHover={{ 
                    y: -15,
                    transition: { duration: 0.3 }
                  }}
                  className="h-full"
                >
                  <Card className="h-full flex flex-col overflow-hidden rounded-2xl border-border shadow-xl hover:shadow-2xl transition-all duration-300 group bg-card">
                    {blog.imageUrl && (
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={blog.imageUrl}
                          alt={blog.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = "/Images/default-blog-image.jpg";
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                        {blog.category && (
                          <Badge 
                            variant="default" 
                            className="absolute top-4 left-4 bg-primary/80 text-primary-foreground backdrop-blur-sm"
                          >
                            {blog.category}
                          </Badge>
                        )}
                      </div>
                    )}
                    <CardHeader className="pb-3">
                      <CardTitle className="line-clamp-2 text-xl mb-2 group-hover:text-primary transition-colors duration-300 font-bold">
                        {blog.title}
                      </CardTitle>
                      {blog.excerpt && (
                        <CardDescription className="line-clamp-3 text-gray-600">
                          {blog.excerpt}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col">
                      <div className="flex items-center text-sm text-muted-foreground mb-4">
                        <User className="h-4 w-4 mr-2" />
                        <span className="font-medium">{blog.author.name}</span>
                        <Separator orientation="vertical" className="mx-2 h-4" />
                        <Calendar className="h-4 w-4 mr-2" />
                        <span>
                          {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString(i18n.language === 'vi' ? 'vi-VN' : 'en-US')}
                        </span>
                      </div>
                      
                      {/* Interaction buttons */}
                      <div className="flex gap-2 mb-4">
                        <Button 
                          variant={likedPosts[blog.id] ? "default" : "outline"} 
                          size="sm"
                          className={`flex-1 transition-all duration-300 shadow-md hover:shadow-lg ${
                            likedPosts[blog.id] 
                              ? "bg-red-500 hover:bg-red-600 text-white" 
                              : "hover:bg-red-500 hover:text-white"
                          }`}
                          onClick={() => toggleLike(blog.id)}
                        >
                          <Heart className={`h-4 w-4 mr-2 ${likedPosts[blog.id] ? 'fill-current text-white' : ''}`} />
                          {likedPosts[blog.id] || 0}
                        </Button>
                        <Button 
                          variant={bookmarkedPosts.includes(blog.id) ? "default" : "outline"} 
                          size="sm"
                          className={`flex-1 transition-all duration-300 shadow-md hover:shadow-lg ${
                            bookmarkedPosts.includes(blog.id) 
                              ? "bg-blue-500 hover:bg-blue-600 text-white" 
                              : "hover:bg-blue-500 hover:text-white"
                          }`}
                          onClick={() => toggleBookmark(blog.id)}
                        >
                          <Bookmark className={`h-4 w-4 mr-2 ${bookmarkedPosts.includes(blog.id) ? 'fill-current text-white' : ''}`} />
                          {t("blog.bookmark")}
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="flex-1 transition-all duration-300 shadow-md hover:shadow-lg hover:bg-green-500 hover:text-white"
                        >
                          <Share2 className="h-4 w-4 mr-2" />
                          {t("blog.share")}
                        </Button>
                      </div>
                      
                      <div className="mt-auto">
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button asChild className="w-full group/blog-button bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300">
                            <Link to={`/blog/${blog.slug}`}>
                              {t("blog.readMore")}
                              <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover/blog-button:translate-x-1" />
                            </Link>
                          </Button>
                        </motion.div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading spinner for infinite scroll */}
      {loading && (
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      )}
      
      {/* Pagination with enhanced animation */}
      {totalPages > 1 && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center items-center gap-2 mt-8 flex-wrap"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="transition-all duration-300 hover:scale-105"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <motion.div
              key={page}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                variant={page === currentPage ? "default" : "outline"}
                size="sm"
                onClick={() => handlePageChange(page)}
                className={`transition-all duration-300 ${
                  page === currentPage 
                    ? 'scale-110 shadow-lg' 
                    : 'hover:scale-105'
                }`}
              >
                {page}
              </Button>
            </motion.div>
          ))}
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="transition-all duration-300 hover:scale-105"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </motion.div>
      )}
    </div>
  );
}