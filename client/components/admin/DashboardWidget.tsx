import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface DashboardWidgetProps {
  title: string;
  children: React.ReactNode;
  index: number;
}

export const DashboardWidget: React.FC<DashboardWidgetProps> = ({
  title,
  children,
  index
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card className="shadow-sm hover:shadow-md transition-shadow duration-300 border-0 bg-gradient-to-br from-card to-secondary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {children}
        </CardContent>
      </Card>
    </motion.div>
  );
};