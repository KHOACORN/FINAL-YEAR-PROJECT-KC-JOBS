import React from "react";
import { Header } from "./Header";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export const Layout: React.FC<React.PropsWithChildren> = ({ children }) => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />
      <main className="flex-1">{children}</main>
      <footer className="border-t">
        <div className="container py-10 grid gap-6 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-md bg-gradient-to-br from-primary to-accent" />
              <span className="text-lg font-extrabold tracking-tight">
                KC JOBS
              </span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground max-w-sm">
              Elevating recruiting with premium design, intelligent matching,
              and a seamless bilingual experience.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-3">{t("footer.product")}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/jobs" className="hover:text-foreground hover:underline transition-colors">
                  {t("footer.search_jobs")}
                </Link>
              </li>
              <li>
                <Link to="/post-job" className="hover:text-foreground hover:underline transition-colors">
                  {t("footer.for_employers")}
                </Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-foreground hover:underline transition-colors">
                  {t("footer.courses")}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-3">{t("footer.company")}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/home" className="hover:text-foreground hover:underline transition-colors">
                  {t("footer.about")}
                </Link>
              </li>
              <li>
                <Link to="/companies" className="hover:text-foreground hover:underline transition-colors">
                  {t("footer.careers")}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-foreground hover:underline transition-colors">
                  {t("footer.contact")}
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t">
          <div className="container py-4 text-xs text-muted-foreground">
            {t("footer.rights")}
          </div>
        </div>
      </footer>
    </div>
  );
};