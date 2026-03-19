import React from 'react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

interface QuickActionButtonProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
}

export const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  icon: Icon,
  label,
  onClick
}) => {
  return (
    <Button 
      variant="outline" 
      className="h-24 flex flex-col gap-3 p-4 rounded-xl border-2 border-dashed hover:border-solid hover:shadow-md transition-all duration-300 group"
      onClick={onClick}
    >
      <Icon className="h-8 w-8 group-hover:scale-110 transition-transform" />
      <span className="text-sm font-medium text-center">{label}</span>
    </Button>
  );
};