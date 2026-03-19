import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { 
  Search, 
  Edit, 
  Trash2, 
  Plus, 
  BookOpen, 
  Eye, 
  ToggleLeft, 
  ToggleRight,
  Calendar,
  User
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MobileTable, MobileCardWrapper } from '@/components/ui/mobile-table';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTouchFriendly, useResponsiveText } from '@/hooks/use-touch-friendly';
import { adminBlogsApi, adminUtils } from '@/lib/adminApi';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Blog {
  id: string;
  title: string;
  slug: string;
  status: 'draft' | 'published';
  category?: string;
  tags?: string[];
  imageUrl?: string;
  author: {
    id: string;
    name: string;
  };
  publishedAt?: string;
  createdAt: string;
  _count?: {
    comments: number;
  };
}

export default function AdminBlogs() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const touch = useTouchFriendly();
  const textStyles = useResponsiveText();
  
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchBlogs();
  }, [currentPage, statusFilter]);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params: any = {
        page: currentPage,
        limit: 10,
      };
      
      if (searchTerm && searchTerm.trim()) {
        params.search = searchTerm.trim();
      }
      
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      
      const response = await adminBlogsApi.getAll(params);
      
      setBlogs(response.blogs || []);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch blogs';
      console.error('Failed to fetch blogs:', err);
      setError(errorMessage);
      toast.error('Failed to fetch blogs');
      
      if (errorMessage.includes('401') || errorMessage.includes('token') || errorMessage.includes('Unauthorized')) {
        navigate('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchBlogs();
  };

  const handleToggleStatus = async (blogId: string, currentStatus: 'draft' | 'published') => {
    try {
      const newStatus = currentStatus === 'published' ? 'draft' : 'published';
      await adminBlogsApi.update(blogId, { status: newStatus });
      toast.success(`Blog ${newStatus === 'published' ? 'published' : 'unpublished'} successfully`);
      fetchBlogs();
    } catch (error) {
      toast.error('Failed to update blog status');
    }
  };

  const handleDeleteBlog = async (blogId: string) => {
    if (!confirm(t('admin.blogs.actions.deleteConfirm'))) return;
    
    try {
      await adminBlogsApi.delete(blogId);
      toast.success('Blog deleted successfully');
      fetchBlogs();
    } catch (error) {
      toast.error('Failed to delete blog');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'published': 'bg-green-500/20 text-green-700 border-green-500/30',
      'draft': 'bg-yellow-500/20 text-yellow-700 border-yellow-500/30',
    };
    return colors[status] || 'bg-gray-500/20 text-gray-700 border-gray-500/30';
  };

  // Mobile Blog Card Component
  const BlogMobileCard = ({ blog }: { blog: Blog }) => (
    <MobileCardWrapper>
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="h-12 w-12 rounded-lg overflow-hidden flex-shrink-0">
              {blog.imageUrl ? (
                <img 
                  src={blog.imageUrl} 
                  alt={blog.title} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const fallback = document.createElement('div');
                    fallback.className = 'w-full h-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold';
                    fallback.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-6 w-6"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>';
                    target.parentElement!.appendChild(fallback);
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">
                  <BookOpen className="h-6 w-6" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm truncate">{blog.title}</h3>
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {blog.author.name}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                <Badge variant="outline" className={cn("text-xs", getStatusColor(blog.status))}>
                  {t(`admin.blogs.filters.${blog.status}`)}
                </Badge>
                {blog.category && (
                  <Badge variant="secondary" className="text-xs">
                    {blog.category}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className={cn(touch.button, "h-9 w-9 flex-shrink-0")}>
                <Eye className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => navigate(`/admin/blogs/${blog.id}/edit`)}>
                <Edit className="h-4 w-4 mr-2" />
                {t('admin.blogs.actions.edit')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleToggleStatus(blog.id, blog.status)}>
                {blog.status === 'published' ? (
                  <>
                    <ToggleLeft className="h-4 w-4 mr-2" />
                    {t('admin.blogs.actions.unpublish')}
                  </>
                ) : (
                  <>
                    <ToggleRight className="h-4 w-4 mr-2" />
                    {t('admin.blogs.actions.publish')}
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => handleDeleteBlog(blog.id)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {t('admin.blogs.actions.delete')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Content */}
        <div className="space-y-2">
          <div className="flex items-center text-xs text-muted-foreground">
            <Calendar className="h-3 w-3 mr-1" />
            {adminUtils.formatRelativeTime(blog.createdAt)}
          </div>
          
          {blog.tags && blog.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {blog.tags.slice(0, 3).map(tag => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button 
            size="sm" 
            variant="outline" 
            className="flex-1"
            onClick={() => navigate(`/admin/blogs/${blog.id}/edit`)}
          >
            <Edit className="h-4 w-4 mr-2" />
            {t('admin.blogs.actions.edit')}
          </Button>
          <Button 
            size="sm" 
            variant={blog.status === 'published' ? "secondary" : "default"}
            className="flex-1"
            onClick={() => handleToggleStatus(blog.id, blog.status)}
          >
            {blog.status === 'published' ? (
              <>
                <ToggleLeft className="h-4 w-4 mr-2" />
                {t('admin.blogs.actions.unpublish')}
              </>
            ) : (
              <>
                <ToggleRight className="h-4 w-4 mr-2" />
                {t('admin.blogs.actions.publish')}
              </>
            )}
          </Button>
        </div>
      </div>
    </MobileCardWrapper>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t('admin.blogs.title')}</h1>
          <p className="text-muted-foreground">{t('admin.blogs.subtitle')}</p>
        </div>
        <Button onClick={() => navigate('/admin/blogs/new')}>
          <Plus className="h-4 w-4 mr-2" />
          {t('admin.blogs.addNew')}
        </Button>
      </div>

      {/* Stats and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            {t('admin.blogs.search.title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder={t('admin.blogs.search.placeholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <Button onClick={handleSearch}>{t('admin.blogs.search.button')}</Button>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder={t('admin.blogs.filters.statusPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('admin.blogs.filters.allStatus')}</SelectItem>
                  <SelectItem value="published">{t('admin.blogs.filters.published')}</SelectItem>
                  <SelectItem value="draft">{t('admin.blogs.filters.draft')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading/Error States */}
      {loading && (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      )}

      {error && (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={fetchBlogs}>{t('admin.blogs.error.retry')}</Button>
          </CardContent>
        </Card>
      )}

      {/* Blogs List */}
      {!loading && !error && (
        <>
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">
              {t('admin.blogs.listTitle', { count: blogs.length })}
            </h2>
          </div>

          {blogs.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">{t('admin.blogs.noBlogs')}</h3>
                <p className="text-muted-foreground mb-4">{t('admin.blogs.noBlogsDescription')}</p>
                <Button onClick={() => navigate('/admin/blogs/new')}>
                  <Plus className="h-4 w-4 mr-2" />
                  {t('admin.blogs.addNew')}
                </Button>
              </CardContent>
            </Card>
          ) : isMobile ? (
            <div className="space-y-4">
              {blogs.map(blog => (
                <BlogMobileCard key={blog.id} blog={blog} />
              ))}
            </div>
          ) : (
            <div className="hidden lg:block">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium">{t('admin.blogs.table.image')}</th>
                    <th className="text-left py-3 px-4 font-medium">{t('admin.blogs.table.title')}</th>
                    <th className="text-left py-3 px-4 font-medium">{t('admin.blogs.table.author')}</th>
                    <th className="text-left py-3 px-4 font-medium">{t('admin.blogs.table.status')}</th>
                    <th className="text-left py-3 px-4 font-medium">{t('admin.blogs.table.category')}</th>
                    <th className="text-left py-3 px-4 font-medium">{t('admin.blogs.table.date')}</th>
                    <th className="text-left py-3 px-4 font-medium">{t('admin.blogs.table.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {blogs.map((blog) => (
                    <tr key={blog.id} className="border-b hover:bg-muted/50">
                      <td className="py-3 px-4">
                        <div className="h-10 w-10 rounded overflow-hidden">
                          {blog.imageUrl ? (
                            <img 
                              src={blog.imageUrl} 
                              alt={blog.title} 
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                const fallback = document.createElement('div');
                                fallback.className = 'w-full h-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white';
                                fallback.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>';
                                target.parentElement!.appendChild(fallback);
                              }}
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white">
                              <BookOpen className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">{blog.title}</td>
                      <td className="py-3 px-4">{blog.author.name}</td>
                      <td className="py-3 px-4">
                        <Badge variant="outline" className={getStatusColor(blog.status)}>
                          {t(`admin.blogs.filters.${blog.status}`)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">{blog.category || '-'}</td>
                      <td className="py-3 px-4">
                        {adminUtils.formatRelativeTime(blog.createdAt)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => navigate(`/admin/blogs/${blog.id}/edit`)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant={blog.status === 'published' ? "secondary" : "default"}
                            onClick={() => handleToggleStatus(blog.id, blog.status)}
                          >
                            {blog.status === 'published' ? (
                              <ToggleLeft className="h-4 w-4" />
                            ) : (
                              <ToggleRight className="h-4 w-4" />
                            )}
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDeleteBlog(blog.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center">
              <Button
                variant="outline"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              >
                {t('admin.blogs.pagination.previous')}
              </Button>
              
              <span className="text-sm text-muted-foreground">
                {t('admin.blogs.pagination.pageInfo', { 
                  current: currentPage, 
                  total: totalPages 
                })}
              </span>
              
              <Button
                variant="outline"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              >
                {t('admin.blogs.pagination.next')}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}