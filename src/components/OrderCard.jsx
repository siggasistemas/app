
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Clock, CheckCircle, ChefHat } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { cn } from '@/lib/utils';

const OrderCard = ({ order, onDelete, onUpdateStatus }) => {
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getNextStatus = () => {
    switch (order.status) {
      case 'preparing':
        return 'ready';
      case 'ready':
        return 'served';
      case 'served':
        return 'paid';
      default:
        return null;
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      preparing: 'Preparando',
      ready: 'Pronto',
      served: 'Servido',
      paid: 'Pago',
      cancelled: 'Cancelado'
    };
    return labels[status] || status;
  };

  const nextStatus = getNextStatus();

  return (
    <Card className="shadow-premium transition-premium hover:shadow-premium-hover">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">Mesa {order.tableNumber}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              <Clock className="inline w-3 h-3 mr-1" />
              {formatTime(order.createdAt)}
            </p>
          </div>
          <StatusBadge status={order.status} label={getStatusLabel(order.status)} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          {order.items?.map((item, index) => (
            <div key={index} className="flex justify-between text-sm">
              <span className="text-foreground">
                {item.quantity}x {item.productName}
              </span>
              <span className="font-medium text-foreground">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        {order.notes && (
          <div className="text-sm text-muted-foreground bg-muted/30 p-2 rounded-md">
            <strong>Obs:</strong> {order.notes}
          </div>
        )}

        <div className="pt-2 border-t flex justify-between items-center">
          <span className="font-semibold text-foreground">Total:</span>
          <span className="text-lg font-bold text-primary">
            {formatCurrency(order.total)}
          </span>
        </div>

        <div className="flex gap-2">
          {nextStatus && (
            <Button
              onClick={() => onUpdateStatus(order.id, nextStatus)}
              className={cn(
                "flex-1",
                nextStatus === 'paid' && "bg-secondary hover:bg-secondary/90"
              )}
            >
              {nextStatus === 'ready' && <ChefHat className="w-4 h-4 mr-2" />}
              {nextStatus === 'served' && <CheckCircle className="w-4 h-4 mr-2" />}
              {nextStatus === 'paid' && <CheckCircle className="w-4 h-4 mr-2" />}
              {nextStatus === 'ready' && 'Marcar Pronto'}
              {nextStatus === 'served' && 'Marcar Servido'}
              {nextStatus === 'paid' && 'Finalizar Pedido'}
            </Button>
          )}
          <Button
            onClick={() => onDelete(order.id)}
            variant="destructive"
            size="icon"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderCard;
