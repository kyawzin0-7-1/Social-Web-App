import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemText,
  OutlinedInput,
  TextField,
  Typography,
} from "@mui/material";

import { Edit as EditIcon } from "@mui/icons-material";
import { useRef, useState } from "react";
import { useApp } from "../AppProvider";
import { useMutation } from "@tanstack/react-query";
import { api } from "../../libs/api";
import { toast } from "sonner";
import { useNavigate } from "react-router";

export default function Settings() {
  const { auth, setAuth } = useApp();
  const navigate = useNavigate();

  // Edit profile
  const [editingField, setEditingField] = useState(null);
  const inputRef = useRef(null);

  // Change password dialog
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // Delete account dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");

  // Update profile mutation
  const editInfo = useMutation({
    mutationFn: async ({ field, value, currentPassword }) => {
      const token = localStorage.getItem("token");
      const id = auth?.id;

      if (!token || !id) {
        throw new Error("Please login first.");
      }

      const body = {
        [field]: value,
        ...(field === "password" ? { currentPassword } : {}),
      };

      const res = await fetch(`${api}/users/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.msg || "Unable to update profile.");
      }

      return await res.json();
    },

    onSuccess: (updatedUser, variables) => {
      setAuth(updatedUser);

      if (variables.field === "password") {
        setPasswordDialogOpen(false);
        setCurrentPassword("");
        setNewPassword("");
      } else {
        setEditingField(null);
      }

      toast.success("Profile updated successfully.");
    },

    onError: (error) => {
      toast.error(error.message || "Unable to update profile.");
    },
  });

  // Delete account mutation
  const deleteAccount = useMutation({
    mutationFn: async (password) => {
      const token = localStorage.getItem("token");
      const id = auth?.id;

      if (!token || !id) {
        throw new Error("Please login first.");
      }

      const res = await fetch(`${api}/users/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.msg || "Unable to delete account.");
      }

      return await res.json();
    },

    onSuccess: (data) => {
      localStorage.removeItem("token");
      setAuth(null);

      setDeleteDialogOpen(false);
      setDeletePassword("");

      toast.success(data.msg || "Account deleted successfully.");
      navigate("/");
    },

    onError: (error) => {
      toast.error(error.message || "Unable to delete account.");
    },
  });

  // Save name, username or bio
  const saveField = (field) => {
    const value = inputRef.current?.value.trim();

    if (value === undefined) return;

    if (field !== "bio" && value.length === 0) {
      toast.error(`${field} cannot be empty.`);
      return;
    }

    editInfo.mutate({
      field,
      value,
    });
  };

  // Change password
  const handlePasswordChange = () => {
    if (!currentPassword || !newPassword.trim()) {
      toast.error("Please enter both passwords.");
      return;
    }

    editInfo.mutate({
      field: "password",
      value: newPassword,
      currentPassword,
    });
  };

  // Confirm account deletion
  const handleDeleteAccount = () => {
    if (!deletePassword) {
      toast.error("Please enter your password.");
      return;
    }

    deleteAccount.mutate(deletePassword);
  };

  if (!auth) {
    return <Typography textAlign="center">Please login first.</Typography>;
  }

  return (
    <Box>
      <Typography variant="h3" sx={{ textAlign: "center" }}>
        Settings
      </Typography>

      <List sx={{ my: 2 }}>
        {/* Name */}
        <ListItem sx={{ border: "1px solid #66666666", mb: 1 }}>
          <ListItemText primary="Name:" />

          {editingField !== "name" ? (
            <>
              <ListItemText
                primary={auth.name}
                sx={{ textAlign: "end", color: "gray" }}
              />

              <IconButton onClick={() => setEditingField("name")}>
                <EditIcon />
              </IconButton>
            </>
          ) : (
            <>
              <OutlinedInput
                defaultValue={auth.name}
                inputRef={inputRef}
                size="small"
              />

              <Button
                onClick={() => saveField("name")}
                disabled={editInfo.isPending}
              >
                Save
              </Button>
            </>
          )}
        </ListItem>

        {/* Username */}
        <ListItem sx={{ border: "1px solid #66666666", mb: 1 }}>
          <ListItemText primary="Username:" />

          {editingField !== "username" ? (
            <>
              <ListItemText
                primary={auth.username}
                sx={{ textAlign: "end", color: "gray" }}
              />

              <IconButton onClick={() => setEditingField("username")}>
                <EditIcon />
              </IconButton>
            </>
          ) : (
            <>
              <OutlinedInput
                defaultValue={auth.username}
                inputRef={inputRef}
                size="small"
              />

              <Button
                onClick={() => saveField("username")}
                disabled={editInfo.isPending}
              >
                Save
              </Button>
            </>
          )}
        </ListItem>

        {/* Bio */}
        <ListItem sx={{ border: "1px solid #66666666", mb: 1 }}>
          <ListItemText primary="Bio:" />

          {editingField !== "bio" ? (
            <>
              <ListItemText
                primary={auth.bio || ""}
                sx={{ textAlign: "end", color: "gray" }}
              />

              <IconButton onClick={() => setEditingField("bio")}>
                <EditIcon />
              </IconButton>
            </>
          ) : (
            <>
              <OutlinedInput
                defaultValue={auth.bio || ""}
                inputRef={inputRef}
                size="small"
              />

              <Button
                onClick={() => saveField("bio")}
                disabled={editInfo.isPending}
              >
                Save
              </Button>
            </>
          )}
        </ListItem>

        {/* Password */}
        <ListItem sx={{ border: "1px solid #66666666", mb: 1 }}>
          <ListItemText primary="Password:" />

          <ListItemText
            primary="••••••••"
            sx={{ textAlign: "end", color: "gray" }}
          />

          <IconButton onClick={() => setPasswordDialogOpen(true)}>
            <EditIcon />
          </IconButton>
        </ListItem>
      </List>

      {/* Change Password Dialog */}
      <Dialog
        open={passwordDialogOpen}
        onClose={() => {
          if (!editInfo.isPending) {
            setPasswordDialogOpen(false);
            setCurrentPassword("");
            setNewPassword("");
          }
        }}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Change Password</DialogTitle>

        <DialogContent>
          <TextField
            label="Current password"
            type="password"
            fullWidth
            margin="normal"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
          />

          <TextField
            label="New password"
            type="password"
            fullWidth
            margin="normal"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setPasswordDialogOpen(false);
              setCurrentPassword("");
              setNewPassword("");
            }}
            disabled={editInfo.isPending}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handlePasswordChange}
            disabled={editInfo.isPending}
          >
            {editInfo.isPending ? "Updating..." : "Confirm"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Logout */}
      <Button
        variant="contained"
        fullWidth
        sx={{ mb: 1 }}
        onClick={() => {
          setAuth(undefined);
          localStorage.removeItem("token");
          navigate("/");
        }}
      >
        Logout
      </Button>

      {/* Delete Account Button */}
      <Button
        variant="contained"
        fullWidth
        color="error"
        onClick={() => setDeleteDialogOpen(true)}
      >
        Delete Account
      </Button>

      {/* Delete Account Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => {
          if (!deleteAccount.isPending) {
            setDeleteDialogOpen(false);
            setDeletePassword("");
          }
        }}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Delete Account?</DialogTitle>

        <DialogContent>
          <Typography color="error" sx={{ mb: 2 }}>
            This action cannot be undone. Your account, posts, comments and
            likes will be permanently deleted.
          </Typography>

          <TextField
            label="Enter your password to confirm"
            type="password"
            fullWidth
            margin="normal"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            autoComplete="current-password"
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setDeleteDialogOpen(false);
              setDeletePassword("");
            }}
            disabled={deleteAccount.isPending}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteAccount}
            disabled={deleteAccount.isPending}
          >
            {deleteAccount.isPending ? "Deleting..." : "Delete Account"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
