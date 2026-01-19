import { useEffect, useState } from "react";

type Status = "loading" | "redirecting" | "error";

interface TokenParams {
  access_token: string | null;
  refresh_token: string | null;
  type: string | null;
}

const DEEP_LINK_SCHEME = "myapp://resetPasswordScreen";

function parseTokensFromUrl(): TokenParams {
  const params: TokenParams = {
    access_token: null,
    refresh_token: null,
    type: null,
  };

  // Try hash first (#access_token=...&refresh_token=...&type=recovery)
  const hash = window.location.hash.substring(1);
  if (hash) {
    const hashParams = new URLSearchParams(hash);
    params.access_token = hashParams.get("access_token");
    params.refresh_token = hashParams.get("refresh_token");
    params.type = hashParams.get("type");
  }

  // Fallback to search params (?access_token=...&refresh_token=...&type=recovery)
  if (!params.access_token) {
    const searchParams = new URLSearchParams(window.location.search);
    params.access_token = searchParams.get("access_token");
    params.refresh_token = searchParams.get("refresh_token");
    params.type = searchParams.get("type");
  }

  return params;
}

function buildDeepLink(params: TokenParams): string {
  const urlParams = new URLSearchParams();
  
  if (params.access_token) {
    urlParams.set("access_token", params.access_token);
  }
  if (params.refresh_token) {
    urlParams.set("refresh_token", params.refresh_token);
  }
  if (params.type) {
    urlParams.set("type", params.type);
  }

  return `${DEEP_LINK_SCHEME}?${urlParams.toString()}`;
}

function App() {
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const params = parseTokensFromUrl();

    // Validate required params
    if (params.type !== "recovery" || !params.access_token) {
      setStatus("error");
      return;
    }

    // Build deep link and redirect
    setStatus("redirecting");
    const deepLink = buildDeepLink(params);
    
    // Small delay for UX
    const timer = setTimeout(() => {
      window.location.href = deepLink;
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  if (status === "loading") {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="redirect-card text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Verificando link...</p>
        </div>
      </main>
    );
  }

  if (status === "redirecting") {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="redirect-card text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-foreground font-medium mb-2">Redirecionando...</p>
          <p className="text-muted-foreground text-sm">Abrindo o aplicativo</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="error-card text-center">
        <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-8 h-8 text-destructive"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h1 className="text-xl font-semibold text-foreground mb-2">
          Link inválido ou expirado
        </h1>
        <p className="text-muted-foreground text-sm">
          Por favor, solicite um novo link de redefinição de senha.
        </p>
      </div>
    </main>
  );
}

export default App;
