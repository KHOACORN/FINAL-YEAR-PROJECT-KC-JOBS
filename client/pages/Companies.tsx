import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "react-i18next";
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users, Briefcase, Search, Upload, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { companiesApi } from '@/lib/api';

interface Company {
  id: string;
  name: string;
  industry?: {
    name: string;
  };
  location?: string;
  size?: string;
  founded?: number;
  logoUrl?: string;
  description?: string;
  jobCount?: number; // Changed from jobs array to jobCount
}

export default function Companies() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch companies from API
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoading(true);
        const response = await companiesApi.getAll();
        setCompanies(response.companies || []);
        setFilteredCompanies(response.companies || []);
      } catch (err) {
        console.error('Error fetching companies:', err);
        setError(t('companies.loading_error'));
        toast.error(t('companies.loading_error'));
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (!searchTerm.trim()) {
        setFilteredCompanies(companies);
        return;
      }
      const filtered = companies.filter(company => 
        company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (company.industry?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (company.location || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCompanies(filtered);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, companies]);

  if (loading) {
    return (
      <div className="container py-8 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-8">
        <div className="text-center text-red-500">
          <p>{error}</p>
          <Button onClick={() => window.location.reload()} className="mt-4">
            {t('companies.retry')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold mb-6">{t("companies.title", "Công ty hàng đầu")}</h1>
      
      {/* Tìm kiếm */}
      <div className="mb-8 flex gap-2">
        <Input
          id="company-search"
          name="search"
          placeholder={t("companies.search_placeholder", "Tìm kiếm công ty theo tên, ngành nghề...")}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
          aria-label={t('companies.search_label')}
          title={t('companies.search_label')}
        />
        <Button type="button" className="hidden md:flex">
          <Search className="h-4 w-4 mr-2" />
          {t("companies.search", "Tìm kiếm")}
        </Button>
      </div>
      
      {/* Danh sách công ty */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredCompanies.length > 0 ? (
          filteredCompanies.map((company) => (
            <Card key={company.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <div className="h-16 w-16 rounded overflow-hidden bg-muted flex items-center justify-center">
                  {company.logoUrl ? (
                    <img 
                      src={company.logoUrl} 
                      alt={company.name} 
                      className="h-full w-full object-cover" 
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-muted">
                      <Briefcase className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div>
                  <CardTitle className="text-xl">{company.name}</CardTitle>
                  <CardDescription>{company.industry?.name || t('companies.not_updated')}</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {company.description || t('companies.no_description')}
                </p>
                <div className="grid grid-cols-2 gap-y-2 text-sm">
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                    {company.location || t('companies.not_updated')}
                  </div>
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                    {company.size || t('companies.not_updated')}
                  </div>
                  <div className="flex items-center">
                    <Briefcase className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>{t('companies.jobs_count', { count: company.jobCount || 0 })}</span>
                  </div>
                  <div>
                    {t('companies.founded')}: {company.founded || t('companies.not_updated')}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between border-t pt-4">
                {company.id && (
                  <Button asChild>
                    <Link to={`/companies/${company.id}`}>
                      {t('companies.view_details')}
                    </Link>
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-2 text-center py-12">
            <p className="text-muted-foreground">{t("companies.no_results", "Không tìm thấy công ty phù hợp")}</p>
          </div>
        )}
      </div>
    </div>
  );
}