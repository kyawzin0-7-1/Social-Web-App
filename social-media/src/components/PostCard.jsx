import {
  Avatar,
  Box,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Typography,
} from "@mui/material";
import {
  FavoriteBorderOutlined as LikeIcon,
  ChatBubbleOutlineOutlined as CommentIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import { toast, Toaster } from "sonner";

import { green } from "@mui/material/colors";
import { formatDistanceToNow } from "date-fns";
import { useLocation, useNavigate } from "react-router";
import { queryClient, useApp } from "../AppProvider";
import { useMutation } from "@tanstack/react-query";
import { api } from "../../libs/api";
import { postQueryKeys } from "../../libs/postQueryKeys";
import { useState } from "react";

export default function PostCard({ post }) {
  const navigate = useNavigate();
  const { auth } = useApp();
  const location = useLocation();
  const [openDialog, setOpenDialog] = useState(false);

  const canDelete = auth?.id === post.user.id;
  const deletePost = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login to delete this post");
      }

      const res = await fetch(`${api}/posts/${post.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.msg || "Unable to delete this post");
      }
    },

    onSuccess: async () => {
      toast.success("Post deleted");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: postQueryKeys.feed }),
        queryClient.invalidateQueries({ queryKey: postQueryKeys.profile }),
      ]);
      if (location.pathname.includes("/view/")) navigate("/");
    },

    onError: (error) => {
      toast.error(error.message || "Unable to delete this post");
    },
  });

  // const handleDelete = () => {
  //   deletePost.mutate();
  // };

  return (
    <Card sx={{ mb: 2, position: "relative" }}>
      <CardContent>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Box>
            <Avatar
              sx={{
                width: 52,
                height: 52,
                borderRadius: 52,
                background: green[500],
              }}
            >
              {post.user.name[0].toUpperCase()}
            </Avatar>
          </Box>
          <Box>
            <Typography sx={{ fontWeight: "bold" }}>
              {post.user.name}
            </Typography>
            <Typography sx={{ fontSize: "0.8em", color: green[500] }}>
              {formatDistanceToNow(new Date(post.created), {
                addSuffix: true,
              })}
            </Typography>
            <Typography
              sx={{ mt: 1 }}
              onClick={() => navigate(`/view/${post.id}`)}
            >
              {post.content}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ mt: 2, display: "flex", justifyContent: "space-around" }}>
          <ButtonGroup>
            <IconButton size="sm" sx={{ color: "red" }}>
              <LikeIcon />
            </IconButton>
            <Button size="sm" variant="text">
              {post.likes ? post.likes.length : 0}
            </Button>
          </ButtonGroup>

          <ButtonGroup>
            <IconButton size="sm" sx={{ color: "grey" }}>
              <CommentIcon />
            </IconButton>
            <Button size="sm" variant="text">
              {post.comments ? post.comments.length : 0}
            </Button>
          </ButtonGroup>
        </Box>
      </CardContent>

      {canDelete && (
        <>
          <IconButton
            onClick={() => {
              setOpenDialog(true);
            }}
            sx={{ position: "absolute", top: 4, right: 4, color: "red" }}
          >
            <DeleteIcon />
          </IconButton>

          <Dialog
            open={openDialog}
            onClose={() => !deletePost.isPending && openDialog(false)}
          >
            <DialogTitle>Delete Post?</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Are you sure you want to delete this post? This action cannot be
                undone.
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button
                onClick={() => setOpenDialog(false)}
                disabled={deletePost.isPending}
              >
                Cancel
              </Button>

              <Button
                color="error"
                variant="contained"
                onClick={() => deletePost.mutate()}
                disabled={deletePost.isPending}
              >
                {deletePost.isPending ? "Deleting..." : "Delete"}
              </Button>
            </DialogActions>
          </Dialog>
        </>
      )}
    </Card>
  );
}
