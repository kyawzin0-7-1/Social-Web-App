import { AppBar, IconButton, Toolbar, Typography } from "@mui/material";
import {
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
  Menu as MenuIcon,
  ArrowBack as BackIcon,
} from "@mui/icons-material";
import { useApp } from "../AppProvider";
import { useLocation, useNavigate } from "react-router";
// import { useContext } from "react";
// import { AppContext } from "../AppProvider";

export { AppBar } from "@mui/material";

export default function Header() {
  //   const { mode, setMode } = useContext(AppContext);
  const { mode, setMode, openDrawer, setOpenDrawer } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  return (
    <AppBar position="static">
      <Toolbar>
        {pathname == "/" ? (
          <IconButton
            sx={{ color: "inherit", mr: 2 }}
            onClick={() => setOpenDrawer(true)}
          >
            <MenuIcon />
          </IconButton>
        ) : (
          <IconButton
            sx={{ color: "inherit", mr: 2 }}
            onClick={() => navigate("/")}
          >
            <BackIcon />
          </IconButton>
        )}

        <Typography sx={{ flex: 1 }}>Social</Typography>

        {mode == "dark" ? (
          <IconButton
            onClick={() => setMode("light")}
            sx={{ color: "inherit" }}
          >
            <LightModeIcon />
          </IconButton>
        ) : (
          <IconButton onClick={() => setMode("dark")} sx={{ color: "inherit" }}>
            <DarkModeIcon />
          </IconButton>
        )}
      </Toolbar>
    </AppBar>
  );
}
