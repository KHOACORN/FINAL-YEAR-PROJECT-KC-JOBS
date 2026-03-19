import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "react-i18next";
import { useState, useMemo, useEffect } from "react";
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
import { 
  Search, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  Star, 
  Filter, 
  MessageSquare,
  BookmarkPlus,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/components/AuthProvider";
import { toast } from "sonner";

// Interface cho ứng viên thật
interface Candidate {
  id: string;
  name: string;
  title?: string;
  location?: string;
  experience?: string;
  education?: string;
  avatarUrl?: string;
  skills?: string[];
  bio?: string;
  rating?: number;
  email?: string;
  phone?: string;
}

export default function Candidates() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Fetch real candidates data
  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        
        // Fetch all candidates from the new endpoint
        const response = await fetch(`/api/candidates?search=${encodeURIComponent(searchTerm)}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          // Transform data to match component expectations
          if (data && Array.isArray(data.candidates)) {
            const transformedCandidates = data.candidates.map((candidate: any) => ({
              id: candidate.id,
              name: candidate.name,
              title: candidate.title || 'Chưa cập nhật',
              location: candidate.location || 'Chưa cập nhật',
              experience: candidate.experience || 'Chưa cập nhật',
              education: candidate.education || 'Chưa cập nhật',
              avatarUrl: candidate.avatarUrl,
              bio: candidate.bio || 'Chưa có thông tin giới thiệu',
              email: candidate.email,
              phone: candidate.phone,
              skills: candidate.skills || []
            }));
            
            setCandidates(transformedCandidates);
          } else {
            // Nếu không có candidates, set candidates là mảng rỗng
            setCandidates([]);
          }
        } else {
          throw new Error('Không thể tải danh sách ứng viên');
        }
      } catch (err: any) {
        console.error('Error fetching candidates:', err);
        setError(err.message || 'Có lỗi xảy ra khi tải dữ liệu');
        toast.error('Không thể tải danh sách ứng viên');
        // Set candidates là mảng rỗng khi có lỗi
        setCandidates([]);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchCandidates();
    } else {
      setCandidates([]);
      setLoading(false);
    }
  }, [user, searchTerm]);

  const filteredCandidates = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) {
      return candidates;
    }
    
    return candidates.filter(candidate => 
      candidate.name.toLowerCase().includes(term) ||
      (candidate.title && candidate.title.toLowerCase().includes(term)) ||
      (candidate.skills && candidate.skills.some(skill => skill.toLowerCase().includes(term)))
    );
  }, [searchTerm, candidates]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Đang tải danh sách ứng viên...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="mx-auto bg-destructive/10 rounded-full p-4 w-16 h-16 flex items-center justify-center mb-4">
            <MessageSquare className="h-8 w-8 text-destructive" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Có lỗi xảy ra</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Thử lại</Button>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background">
        <div className="container py-8">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                {t("candidates.title", "Ứng viên tài năng")}
              </h1>
              <p className="text-muted-foreground mt-2">
                {t("candidates.subtitle", "Find and connect with talented candidates")}
              </p>
            </motion.div>
            <div className="flex items-center gap-2 mt-4 md:mt-0">
              <Badge
                variant="outline"
                className="cursor-pointer bg-primary/10 border-primary/20 hover:bg-primary/20 transition-all"
                onClick={() => {}}
              >
                {t("candidates.sort_latest", "Latest")}
              </Badge>
              <Badge
                variant="outline"
                className="cursor-pointer bg-background hover:bg-primary/10 transition-all"
                onClick={() => {}}
              >
                {t("candidates.sort_rating", "High Rating")}
              </Badge>
            </div>
          </div>
          {/* Search Section */}
          <motion.div
            className="bg-card/50 backdrop-blur-sm rounded-xl p-6 mb-8 shadow-lg border border-primary/10"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Input
                  placeholder={t("candidates.search_placeholder", "Tìm kiếm ứng viên theo tên, vị trí, kỹ năng...")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 h-12 bg-background/50 border-primary/20 focus:border-primary transition-colors"
                />
                <Search className="h-5 w-5 absolute left-3 top-3.5 text-muted-foreground" />
              </div>
              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="md:w-auto h-12 border-primary/20">
                    <Filter className="h-4 w-4 mr-2" />
                    {t("candidates.advanced_filter", "Bộ lọc nâng cao")}
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>{t("candidates.advanced_filters", "Bộ lọc nâng cao")}</SheetTitle>
                    <SheetDescription>
                      {t("candidates.filter_description", "Tìm kiếm ứng viên phù hợp với yêu cầu của bạn")}
                    </SheetDescription>
                  </SheetHeader>
                  <div className="space-y-4 py-4">
                    {/* {t("candidates.advanced_filter_placeholder", "Advanced filtering features can be developed here")} */}
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                    <Button variant="outline" onClick={() => {
                      setSearchTerm("");
                      setSheetOpen(false);
                    }}>{t("candidates.reset", "Đặt lại")}</Button>
                    <Button onClick={() => setSheetOpen(false)}>{t("candidates.apply", "Áp dụng")}</Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </form>
        </motion.div>
        
        {/* Danh sách ứng viên */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCandidates.length > 0 ? (
            <>
              {filteredCandidates.map((candidate, index) => (
                <motion.div
                  key={candidate.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <Card className="overflow-hidden hover:shadow-md transition-shadow h-full border-t-4 border-t-primary/40">
                    <CardHeader className="flex flex-row items-center gap-4 pb-2">
                      <div className="h-16 w-16 rounded-full overflow-hidden bg-muted flex items-center justify-center shadow-sm">
                        {candidate.avatarUrl ? (
                          <img src={candidate.avatarUrl} alt={candidate.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-primary font-bold">
                            {candidate.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-xl hover:text-primary transition-colors">
                          <Link to={`/candidates/${candidate.id}`}>{candidate.name}</Link>
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2">
                          {candidate.title}
                          {candidate.rating && (
                            <span className="flex items-center text-amber-500">
                              <Star className="h-3 w-3 fill-current" />
                              <span className="text-xs ml-1">{candidate.rating}</span>
                            </span>
                          )}
                        </CardDescription>
                      </div>

                    </CardHeader>
                    <CardContent>
                      <div className="text-sm text-muted-foreground mb-4 line-clamp-2">{candidate.bio}</div>
                      <div className="grid grid-cols-2 gap-y-2 text-sm mb-4">
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                          {candidate.location}
                        </div>
                        <div className="flex items-center">
                          <Briefcase className="h-4 w-4 mr-2 text-muted-foreground" />
                          {candidate.experience}
                        </div>
                        <div className="flex items-center col-span-2">
                          <GraduationCap className="h-4 w-4 mr-2 text-muted-foreground" />
                          {candidate.education}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {candidate.skills && candidate.skills.map((skill, idx) => (
                          <Badge key={`${skill}-${idx}`} variant="secondary" className="bg-secondary/30">{skill}</Badge>
                        ))}
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-between border-t pt-4">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="outline" size="sm">
                            <MessageSquare className="h-4 w-4 mr-2" />
                            {t("candidates.contact", "Contact")}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{t("candidates.contact_tooltip", "Send message to candidate")}</p>
                        </TooltipContent>
                      </Tooltip>
                      <div className="flex gap-2">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <BookmarkPlus className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{t("candidates.save_tooltip", "Save profile")}</p>
                          </TooltipContent>
                        </Tooltip>
                        <Button size="sm" asChild>
                          <Link to={`/candidates/${candidate.id}`}>
                            {t("candidates.view_profile", "View profile")}
                          </Link>
                        </Button>
                      </div>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </>
          ) : (
            <div className="col-span-2 text-center py-16">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                <Briefcase className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{t("candidates.no_results", "Không tìm thấy ứng viên nào")}</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                {t("candidates.try_different", "Hãy thử tìm kiếm với từ khóa khác hoặc điều chỉnh bộ lọc")}
              </p>
              <Button className="mt-6" onClick={() => setSearchTerm("")}>
                {t("candidates.clear_filters", "Xóa bộ lọc")}
              </Button>
            </div>
          )}
        </div>
        </div>
      </div>
    </TooltipProvider>
  );
}