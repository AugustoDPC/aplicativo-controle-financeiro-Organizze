import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { GerenciadorCategorias } from "@/components/configuracoes/GerenciadorCategorias";
import { GerenciadorBackup } from "@/components/configuracoes/GerenciadorBackup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Camera, LogOut, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

interface PerfilUsuario {
  name: string;
  avatar: string;
}

export default function Perfil() {
  const [perfil, setPerfil] = useState<PerfilUsuario>({
    name: "user!",
    avatar: ""
  });
  const [isEditing, setIsEditing] = useState(false);
  const [deletandoConta, setDeletandoConta] = useState(false);
  const { toast } = useToast();
  const { signOut, deleteAccount } = useAuth();

  useEffect(() => {
    // Carrega perfil salvo no localStorage.
    const perfilSalvo = localStorage.getItem('userProfile');
    if (perfilSalvo) {
      setPerfil(JSON.parse(perfilSalvo));
    }
  }, []);

  const salvarPerfil = () => {
    // Salva perfil no localStorage.
    localStorage.setItem('userProfile', JSON.stringify(perfil));
    setIsEditing(false);
    
    // Dispara evento para avisar outros componentes sobre atualização de perfil.
    window.dispatchEvent(new CustomEvent('profileUpdated', { detail: perfil }));
    
    toast({
      title: "Perfil atualizado",
      description: "Suas informações foram salvas com sucesso!",
    });
  };

  const enviarImagem = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPerfil(prev => ({
          ...prev,
          avatar: e.target?.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteAccount = async () => {
    setDeletandoConta(true);
    const { error } = await deleteAccount();
    setDeletandoConta(false);
    if (error) {
      toast({
        title: "Erro ao excluir conta",
        description: "Não foi possível excluir a conta. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Perfil</h1>
          <p className="text-gray-600">Gerencie suas informações pessoais</p>
        </div>

        <div className="max-w-2xl">
          <GerenciadorCategorias />
        </div>

        <div className="max-w-2xl">
          <GerenciadorBackup />
        </div>

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Informações Pessoais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Seção de avatar */}
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={perfil.avatar} alt={perfil.name} />
                  <AvatarFallback className="text-lg">
                    {getInitials(perfil.name)}
                  </AvatarFallback>
                </Avatar>
                {isEditing && (
                  <label className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground rounded-full p-2 cursor-pointer hover:bg-primary/90 transition-colors">
                    <Camera className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={enviarImagem}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              <div>
                <h3 className="font-medium text-lg">{perfil.name}</h3>
                <p className="text-sm text-gray-600">
                  {isEditing ? "Clique na câmera para alterar a foto" : "Sua foto de perfil"}
                </p>
              </div>
            </div>

            {/* Seção de nome */}
            <div className="space-y-2">
              <Label htmlFor="name">Nome completo</Label>
              {isEditing ? (
                <Input
                  id="name"
                  value={perfil.name}
                  onChange={(e) => setPerfil(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Digite seu nome completo"
                />
              ) : (
                <div className="p-3 bg-gray-50 rounded-md">
                  {perfil.name}
                </div>
              )}
            </div>

            {/* Botões de ação */}
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button onClick={salvarPerfil}>
                    Salvar
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancelar
                  </Button>
                </>
              ) : (
                <Button onClick={() => setIsEditing(true)}>
                  Editar Perfil
                </Button>
              )}
            </div>

            <hr className="border-gray-200" />

            {/* Ações de conta */}
            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full flex items-center gap-2 text-gray-600 hover:text-gray-900"
                onClick={signOut}
              >
                <LogOut className="w-4 h-4" />
                Sair da conta
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                    Excluir conta permanentemente
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Excluir conta permanentemente?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta ação não pode ser desfeita. Todos os seus dados — contas, transações, categorias e metas — serão excluídos permanentemente.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-red-600 hover:bg-red-700 text-white"
                      onClick={handleDeleteAccount}
                      disabled={deletandoConta}
                    >
                      {deletandoConta ? "Excluindo..." : "Sim, excluir minha conta"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>

  );
}
