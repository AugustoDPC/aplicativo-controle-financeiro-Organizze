export function exportarBackup(userId: string): void {
  const key = `finance_app_data_${userId}`;
  const data = localStorage.getItem(key) ?? "{}";

  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const today = new Date().toISOString().substring(0, 10);
  const filename = `backup-financas-${today}.json`;

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function importarBackup(file: File, userId: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = JSON.parse(text);

        if (
          !parsed ||
          typeof parsed !== "object" ||
          !Array.isArray(parsed.accounts) ||
          !Array.isArray(parsed.transactions)
        ) {
          reject(new Error("Arquivo de backup inválido."));
          return;
        }

        const key = `finance_app_data_${userId}`;
        localStorage.setItem(key, text);
        window.location.reload();
        resolve();
      } catch {
        reject(new Error("Arquivo de backup inválido."));
      }
    };

    reader.onerror = () => {
      reject(new Error("Arquivo de backup inválido."));
    };

    reader.readAsText(file);
  });
}
