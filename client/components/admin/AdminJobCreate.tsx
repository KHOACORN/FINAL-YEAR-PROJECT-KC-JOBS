import { useState, useEffect } from 'react';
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
import { adminJobsApi, adminCompaniesApi } from '@/lib/adminApi';
import { toast } from 'sonner';

interface Company {
  id: string;
  name: string;
}

export default function AdminJobCreate() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    type: 'FULL_TIME' as 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'REMOTE',
    experienceLevel: 'ENTRY' as 'ENTRY' | 'JUNIOR' | 'MID' | 'SENIOR' | 'LEAD' | 'EXECUTIVE',
    salaryMin: '',
    salaryMax: '',
    companyId: '',
    isActive: true,
  });

  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [companiesLoading, setCompaniesLoading] = useState(true);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      setCompaniesLoading(true);
      const response = await adminCompaniesApi.getAll({ limit: 100 });
      setCompanies(response.companies || []);
    } catch (error) {
      toast.error('Failed to fetch companies');
      console.error('Fetch companies error:', error);
    } finally {
      setCompaniesLoading(false);
    }
  };

  const handleChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        ...formData,
        salaryMin: formData.salaryMin ? Number(formData.salaryMin) : undefined,
        salaryMax: formData.salaryMax ? Number(formData.salaryMax) : undefined,
        companyId: formData.companyId,
      };

      await adminJobsApi.create(data);
      toast.success(t('admin.jobs.create.success'));
      navigate('/admin/jobs');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create job';
      toast.error(errorMessage);
      console.error('Create job error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => navigate('/admin/jobs')}>
          ← {t('admin.jobs.create.back')}
        </Button>
        <h1 className="text-2xl font-bold">{t('admin.jobs.create.title')}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('admin.jobs.create.form_title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.jobs.fields.title')}</label>
                <Input
                  value={formData.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  placeholder={t('admin.jobs.fields.title_placeholder')}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.jobs.fields.company')}</label>
                <Select 
                  value={formData.companyId} 
                  onValueChange={(value) => handleChange('companyId', value)}
                  disabled={companiesLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('admin.jobs.fields.company_placeholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {companies.map(company => (
                      <SelectItem key={company.id} value={company.id}>
                        {company.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium">{t('admin.jobs.fields.description')}</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder={t('admin.jobs.fields.description_placeholder')}
                  rows={6}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.jobs.fields.location')}</label>
                <Input
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder={t('admin.jobs.fields.location_placeholder')}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.jobs.fields.type')}</label>
                <Select 
                  value={formData.type} 
                  onValueChange={(value) => handleChange('type', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('admin.jobs.fields.type_placeholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FULL_TIME">{t('admin.jobs.types.full_time')}</SelectItem>
                    <SelectItem value="PART_TIME">{t('admin.jobs.types.part_time')}</SelectItem>
                    <SelectItem value="CONTRACT">{t('admin.jobs.types.contract')}</SelectItem>
                    <SelectItem value="INTERNSHIP">{t('admin.jobs.types.intern')}</SelectItem>
                    <SelectItem value="REMOTE">{t('admin.jobs.types.remote')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.jobs.fields.experience')}</label>
                <Select 
                  value={formData.experienceLevel} 
                  onValueChange={(value) => handleChange('experienceLevel', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('admin.jobs.fields.experience_placeholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ENTRY">{t('admin.jobs.experience.entry')}</SelectItem>
                    <SelectItem value="JUNIOR">{t('admin.jobs.experience.junior')}</SelectItem>
                    <SelectItem value="MID">{t('admin.jobs.experience.mid')}</SelectItem>
                    <SelectItem value="SENIOR">{t('admin.jobs.experience.senior')}</SelectItem>
                    <SelectItem value="LEAD">{t('admin.jobs.experience.lead')}</SelectItem>
                    <SelectItem value="EXECUTIVE">{t('admin.jobs.experience.executive')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.jobs.fields.salary_min')}</label>
                <Input
                  type="number"
                  value={formData.salaryMin}
                  onChange={(e) => handleChange('salaryMin', e.target.value)}
                  placeholder={t('admin.jobs.fields.salary_min_placeholder')}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t('admin.jobs.fields.salary_max')}</label>
                <Input
                  type="number"
                  value={formData.salaryMax}
                  onChange={(e) => handleChange('salaryMax', e.target.value)}
                  placeholder={t('admin.jobs.fields.salary_max_placeholder')}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium">{t('admin.jobs.fields.status')}</label>
                <Select 
                  value={formData.isActive ? 'active' : 'inactive'} 
                  onValueChange={(value) => handleChange('isActive', value === 'active')}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('admin.jobs.fields.status_placeholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">{t('admin.jobs.status.active')}</SelectItem>
                    <SelectItem value="inactive">{t('admin.jobs.status.inactive')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <Button variant="outline" onClick={() => navigate('/admin/jobs')}>
                {t('admin.jobs.create.cancel')}
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? t('admin.jobs.create.creating') : t('admin.jobs.create.submit')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}