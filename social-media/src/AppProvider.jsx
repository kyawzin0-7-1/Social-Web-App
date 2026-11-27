import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import { createTheme, CssBaseline, ThemeProvider } from "@mui/material";
import { createContext, useContext, useState } from "react";
import AppRouter from "./AppRouter.jsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const AppContext = createContext();
export const queryClient = new QueryClient();

export default function AppProvider() {
  const [mode, setMode] = useState("dark");
  const [openDrawer, setOpenDrawer] = useState(false);

  const theme = createTheme({
    palette: {
      mode,
    },
  });

  return (
    <AppContext.Provider value={{ mode, setMode, openDrawer, setOpenDrawer }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <AppRouter />
          <CssBaseline />
        </ThemeProvider>
      </QueryClientProvider>
    </AppContext.Provider>
  );
}

export const useApp = () => {
  return useContext(AppContext);
};
