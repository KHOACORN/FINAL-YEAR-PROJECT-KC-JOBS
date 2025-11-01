import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

// Sửa lại component ArrowLeft để nhận props
interface ArrowLeftProps {
  className?: string;
}

const ArrowLeft: React.FC<ArrowLeftProps> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="m12 19-7-7 7-7" />
    <path d="M19 12H5" />
  </svg>
);

export default function Terms() {
  const { t } = useTranslation();

  return (
    <div className="container mx-auto py-10 px-4 md:px-6">
      <div className="mb-8">
        <Link to="/">
          <Button variant="outline" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            {t("back_to_home")}
          </Button>
        </Link>
      </div>

      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">{t("terms_and_conditions")}</h1>
        
        <div className="space-y-6">
          <section>
            <h2 className="text-xl font-semibold mb-3">{t("terms.introduction")}</h2>
            <p className="text-muted-foreground">
              {t("terms.introduction_text")}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">{t("terms.user_accounts")}</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>{t("terms.account_responsibility")}</li>
              <li>{t("terms.account_accuracy")}</li>
              <li>{t("terms.account_security")}</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">{t("terms.content")}</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>{t("terms.content_responsibility")}</li>
              <li>{t("terms.content_rights")}</li>
              <li>{t("terms.content_removal")}</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">{t("terms.privacy")}</h2>
            <p className="text-muted-foreground">
              {t("terms.privacy_text")}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">{t("terms.termination")}</h2>
            <p className="text-muted-foreground">
              {t("terms.termination_text")}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">{t("terms.changes")}</h2>
            <p className="text-muted-foreground">
              {t("terms.changes_text")}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">{t("terms.contact")}</h2>
            <p className="text-muted-foreground">
              {t("terms.contact_text")}
            </p>
          </section>
        </div>

        <div className="mt-10 border-t pt-6">
          <p className="text-sm text-muted-foreground">
            {t("terms.last_updated", { date: new Date("2023-12-01") })}
          </p>
        </div>
      </div>
    </div>
  );
}