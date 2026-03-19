import { useState, useEffect, ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Course, coursesApi } from '@/lib/api';
import { Search, Edit, Trash2, Plus, Upload } from 'lucide-react';

export default function AdminCourses() {
  const { t } = useTranslation();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Course>>({
    title: '',
    slug: '',
    description: '',
    level: '',
    price: 0,
    duration: '',
    image: '',
    instructor: '',
    students: 0,
    rating: 0,
    featured: false,
    status: 'active',
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const result = await coursesApi.getAll({ search });
      setCourses(result.courses);
    } catch (error) {
      toast.error('Failed to load courses');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [search]);

  const handleCreate = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: formData.title,
          slug: formData.slug,
          description: formData.description,
          level: formData.level,
          price: formData.price,
          duration: formData.duration,
          image: formData.image,
          instructor: formData.instructor,
          students: formData.students,
          rating: formData.rating,
          featured: formData.featured,
          status: formData.status,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create course');
      }

      const result = await response.json();
      setCourses([...courses, result.course]);
      setIsEditing(false);
      toast.success('Course created successfully');
    } catch (error) {
      toast.error('Failed to create course');
      console.error(error);
    }
  };

  const handleUpdate = async () => {
    if (!selectedCourse) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/courses/${selectedCourse.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: formData.title,
          slug: formData.slug,
          description: formData.description,
          level: formData.level,
          price: formData.price,
          duration: formData.duration,
          image: formData.image,
          instructor: formData.instructor,
          students: formData.students,
          rating: formData.rating,
          featured: formData.featured,
          status: formData.status,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update course');
      }

      const result = await response.json();
      const updatedCourses = courses.map(course => 
        course.id === selectedCourse.id ? result.course : course
      );
      setCourses(updatedCourses);
      setIsEditing(false);
      setSelectedCourse(null);
      toast.success('Course updated successfully');
    } catch (error) {
      toast.error('Failed to update course');
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      // Mock delete
      setCourses(courses.filter(course => course.id !== id));
      toast.success('Course deleted successfully');
    } catch (error) {
      toast.error('Failed to delete course');
      console.error(error);
    }
  };

  const handleSubmit = () => {
    if (selectedCourse) {
      handleUpdate();
    } else {
      handleCreate();
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/media/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();
      setFormData({ ...formData, image: result.file.url });
      setImagePreview(result.file.url);
      toast.success('Image uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload image');
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  const openEditDialog = (course: Course) => {
    setSelectedCourse(course);
    setFormData(course);
    setImagePreview(course.image);
    setIsEditing(true);
  };

  const openCreateDialog = () => {
    setSelectedCourse(null);
    setFormData({
      title: '',
      slug: '',
      description: '',
      level: '',
      price: 0,
      duration: '',
      image: '',
      instructor: '',
      featured: false,
      status: 'active',
    });
    setImagePreview(null);
    setIsEditing(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">{t('admin.courses.title')}</h1>
        <p className="text-muted-foreground text-sm sm:text-base">{t('admin.courses.subtitle')}</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-lg sm:text-xl">{t('admin.courses.title')}</CardTitle>
              <CardDescription className="text-xs sm:text-sm">{t('admin.courses.subtitle')}</CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <Button onClick={fetchCourses} className="w-full sm:w-auto text-sm sm:text-base">
                {t('admin.courses.refresh')}
              </Button>
              <Button onClick={openCreateDialog} className="w-full sm:w-auto text-sm sm:text-base">
                <Plus className="h-4 w-4 mr-2" />
                {t('admin.courses.add_new')}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col gap-4 mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={t('admin.courses.search.placeholder')}
                className="pl-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Courses Table */}
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
            </div>
          ) : courses.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">{t('admin.courses.no_courses')}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs sm:text-sm">{t('admin.courses.table.title')}</TableHead>
                    <TableHead className="text-xs sm:text-sm">{t('admin.courses.table.instructor')}</TableHead>
                    <TableHead className="text-xs sm:text-sm">{t('admin.courses.table.level')}</TableHead>
                    <TableHead className="text-xs sm:text-sm">{t('admin.courses.table.price')}</TableHead>
                    <TableHead className="text-xs sm:text-sm">{t('admin.courses.table.students')}</TableHead>
                    <TableHead className="text-xs sm:text-sm">{t('admin.courses.table.status')}</TableHead>
                    <TableHead className="text-right text-xs sm:text-sm">{t('admin.courses.table.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {courses.map((course) => (
                    <TableRow key={course.id}>
                      <TableCell className="font-medium text-xs sm:text-sm max-w-[150px] truncate">{course.title}</TableCell>
                      <TableCell className="text-xs sm:text-sm max-w-[100px] truncate">{course.instructor}</TableCell>
                      <TableCell className="text-xs sm:text-sm">{course.level}</TableCell>
                      <TableCell className="text-xs sm:text-sm">{course.price.toLocaleString()} VNĐ</TableCell>
                      <TableCell className="text-xs sm:text-sm">{course.students}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          course.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : course.status === 'draft' 
                              ? 'bg-yellow-100 text-yellow-800' 
                              : 'bg-gray-100 text-gray-800'
                        }`}>
                          {course.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1 sm:gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(course)}
                            className="h-8 w-8 sm:h-9 sm:w-9 p-0"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(course.id)}
                            className="h-8 w-8 sm:h-9 sm:w-9 p-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit/Create Dialog */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl">
              {selectedCourse 
                ? t('admin.courses.edit.title') 
                : t('admin.courses.create.title')}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              {selectedCourse 
                ? t('admin.courses.edit.description') 
                : t('admin.courses.create.description')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Label htmlFor="title" className="text-sm">{t('admin.courses.form.title')}</Label>
                <Input
                  id="title"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="text-sm"
                />
              </div>
              <div>
                <Label htmlFor="slug" className="text-sm">{t('admin.courses.form.slug')}</Label>
                <Input
                  id="slug"
                  value={formData.slug || ''}
                  onChange={(e) => setFormData({...formData, slug: e.target.value})}
                  className="text-sm"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="description" className="text-sm">{t('admin.courses.form.description')}</Label>
              <Textarea
                id="description"
                value={formData.description || ''}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={3}
                className="text-sm"
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="level" className="text-sm">{t('admin.courses.form.level')}</Label>
                <Select 
                  value={formData.level || ''} 
                  onValueChange={(value) => setFormData({...formData, level: value})}
                >
                  <SelectTrigger className="text-sm">
                    <SelectValue placeholder={t('admin.courses.form.level_placeholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner" className="text-sm">{t('admin.courses.levels.beginner')}</SelectItem>
                    <SelectItem value="intermediate" className="text-sm">{t('admin.courses.levels.intermediate')}</SelectItem>
                    <SelectItem value="advanced" className="text-sm">{t('admin.courses.levels.advanced')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="price" className="text-sm">{t('admin.courses.form.price')}</Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price || 0}
                  onChange={(e) => setFormData({...formData, price: parseInt(e.target.value) || 0})}
                  className="text-sm"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="duration" className="text-sm">{t('admin.courses.form.duration')}</Label>
                <Input
                  id="duration"
                  value={formData.duration || ''}
                  onChange={(e) => setFormData({...formData, duration: e.target.value})}
                  className="text-sm"
                />
              </div>
              
              <div>
                <Label htmlFor="instructor" className="text-sm">{t('admin.courses.form.instructor')}</Label>
                <Input
                  id="instructor"
                  value={formData.instructor || ''}
                  onChange={(e) => setFormData({...formData, instructor: e.target.value})}
                  className="text-sm"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="students" className="text-sm">{t('admin.courses.form.students')}</Label>
                <Input
                  id="students"
                  type="number"
                  value={formData.students || 0}
                  onChange={(e) => setFormData({...formData, students: parseInt(e.target.value) || 0})}
                  className="text-sm"
                />
              </div>
              
              <div>
                <Label htmlFor="rating" className="text-sm">{t('admin.courses.form.rating')}</Label>
                <Input
                  id="rating"
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  value={formData.rating || 0}
                  onChange={(e) => setFormData({...formData, rating: parseFloat(e.target.value) || 0})}
                  className="text-sm"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="image" className="text-sm">{t('admin.courses.form.image')}</Label>
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <div className="flex-1 w-full">
                  <Input
                    id="image"
                    value={formData.image || ''}
                    onChange={(e) => {
                      setFormData({...formData, image: e.target.value});
                      setImagePreview(e.target.value);
                    }}
                    placeholder="Enter image URL or upload a file"
                    className="text-sm mb-2"
                  />
                  <div className="mt-2">
                    <Label className="text-xs text-muted-foreground">
                      {t('admin.courses.form.image_upload')}
                    </Label>
                    <div className="mt-1 flex flex-col sm:flex-row items-start sm:items-center gap-2">
                      <label className="cursor-pointer w-full sm:w-auto">
                        <div className="flex items-center justify-center gap-2 px-3 py-2 bg-secondary rounded-md hover:bg-secondary/80 transition-colors text-sm">
                          <Upload className="h-4 w-4" />
                          {t('admin.courses.form.upload_image')}
                          <input
                            type="file"
                            className="hidden"
                            accept="image/*"
                            onChange={handleImageUpload}
                            disabled={isUploading}
                          />
                        </div>
                      </label>
                      {isUploading && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full"></div>
                          {t('admin.courses.form.uploading')}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                {imagePreview && (
                  <div className="relative">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className="w-20 h-20 object-cover rounded-md border"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview(null);
                        setFormData({...formData, image: ''});
                      }}
                      className="absolute -top-2 -right-2 bg-destructive rounded-full p-1 text-white hover:bg-destructive/80"
                      aria-label="Remove image"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="featured"
                  checked={formData.featured || false}
                  onCheckedChange={(checked) => setFormData({...formData, featured: checked})}
                />
                <Label htmlFor="featured" className="text-sm">{t('admin.courses.form.featured')}</Label>
              </div>
              
              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <Label htmlFor="status" className="text-sm whitespace-nowrap">{t('admin.courses.form.status')}</Label>
                <Select 
                  value={formData.status || 'active'} 
                  onValueChange={(value) => setFormData({...formData, status: value})}
                >
                  <SelectTrigger className="w-full sm:w-32 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active" className="text-sm">{t('admin.courses.status.active')}</SelectItem>
                    <SelectItem value="draft" className="text-sm">{t('admin.courses.status.draft')}</SelectItem>
                    <SelectItem value="archived" className="text-sm">{t('admin.courses.status.archived')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setIsEditing(false)} className="w-full sm:w-auto text-sm">
              {t('admin.courses.cancel')}
            </Button>
            <Button onClick={handleSubmit} className="w-full sm:w-auto text-sm">
              {selectedCourse 
                ? t('admin.courses.update_button') 
                : t('admin.courses.create_button')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
