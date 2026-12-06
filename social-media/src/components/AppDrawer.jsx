import {
  Avatar,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import {
  Home as HomeIcon,
  Login as LoginIcon,
  PersonAdd as RegisterIcon,
  Person as ProfileIcon,
  Logout as LogoutIcon,
  Settings as SettingsIcon,
} from "@mui/icons-material";
import { useApp } from "../AppProvider";
import { grey } from "@mui/material/colors";
import { useNavigate } from "react-router";

export default function AppDrawer() {
  const { openDrawer, setOpenDrawer, auth, setAuth } = useApp();
  const navigate = useNavigate();

  return (
    <Drawer
      open={openDrawer}
      onClick={() => setOpenDrawer(false)}
      onClose={() => setOpenDrawer(false)}
    >
      <Box
        sx={{
          width: 240,
          height: 140,
          background: grey[500],
          display: "flex",
          flexDirection: "column",
          gap: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {!auth && (
          <Avatar sx={{ width: 100, height: 100 }}>
            <ProfileIcon sx={{ width: 50, height: 50 }} />
          </Avatar>
        )}
        {auth && (
          <Avatar sx={{ width: 100, height: 100 }}>
            <Typography sx={{ fontSize: "300%", fontWeight: "bold" }}>
              {auth.name[0].toUpperCase()}
            </Typography>
          </Avatar>
        )}
      </Box>
      <List>
        <ListItem>
          <ListItemButton onClick={() => navigate("/")}>
            <ListItemIcon>
              <HomeIcon />
            </ListItemIcon>
            <ListItemText primary="Home" />
          </ListItemButton>
        </ListItem>
      </List>

      {!auth && (
        <List>
          <ListItem>
            <ListItemButton onClick={() => navigate("/login")}>
              <ListItemIcon>
                <LoginIcon />
              </ListItemIcon>
              <ListItemText primary="Login" />
            </ListItemButton>
          </ListItem>

          <ListItem>
            <ListItemButton onClick={() => navigate("/register")}>
              <ListItemIcon>
                <RegisterIcon />
              </ListItemIcon>
              <ListItemText primary="Register" />
            </ListItemButton>
          </ListItem>
        </List>
      )}

      {auth && (
        <List>
          <ListItem>
            <ListItemButton onClick={() => navigate("/profile")}>
              <ListItemIcon>
                <ProfileIcon />
              </ListItemIcon>
              <ListItemText primary="Profile" />
            </ListItemButton>
          </ListItem>

          <ListItem>
            <ListItemButton onClick={() => navigate("/settings")}>
              <ListItemIcon>
                <SettingsIcon />
              </ListItemIcon>
              <ListItemText primary="Settings" />
            </ListItemButton>
          </ListItem>

          <ListItem>
            <ListItemButton
              onClick={() => {
                setAuth(undefined);
                localStorage.removeItem("token");
                navigate("/");
              }}
            >
              <ListItemIcon>
                <LogoutIcon />
              </ListItemIcon>
              <ListItemText primary="Logout" />
            </ListItemButton>
          </ListItem>
        </List>
      )}
    </Drawer>
  );
}
