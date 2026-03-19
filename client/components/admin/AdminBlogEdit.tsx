import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Save, 
  ArrowLeft, 
  Image as ImageIcon,
  Eye,
  EyeOff
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useToast } from '@/components/ui/use-toast';
import { adminBlogsApi, adminMediaApi } from '@/lib/adminApi';

const blogSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  excerpt: z.string().max(500, 'Excerpt must be less than 500 characters').optional(),
  content: z.string().min(1, 'Content is required'),
  category: z.string().optional(),
  status: z.enum(['draft', 'published']),
  imageUrl: z.string().optional(),
});

type BlogFormValues = z.infer<typeof blogSchema>;

export default function AdminBlogEdit() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [initialData, setInitialData] = useState<BlogFormValues | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  
  const form = useForm<BlogFormValues>({
    resolver: zodResolver(blogSchema),
    defaultValues: {
      title: '',
      excerpt: '',
      content: '',
      category: '',
      status: 'draft',
      imageUrl: '',
    },
  });
  
  // Fetch blog data if editing existing blog
  useEffect(() => {
    if (id) {
      fetchBlog();
    }
  }, [id]);
  
  const fetchBlog = async () => {
    try {
      setLoading(true);
      const response = await adminBlogsApi.getById(id!);
      if (response.success && response.data) {
        const blog = response.data;
        form.reset({
          title: blog.title,
          excerpt: blog.excerpt || '',
          content: blog.content,
          category: blog.category || '',
          status: blog.status,
          imageUrl: blog.imageUrl || '',
        });
        setInitialData({
          title: blog.title,
          excerpt: blog.excerpt || '',
          content: blog.content,
          category: blog.category || '',
          status: blog.status,
          imageUrl: blog.imageUrl || '',
        });
        
        // Set image preview if there's an existing image
        if (blog.imageUrl) {
          setImagePreview(blog.imageUrl);
        }
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch blog data',
        variant: 'destructive',
      });
      navigate('/admin/blogs');
    } finally {
      setLoading(false);
    }
  };
  
  const onSubmit = async (data: BlogFormValues) => {
    try {
      setLoading(true);
      
      if (id) {
        // Update existing blog
        await adminBlogsApi.update(id, {
          ...data,
          imageUrl: data.imageUrl
        });
        toast({
          title: 'Success',
          description: 'Blog updated successfully',
        });
      } else {
        // Create new blog - ensure required fields are present
        await adminBlogsApi.create({
          title: data.title!,
          content: data.content!,
          excerpt: data.excerpt,
          category: data.category,
          status: data.status!,
          imageUrl: data.imageUrl
        });
        toast({
          title: 'Success',
          description: 'Blog created successfully',
        });
      }
      
      navigate('/admin/blogs');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save blog',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };
  
  const handlePreview = () => {
    setPreviewMode(!previewMode);
  };
  
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Error',
        description: 'Please select an image file',
        variant: 'destructive',
      });
      return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'Error',
        description: 'Image size must be less than 5MB',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      setUploading(true);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      
      // Upload to server
      const response = await adminMediaApi.upload(file);
      
      // Assuming the response contains the file URL directly
      // Update form with image URL
      if (response.url) {
        form.setValue('imageUrl', response.url);
        toast({
          title: 'Success',
          description: 'Image uploaded successfully',
        });
      } else {
        throw new Error(response.error || 'Upload failed');
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to upload image',
        variant: 'destructive',
      });
      setImagePreview(null);
      form.setValue('imageUrl', '');
    } finally {
      setUploading(false);
    }
  };
  
  if (loading && !initialData) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            {id ? t('admin.blogs.edit.title') : t('admin.blogs.create.title')}
          </h1>
          <p className="text-muted-foreground">
            {id ? t('admin.blogs.edit.subtitle') : t('admin.blogs.create.subtitle')}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => navigate('/admin/blogs')}
            disabled={loading}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('admin.blogs.edit.back')}
          </Button>
          <Button
            variant="outline"
            onClick={handlePreview}
            disabled={loading}
          >
            {previewMode ? (
              <>
                <EyeOff className="h-4 w-4 mr-2" />
                {t('admin.blogs.edit.editMode')}
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 mr-2" />
                {t('admin.blogs.edit.preview')}
              </>
            )}
          </Button>
        </div>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('admin.blogs.edit.basicInfo')}</CardTitle>
              <CardDescription>{t('admin.blogs.edit.basicInfoDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('admin.blogs.edit.titleLabel')}</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder={t('admin.blogs.edit.titlePlaceholder')} 
                        {...field} 
                        disabled={loading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="excerpt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('admin.blogs.edit.excerptLabel')}</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={t('admin.blogs.edit.excerptPlaceholder')}
                        className="resize-none"
                        {...field}
                        disabled={loading}
                      />
                    </FormControl>
                    <FormDescription>{t('admin.blogs.edit.excerptDesc')}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('admin.blogs.edit.categoryLabel')}</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder={t('admin.blogs.edit.categoryPlaceholder')} 
                          {...field} 
                          disabled={loading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('admin.blogs.edit.statusLabel')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={loading}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('admin.blogs.edit.statusPlaceholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="draft">{t('admin.blogs.edit.statusDraft')}</SelectItem>
                          <SelectItem value="published">{t('admin.blogs.edit.statusPublished')}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Image Upload */}
              <div className="space-y-2">
                <FormLabel>{t('admin.blogs.edit.imageLabel', 'Featured Image')}</FormLabel>
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={loading || uploading}
                      className="cursor-pointer"
                    />
                    {uploading && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {t('admin.blogs.edit.uploading', 'Uploading...')}
                      </p>
                    )}
                  </div>
                  {imagePreview && (
                    <div className="relative h-16 w-16 rounded-md overflow-hidden border flex-shrink-0">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
                <FormDescription>
                  {t('admin.blogs.edit.imageDesc', 'Upload a featured image for your blog post (max 5MB)')}
                </FormDescription>
                <FormField
                  control={form.control}
                  name="imageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input 
                          type="hidden" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>{t('admin.blogs.edit.content')}</CardTitle>
              <CardDescription>{t('admin.blogs.edit.contentDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('admin.blogs.edit.contentLabel')}</FormLabel>
                    <FormControl>
                      {previewMode ? (
                        <div 
                          className="prose max-w-none min-h-[300px] p-4 border rounded-md bg-muted/50"
                          dangerouslySetInnerHTML={{ __html: field.value }}
                        />
                      ) : (
                        <Textarea
                          placeholder={t('admin.blogs.edit.contentPlaceholder')}
                          className="min-h-[300px] resize-none"
                          {...field}
                          disabled={loading}
                        />
                      )}
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
          
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/admin/blogs')}
              disabled={loading}
            >
              {t('admin.blogs.edit.cancel')}
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? t('admin.blogs.edit.saving') : t('admin.blogs.edit.save')}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}