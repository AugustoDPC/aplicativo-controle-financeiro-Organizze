import React, { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DownloadCloud, UploadCloud, AlertCircle } from "lucide-react";
import { exportarBackup, importarBackup } from "@/utils/backupService";

export const GerenciadorBackup = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleExport = () => {
    exportarBackup("default_user");
  };

  const handleImportClick = () => {
    setErrorMessage(null);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setErrorMessage(null);

    try {
      await importarBackup(file, "default_user");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Erro ao importar backup.");
    } finally {
      setIsImporting(false);
      // Reset so the same file can be selected again
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Backup e restauração</CardTitle>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Exporte seus dados ou restaure a partir de um arquivo de backup JSON.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Export */}
        <div className="space-y-2">
          <h3 className="font-medium text-gray-700 dark:text-gray-200">Exportar dados</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Baixe um arquivo JSON com todos os seus dados financeiros.
          </p>
          <Button onClick={handleExport} className="flex items-center gap-2">
            <DownloadCloud className="w-4 h-4" />
            Exportar backup
          </Button>
        </div>

        <hr className="border-gray-200 dark:border-gray-700" />

        {/* Import */}
        <div className="space-y-2">
          <h3 className="font-medium text-gray-700 dark:text-gray-200">Importar backup</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Restaure seus dados a partir de um arquivo de backup JSON.
          </p>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleImportClick}
              disabled={isImporting}
              className="flex items-center gap-2"
            >
              <UploadCloud className="w-4 h-4" />
              {isImporting ? "Importando..." : "Importar backup"}
            </Button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFileChange}
          />

          {errorMessage && (
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400 text-sm mt-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <p className="text-xs text-amber-600 dark:text-amber-400 font-medium mt-1">
            A importação substitui todos os dados atuais
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
