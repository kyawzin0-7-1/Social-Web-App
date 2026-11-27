import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import { createTheme, CssBaseline, ThemeProvider } from "@mui/material";
import { createContext, useContext, useState } from "react";
import AppRouter from "./AppRouter.jsx";

const AppContext = createContext();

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
      <ThemeProvider theme={theme}>
        <AppRouter />
        <CssBaseline />
      </ThemeProvider>
    </AppContext.Provider>
  );
}

export const useApp = () => {
  return useContext(AppContext);
};
