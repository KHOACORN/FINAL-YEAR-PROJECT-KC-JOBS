import { ReactNode } from "react";
import { Card, CardContent } from "./card";
import { cn } from "@/lib/utils";

interface MobileTableProps<T> {
  data: T[];
  renderCard: (item: T, index: number) => ReactNode;
  emptyMessage?: string;
  className?: string;
}

export function MobileTable<T>({
  data,
  renderCard,
  emptyMessage = "No data available",
  className,
}: MobileTableProps<T>) {
  if (data.length === 0) {
    return (
      <Card className="lg:hidden">
        <CardContent className="py-12 text-center text-muted-foreground">
          {emptyMessage}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn("lg:hidden space-y-3", className)}>
      {data.map((item, index) => renderCard(item, index))}
    </div>
  );
}

interface MobileCardWrapperProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}

export function MobileCardWrapper({
  children,
  onClick,
  className,
}: MobileCardWrapperProps) {
  return (
    <Card
      className={cn(
        "cursor-pointer transition-all hover:shadow-md active:scale-[0.98]",
        onClick && "touch-manipulation",
        className
      )}
      onClick={onClick}
    >
      <CardContent className="p-4">{children}</CardContent>
    </Card>
  );
}

interface MobileTableHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function MobileTableHeader({
  title,
  subtitle,
  action,
}: MobileTableHeaderProps) {
  return (
    <div className="lg:hidden flex items-start justify-between mb-4">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        {subtitle && (
          <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
        )}
      </div>
      {action && <div className="flex-shrink-0 ml-4">{action}</div>}
    </div>
  );
}
