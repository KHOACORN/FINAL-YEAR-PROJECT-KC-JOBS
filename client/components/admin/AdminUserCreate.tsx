import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { useToast } from '@/hooks/use-toast';
import { adminUsersApi } from '@/lib/adminApi';
import { toast } from 'sonner';

export default function AdminUserCreate() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast: showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'CANDIDATE' as 'ADMIN' | 'EMPLOYER' | 'CANDIDATE',
    phone: '',
    address: '',
    bio: '',
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await adminUsersApi.create(formData);
      toast.success(t('admin.users.create.success'));
      navigate('/admin/users');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create user';
      toast.error(errorMessage);
      console.error('Create user error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => navigate('/admin/users')}>
          ← {t('admin.users.create.back')}
        </Button>
        <h1 className="text-2xl font-bold">{t('admin.users.create.title')}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('admin.users.create.form_title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.users.fields.name')}</label>
                <Input
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder={t('admin.users.fields.name_placeholder')}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.users.fields.email')}</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder={t('admin.users.fields.email_placeholder')}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.users.fields.role')}</label>
                <Select value={formData.role} onValueChange={(value) => handleChange('role', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('admin.users.fields.role_placeholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">{t('admin.users.roles.admin')}</SelectItem>
                    <SelectItem value="EMPLOYER">{t('admin.users.roles.employer')}</SelectItem>
                    <SelectItem value="CANDIDATE">{t('admin.users.roles.candidate')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.users.fields.phone')}</label>
                <Input
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder={t('admin.users.fields.phone_placeholder')}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium">{t('admin.users.fields.address')}</label>
                <Input
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder={t('admin.users.fields.address_placeholder')}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium">{t('admin.users.fields.bio')}</label>
                <Textarea
                  value={formData.bio}
                  onChange={(e) => handleChange('bio', e.target.value)}
                  placeholder={t('admin.users.fields.bio_placeholder')}
                  rows={4}
                />
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <Button variant="outline" onClick={() => navigate('/admin/users')}>
                {t('admin.users.create.cancel')}
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? t('admin.users.create.creating') : t('admin.users.create.submit')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}