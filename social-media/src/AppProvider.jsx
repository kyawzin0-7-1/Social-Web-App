import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import { createTheme, CssBaseline, ThemeProvider } from "@mui/material";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import AppRouter from "./AppRouter.jsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { api } from "../libs/api.js";
import { Toaster } from "sonner";

const AppContext = createContext();
export const queryClient = new QueryClient();

export default function AppProvider() {
  const [mode, setMode] = useState("dark");
  const [openDrawer, setOpenDrawer] = useState(false);
  const [auth, setAuth] = useState();

  const theme = useMemo(() => {
    return createTheme({
      palette: {
        mode,
      },
    });
  }, [mode]);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      fetch(`${api}/verify`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then(async (res) => {
          if (res.ok) {
            setAuth(await res.json());
          } else {
            localStorage.removeItem("token");
          }
        })
        .catch(() => localStorage.removeItem("token"));
    }
  }, []);

  return (
    <AppContext.Provider
      value={{ mode, setMode, openDrawer, setOpenDrawer, auth, setAuth }}
    >
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <AppRouter />
          <CssBaseline />
          <Toaster position="top-center" richColors />
        </ThemeProvider>
      </QueryClientProvider>
    </AppContext.Provider>
  );
}

export const useApp = () => {
  return useContext(AppContext);
};
