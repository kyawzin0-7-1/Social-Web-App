import {
  Avatar,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import {
  Home as HomeIcon,
  Login as LoginIcon,
  PersonAdd as RegisterIcon,
  Person as ProfileIcon,
  Logout as LogoutIcon,
} from "@mui/icons-material";
import { useApp } from "../AppProvider";
import { grey } from "@mui/material/colors";
import { useNavigate } from "react-router";

export default function AppDrawer() {
  const { openDrawer, setOpenDrawer } = useApp();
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
        <Avatar sx={{ width: 100, height: 100 }}>
          <ProfileIcon sx={{ width: 50, height: 50 }} />
        </Avatar>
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
          <ListItemButton onClick={() => navigate("/")}>
            <ListItemIcon>
              <LogoutIcon />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItemButton>
        </ListItem>
      </List>
    </Drawer>
  );
}
