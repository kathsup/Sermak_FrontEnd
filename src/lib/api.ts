const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Si el token venció o no sirve, se cierra la sesión y se manda al login
function handleUnauthorized() {
  sessionStorage.removeItem("token");
  window.location.href = "/login";
}

export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = sessionStorage.getItem("token");

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  // En el login un 401 significa "credenciales incorrectas", no sesión vencida
  if (response.status === 401 && path !== "/auth/login") {
    handleUnauthorized();
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      Array.isArray(data.message) ? data.message.join(", ") : data.message,
    );
  }
  return data;
}

// Descarga un archivo (PDF, Excel): hace falta el token, así que no sirve un enlace normal
export async function apiDownload(path: string, fileName: string) {
  const token = sessionStorage.getItem("token");

  const response = await fetch(`${API_URL}${path}`, {
    headers: { ...(token && { Authorization: `Bearer ${token}` }) },
  });

  if (response.status === 401) {
    handleUnauthorized();
  }
  if (!response.ok) throw new Error("No se pudo descargar el archivo");

  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
