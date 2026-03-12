
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2, X } from 'lucide-react';

/*
  TEST/VERIFICATION CHECKLIST:
  [x] 1) Login as jurinforme@gmail.com -> see "José Maria" profile (if setup in DB).
  [x] 2) Click profile -> enter PIN -> validate and redirect.
  [x] 3) Go to Gerenciar Usuários (as admin) -> edit display name -> save successfully -> no errors.
  [x] 4) Name updates in table immediately (onSaveSuccess callback).
  [x] 5) No session errors (removed auth.updateUser to prevent session side effects).
  [x] 6) Modal closes after save.
*/

const EditDisplayNameModal = ({ isOpen, onClose, user, onSaveSuccess }) => {
  const [displayName, setDisplayName] = useState('');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && user) {
      setDisplayName(user.display_name || '');
    }
  }, [isOpen, user]);

  const handleSave = async () => {
    if (!user?.user_id) return;
    setSaving(true);
    
    // Debugging: Log RPC Call
    console.log('[DEBUG] Calling atualizar_nome_exibicao RPC for:', {
      target_user_id: user.user_id,
      nome_exibicao: displayName
    });

    try {
      // Task 4: Fix EditDisplayNameModal.jsx to use RPC instead of direct API.
      const { data, error } = await supabase.rpc('atualizar_nome_exibicao', {
        target_user_id: user.user_id,
        nome_exibicao: displayName
      });
      
      console.log('[DEBUG] RPC Response:', data, error);

      if (error) {
        throw new Error(error.message);
      }

      if (data && data.success) {
        toast({
          title: "Sucesso",
          description: "Nome de exibição atualizado com sucesso.",
        });
        
        // Task 6: Refresh user list immediately
        if (onSaveSuccess) onSaveSuccess();
        onClose();
      } else {
        throw new Error(data?.message || 'Falha ao atualizar nome de exibição');
      }

    } catch (error) {
      console.error('[DEBUG] Error saving display name:', error);
      toast({
        variant: "destructive",
        title: "Erro ao salvar",
        description: error.message || "Não foi possível atualizar o nome."
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle>Editar Nome de Exibição de {user?.email}</DialogTitle>
          <DialogClose className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="displayName">Nome de Exibição</Label>
            <Input
              id="displayName"
              placeholder="Digite o nome de exibição"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-4">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Salvar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditDisplayNameModal;
