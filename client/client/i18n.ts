import './i18n'; // Thêm dòng này ở đầu file
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      vi: {
        translation: {
          "jobs.title": "Tìm kiếm công việc",
          "jobs.search_placeholder": "Tìm kiếm theo chức danh, kỹ năng...",
          "jobs.location_placeholder": "Địa điểm",
          "jobs.job_type": "Loại công việc",
          "jobs.advanced_filter": "Bộ lọc nâng cao",
          "jobs.no_results": "Không tìm thấy công việc nào",
          "jobs.try_different": "Hãy thử tìm kiếm với từ khóa khác hoặc điều chỉnh bộ lọc",
          "jobs.clear_filters": "Xóa bộ lọc",
        }
      },
      en: {
        translation: {
          "jobs.title": "Find Jobs",
          "jobs.search_placeholder": "Search by title, skills...",
          "jobs.location_placeholder": "Location",
          "jobs.job_type": "Job Type",
          "jobs.advanced_filter": "Advanced Filters",
          "jobs.no_results": "No jobs found",
          "jobs.try_different": "Try searching with different keywords or adjust filters",
          "jobs.clear_filters": "Clear Filters",
        }
      }
    },
    lng: 'vi',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;