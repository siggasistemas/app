
import React from 'react';
import { cn } from '@/lib/utils';

const StatusBadge = ({ status, label, size = 'default', animated = true }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'good':
      case 'available':
      case 'paid':
      case 'empty':
        return {
          color: 'bg-green-500',
          glow: 'shadow-green-500/50',
          text: label || 'Disponível'
        };
      case 'low':
      case 'waiting':
      case 'ready':
        return {
          color: 'bg-yellow-500',
          glow: 'shadow-yellow-500/50',
          text: label || 'Aguardando'
        };
      case 'out':
      case 'occupied':
      case 'preparing':
        return {
          color: 'bg-red-500',
          glow: 'shadow-red-500/50',
          text: label || 'Ocupado'
        };
      case 'served':
        return {
          color: 'bg-blue-500',
          glow: 'shadow-blue-500/50',
          text: label || 'Servido'
        };
      case 'cancelled':
        return {
          color: 'bg-gray-500',
          glow: 'shadow-gray-500/50',
          text: label || 'Cancelado'
        };
      default:
        return {
          color: 'bg-gray-400',
          glow: 'shadow-gray-400/50',
          text: label || 'Desconhecido'
        };
    }
  };

  const config = getStatusConfig();
  
  const sizeClasses = {
    small: 'w-2 h-2',
    default: 'w-3 h-3',
    large: 'w-4 h-4'
  };

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <div 
          className={cn(
            'rounded-full',
            config.color,
            sizeClasses[size],
            animated && 'animate-pulse',
            config.glow,
            'shadow-lg'
          )}
        />
        <div 
          className={cn(
            'absolute inset-0 rounded-full',
            config.color,
            'opacity-40 blur-sm'
          )}
        />
      </div>
      <span className="text-sm font-medium text-foreground">
        {config.text}
      </span>
    </div>
  );
};

export default StatusBadge;
