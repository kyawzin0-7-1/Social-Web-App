import { AppBar, IconButton, Toolbar, Typography } from "@mui/material";
import {
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
  Menu as MenuIcon,
} from "@mui/icons-material";
import { useApp } from "../AppProvider";
// import { useContext } from "react";
// import { AppContext } from "../AppProvider";

export { AppBar } from "@mui/material";

export default function Header() {
  //   const { mode, setMode } = useContext(AppContext);
  const { mode, setMode, openDrawer, setOpenDrawer } = useApp();

  return (
    <AppBar position="static">
      <Toolbar>
        <IconButton
          sx={{ color: "inherit", mr: 2 }}
          onClick={() => setOpenDrawer(true)}
        >
          <MenuIcon />
        </IconButton>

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
