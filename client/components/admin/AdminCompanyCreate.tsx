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
import { adminCompaniesApi } from '@/lib/adminApi';
import { toast } from 'sonner';

export default function AdminCompanyCreate() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    website: '',
    description: '',
    size: '',
    founded: '',
    location: '',
    industryId: '',
  });

  const [loading, setLoading] = useState(false);

  const companySizes = [
    '1-10',
    '11-50',
    '51-200',
    '201-500',
    '501-1000',
    '1000+'
  ];

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        ...formData,
        founded: formData.founded ? Number(formData.founded) : undefined,
        industryId: formData.industryId || undefined,
      };

      await adminCompaniesApi.create(data);
      toast.success(t('admin.companies.create.success'));
      navigate('/admin/companies');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create company';
      toast.error(errorMessage);
      console.error('Create company error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => navigate('/admin/companies')}>
          ← {t('admin.companies.create.back')}
        </Button>
        <h1 className="text-2xl font-bold">{t('admin.companies.create.title')}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('admin.companies.create.form_title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.companies.fields.name')}</label>
                <Input
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder={t('admin.companies.fields.name_placeholder')}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.companies.fields.website')}</label>
                <Input
                  type="url"
                  value={formData.website}
                  onChange={(e) => handleChange('website', e.target.value)}
                  placeholder={t('admin.companies.fields.website_placeholder')}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium">{t('admin.companies.fields.description')}</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder={t('admin.companies.fields.description_placeholder')}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.companies.fields.size')}</label>
                <Select 
                  value={formData.size} 
                  onValueChange={(value) => handleChange('size', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('admin.companies.fields.size_placeholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {companySizes.map(size => (
                      <SelectItem key={size} value={size}>
                        {size} {t('admin.companies.fields.employees')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.companies.fields.founded')}</label>
                <Input
                  type="number"
                  value={formData.founded}
                  onChange={(e) => handleChange('founded', e.target.value)}
                  placeholder={t('admin.companies.fields.founded_placeholder')}
                  min="1900"
                  max={new Date().getFullYear()}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.companies.fields.location')}</label>
                <Input
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder={t('admin.companies.fields.location_placeholder')}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.companies.fields.industry')}</label>
                <Input
                  value={formData.industryId}
                  onChange={(e) => handleChange('industryId', e.target.value)}
                  placeholder={t('admin.companies.fields.industry_placeholder')}
                />
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <Button variant="outline" onClick={() => navigate('/admin/companies')}>
                {t('admin.companies.create.cancel')}
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? t('admin.companies.create.creating') : t('admin.companies.create.submit')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}