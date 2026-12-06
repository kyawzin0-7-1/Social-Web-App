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
  OutlinedInput,
  Typography,
} from "@mui/material";
import {
  FavoriteBorderOutlined as LikeIcon,
  Favorite as LikedIcon,
  ChatBubbleOutlineOutlined as CommentIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
} from "@mui/icons-material";
import { toast } from "sonner";

import { green } from "@mui/material/colors";
import { formatDistanceToNow } from "date-fns";
import { useLocation, useNavigate } from "react-router";
import { queryClient, useApp } from "../AppProvider";
import { useMutation } from "@tanstack/react-query";
import { api } from "../../libs/api";
import { postQueryKeys } from "../../libs/postQueryKeys";
import { useRef, useState } from "react";

export default function PostCard({ post }) {
  const navigate = useNavigate();
  const { auth } = useApp();
  const location = useLocation();
  const liked = post.likes?.some((like) => like.userId === auth?.id);
  const [openDialog, setOpenDialog] = useState(false);
  const canDelete = auth?.id === post.user.id;
  const [isEditing, setIsEditing] = useState(false);

  const inputRef = useRef(null);
  const editPost = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem("token");
      const content = inputRef.current.value.trim();

      if (!token) {
        throw new Error("Please login to edit this post");
      }

      if (!content) {
        throw new Error("Content is required");
      }

      const res = await fetch(`${api}/posts/${post.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.msg || "Unable to edit this post");
      }
    },
    onSuccess: async () => {
      toast.success("Post edited");
      await Promise.all([
        await queryClient.invalidateQueries({ queryKey: postQueryKeys.feed }),
        await queryClient.invalidateQueries({
          queryKey: postQueryKeys.profile,
        }),
      ]);
      setIsEditing(false);
    },

    onError: (error) => {
      toast.error(error.message || "Unable to edit this post");
    },
  });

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

  const handleLike = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      return false;
    }

    const res = await fetch(`${api}/posts/${post.id}/likes`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.ok) {
      await Promise.all[
        (queryClient.invalidateQueries({ queryKey: postQueryKeys.feed }),
        queryClient.invalidateQueries({ queryKey: postQueryKeys.profile }),
        queryClient.invalidateQueries({
          queryKey: postQueryKeys.detail(post.id),
        }))
      ];
    }
  };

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

            {isEditing ? (
              <form
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  marginTop: 10,
                }}
              >
                <OutlinedInput
                  inputRef={inputRef}
                  defaultValue={post.content}
                  multiline
                  disabled={editPost.isPending}
                />
                <ButtonGroup sx={{ gap: 2 }}>
                  <Button
                    onClick={() => {
                      setIsEditing(false);
                    }}
                    disabled={editPost.isPending}
                    variant="text"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => editPost.mutate()}
                    variant="contained"
                    disabled={editPost.isPending}
                  >
                    {editPost.isPending ? "Saving..." : "Save"}
                  </Button>
                </ButtonGroup>
              </form>
            ) : (
              <Typography
                sx={{ mt: 1 }}
                onClick={() => navigate(`/view/${post.id}`)}
              >
                {post.content}
              </Typography>
            )}
          </Box>
        </Box>
        <Box sx={{ mt: 2, display: "flex", justifyContent: "space-around" }}>
          <ButtonGroup>
            <IconButton size="sm" sx={{ color: "red" }} onClick={handleLike}>
              {liked ? <LikedIcon /> : <LikeIcon />}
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
          <ButtonGroup sx={{ position: "absolute", top: 4, right: 4 }}>
            <IconButton onClick={() => setIsEditing(true)}>
              <EditIcon />
            </IconButton>
            <IconButton
              onClick={() => {
                setOpenDialog(true);
              }}
              sx={{ color: "red" }}
            >
              <DeleteIcon />
            </IconButton>
          </ButtonGroup>

          <Dialog
            open={openDialog}
            onClose={() => !deletePost.isPending && setOpenDialog(false)}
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
