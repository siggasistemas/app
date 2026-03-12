
import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const TableCard = ({ mesa, onOcupar, onLiberar, onPedir, onVerPedidos }) => {
  const isAvailable = mesa.status?.toUpperCase() === 'LIVRE' || mesa.status === 'available';
  
  const bgClass = isAvailable ? 'bg-[#ECFDF5]' : 'bg-[#FEE2E2]';
  const badgeClass = isAvailable ? 'bg-[#10B981] text-white' : 'bg-[#EF4444] text-white';
  const badgeText = isAvailable ? 'LIVRE' : 'OCUPADA';

  return (
    <Card className={`${bgClass} rounded-[2rem] shadow-sm hover:shadow-lg transition-all duration-300 h-full flex flex-col p-6 min-h-[220px] relative border-0`}>
      
      <div className="flex justify-between items-start w-full mb-2">
        <h3 className="text-[4rem] leading-none font-black text-slate-900 tracking-tighter">
          {mesa.numero}
        </h3>
        
        <div className="flex flex-col items-end gap-2">
          <span className={`px-4 py-1.5 rounded-full text-xs font-black tracking-wider uppercase ${badgeClass} shadow-sm`}>
            {badgeText}
          </span>
          
          {!isAvailable && mesa.responsavel_nome && (
            <span className="text-lg font-bold text-slate-800 text-center max-w-[140px] truncate leading-tight mt-1">
              {mesa.responsavel_nome}
            </span>
          )}

          {!isAvailable && (
            <Button 
              onClick={() => onVerPedidos(mesa)} 
              variant="outline"
              className="mt-2 h-8 rounded-full border-slate-200 text-slate-700 font-bold bg-white/80 hover:bg-white px-5 shadow-sm text-xs"
            >
              Pedidos
            </Button>
          )}
        </div>
      </div>

      <div className="mt-auto w-full pt-4">
        {isAvailable ? (
          <Button 
            onClick={() => onOcupar(mesa)} 
            className="w-full h-14 text-lg font-black rounded-2xl shadow-md border-0 bg-[#0F766E] hover:bg-[#0D9488] text-white"
          >
            Ocupar
          </Button>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <Button 
              onClick={() => onLiberar(mesa)} 
              className="w-full h-14 font-black text-base rounded-2xl bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 shadow-sm"
            >
              Liberar
            </Button>
            <Button 
              onClick={() => onPedir(mesa)} 
              className="w-full h-14 font-black text-base rounded-2xl shadow-md border-0 bg-red-500 hover:bg-red-600 text-white"
            >
              Pedir
            </Button>
          </div>
        )}
      </div>

    </Card>
  );
};

export default TableCard;
