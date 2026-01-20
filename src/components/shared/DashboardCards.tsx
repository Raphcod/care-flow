import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'destructive';
}

const variantStyles = {
  default: 'bg-card',
  primary: 'bg-primary-light',
  success: 'bg-success-light',
  warning: 'bg-warning-light',
  destructive: 'bg-destructive-light',
};

const iconVariantStyles = {
  default: 'bg-muted text-muted-foreground',
  primary: 'bg-primary text-primary-foreground',
  success: 'bg-success text-success-foreground',
  warning: 'bg-warning text-warning-foreground',
  destructive: 'bg-destructive text-destructive-foreground',
};

export function StatCard({ title, value, subtitle, icon: Icon, trend, variant = 'default' }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'rounded-lg border border-border p-6 shadow-card transition-all hover:shadow-card-hover',
        variantStyles[variant]
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-bold text-foreground">{value}</p>
            {trend && (
              <span className={cn(
                'text-sm font-medium',
                trend.isPositive ? 'text-success' : 'text-destructive'
              )}>
                {trend.isPositive ? '+' : ''}{trend.value}%
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div className={cn(
          'flex h-12 w-12 items-center justify-center rounded-lg',
          iconVariantStyles[variant]
        )}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </motion.div>
  );
}

interface DataCardProps {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function DataCard({ title, children, actions, className }: DataCardProps) {
  return (
    <div className={cn('rounded-lg border border-border bg-card shadow-card', className)}>
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <h3 className="font-semibold text-foreground">{title}</h3>
        {actions}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

interface QuickActionProps {
  label: string;
  description: string;
  icon: LucideIcon;
  onClick: () => void;
  variant?: 'default' | 'primary';
}

export function QuickAction({ label, description, icon: Icon, onClick, variant = 'default' }: QuickActionProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-4 w-full p-4 rounded-lg border border-border transition-all text-left',
        variant === 'primary' 
          ? 'bg-primary-light hover:bg-primary hover:text-primary-foreground group'
          : 'bg-card hover:bg-muted'
      )}
    >
      <div className={cn(
        'flex h-10 w-10 items-center justify-center rounded-lg',
        variant === 'primary' 
          ? 'bg-primary text-primary-foreground group-hover:bg-primary-foreground group-hover:text-primary' 
          : 'bg-muted text-muted-foreground'
      )}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className={cn(
          'font-medium',
          variant === 'primary' ? 'group-hover:text-primary-foreground' : ''
        )}>{label}</p>
        <p className={cn(
          'text-sm text-muted-foreground',
          variant === 'primary' ? 'group-hover:text-primary-foreground/80' : ''
        )}>{description}</p>
      </div>
    </button>
  );
}
