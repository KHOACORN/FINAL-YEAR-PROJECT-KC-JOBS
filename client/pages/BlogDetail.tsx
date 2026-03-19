import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import i18n from "@/i18n";
import { motion } from "framer-motion";
import { 
  Calendar, 
  User, 
  Clock, 
  Tag,
  ArrowLeft,
  ArrowRight,
  Share2,
  Heart,
  Bookmark,
  MessageCircle
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { blogApi } from "@/lib/api";
import type { BlogPost } from "@/lib/api";
import { toast } from "sonner";
import "./Blog.css";

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useTranslation();
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }, []);

  useEffect(() => {
    if (slug) {
      fetchBlog();
    }
  }, [slug]);

  const fetchBlog = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await blogApi.getBySlug(slug!);
      setBlog(response.blog);
    } catch (err) {
      console.error("Failed to fetch blog:", err);
      setError(t("blog.detail.loadError", "Failed to load blog post"));
      toast.error(t("blog.detail.loadError", "Failed to load blog post"));
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: blog?.title,
          text: blog?.excerpt,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success(t("blog.detail.copied"));
      }
    } catch (err) {
      toast.error(t("blog.detail.shareError"));
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-red-500 mb-4">{error || t("blog.detail.notFound")}</p>
            <Button asChild>
              <Link to="/blog">
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t("blog.backToBlog")}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        transition={{ duration: 0.3 }}
      >
        {/* Back Button */}
        <Button asChild variant="ghost" className="mb-6 group w-full sm:w-auto" size="sm">
          <Link to="/blog">
            <ArrowLeft className="h-4 w-4 mr-2 transition-transform group-hover:-translate-x-1" />
            {t("blog.backToBlog")}
          </Link>
        </Button>

        {/* Blog Header with enhanced design */}
        <header className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-4"
          >
            {blog.category && (
              <Badge variant="default" className="px-3 py-1 animate-pulse">
                {blog.category}
              </Badge>
            )}
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-1" />
              {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString(i18n.language === 'vi' ? 'vi-VN' : 'en-US')}
            </div>
            
            {blog.publishedAt && (
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                {Math.ceil(blog.content.split(' ').length / 200)} {t("blog.detail.minRead")}
              </div>
            )}
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent animate-gradient-text"
          >
            {blog.title}
          </motion.h1>
          
          {blog.excerpt && (
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-xl text-muted-foreground mb-6 italic border-l-4 border-primary pl-4 py-2 animate-fade-in-up"
            >
              {blog.excerpt}
            </motion.p>
          )}

          {/* Author info */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-muted/50 rounded-xl mb-6 animate-fade-in-up gap-4">
            <div className="flex items-center">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold mr-4 animate-pulse">
                {blog.author.name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-lg">{blog.author.name}</p>
                <p className="text-sm text-muted-foreground">
                  {t("blog.detail.author")}
                </p>
              </div>
            </div>
            
            <Button variant="outline" onClick={handleShare} className="group w-full sm:w-auto" size="sm">
              <Share2 className="h-4 w-4 mr-2 transition-transform group-hover:rotate-12" />
              {t("blog.detail.share")}
            </Button>
          </div>
        </header>

        {/* Blog Image with enhanced styling */}
        {blog.imageUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="mb-12 rounded-2xl overflow-hidden shadow-2xl border animate-fade-in-up"
          >
            <img
              src={blog.imageUrl}
              alt={blog.title}
              className="w-full h-auto object-cover transition-transform duration-700 hover:scale-105 blog-image"
              loading="lazy"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = "/Images/default-blog-image.jpg";
              }}
            />
          </motion.div>
        )}

        {/* Blog Content with enhanced styling */}
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="prose prose-lg dark:prose-invert max-w-none"
        >
          <div 
            dangerouslySetInnerHTML={{ __html: blog.content }} 
            className="blog-content space-y-4 animate-fade-in-up"
          />
        </motion.article>

        {/* Enhanced Footer */}
        <motion.footer
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-16 pt-8 border-t animate-fade-in-up"
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div className="flex items-center">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold mr-4 animate-pulse">
                {blog.author.name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold">{blog.author.name}</p>
                <p className="text-sm text-muted-foreground">
                  {t("blog.detail.author")}
                </p>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 md:gap-3 w-full sm:w-auto">
              <Button 
                variant={bookmarked ? "default" : "outline"} 
                onClick={() => setBookmarked(!bookmarked)}
                className="group transition-all flex-1 min-w-[100px] md:min-w-[120px] h-10"
                size="sm"
              >
                <Bookmark className="h-4 w-4 mr-2 transition-transform group-hover:scale-110" />
                <span className="hidden xs:inline">{bookmarked ? t("blog.detail.bookmarked") : t("blog.detail.bookmark")}</span>
                <span className="xs:hidden">{bookmarked ? t("blog.detail.bookmarked") : t("blog.detail.bookmark")}</span>
              </Button>
              
              <Button 
                variant={liked ? "default" : "outline"} 
                onClick={() => {
                  setLiked(!liked);
                  setLikesCount(liked ? likesCount - 1 : likesCount + 1);
                }}
                className="group transition-all flex items-center gap-2 flex-1 min-w-[100px] md:min-w-[120px] h-10"
                size="sm"
              >
                <Heart className={`h-4 w-4 transition-transform group-hover:scale-110 ${liked ? 'fill-current' : ''}`} />
                <span className="hidden xs:inline">{liked ? t("blog.detail.liked") : t("blog.detail.like")}</span>
                <span className="xs:hidden">{liked ? t("blog.detail.liked") : t("blog.detail.like")}</span>
                <span className="hidden sm:inline">({likesCount})</span>
              </Button>
              
              <Button variant="outline" onClick={handleShare} className="group flex-1 min-w-[100px] md:min-w-[120px] h-10" size="sm">
                <Share2 className="h-4 w-4 mr-2 transition-transform group-hover:rotate-12" />
                <span className="hidden xs:inline">{t("blog.detail.share")}</span>
                <span className="xs:hidden">{t("blog.detail.share")}</span>
              </Button>
              
              <Button asChild variant="default" className="group flex-1 min-w-[100px] md:min-w-[120px] h-10" size="sm">
                <Link to="/blog">
                  <span className="hidden xs:inline">{t("blog.backToBlog")}</span>
                  <span className="xs:hidden">{t("blog.backToBlog")}</span>
                  <ArrowRight className="h-4 w-4 ml-2 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </div>
          </div>
          
          {/* Related tags */}
          {blog.tags && blog.tags.length > 0 && (
            <div className="mt-8 pt-6 border-t">
              <h3 className="text-lg font-semibold mb-3">{t("blog.detail.tags")}:</h3>
              <div className="flex flex-wrap gap-2">
                {blog.tags.map((tag, index) => (
                  <motion.div
                    key={tag}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 + index * 0.1 }}
                  >
                    <Badge variant="secondary" className="px-3 py-1 text-sm animate-bounce-subtle">
                      #{tag}
                    </Badge>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </motion.footer>
      </motion.div>
    </div>
  );
}
