import { useMutation, useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { postQueryKeys } from "../../libs/postQueryKeys";
import { api } from "../../libs/api";
import {
  Alert,
  Box,
  Button,
  ButtonGroup,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  OutlinedInput,
  Typography,
} from "@mui/material";
import { Delete as DeleteIcon, Edit as EditIcon } from "@mui/icons-material";
import PostCard from "../components/PostCard";
import { useRef, useState } from "react";
import { queryClient, useApp } from "../AppProvider";
import { toast } from "sonner";

async function fetchPost(id) {
  const res = await fetch(`${api}/posts/${id}`);
  return await res.json();
}

export default function View() {
  const { id } = useParams();
  const inputRef = useRef(null);
  const [err, setErr] = useState("");
  const { auth } = useApp();
  const [openDialog, setOpenDialog] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const {
    data: post,
    error,
    isLoading,
  } = useQuery({
    queryKey: postQueryKeys.detail(id),
    queryFn: () => fetchPost(id),
  });

  const editComment = useMutation({
    mutationFn: async (id) => {
      const token = localStorage.getItem("token");
      const content = inputRef.current.value.trim();

      if (!token) {
        throw new Error("Please login to edit this comment");
      }

      if (!content) {
        throw new Error("Content is required");
      }

      const res = await fetch(`${api}/comments/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.msg || "Unable to edit this comment");
      }
    },
    onSuccess: async () => {
      toast.success("Post edited");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: postQueryKeys.detail(id) }),
        queryClient.invalidateQueries({ queryKey: postQueryKeys.feed }),
        queryClient.invalidateQueries({ queryKey: postQueryKeys.profile }),
      ]);
      setIsEditing(false);
    },

    onError: (err) => toast.error(err.message || "Unable to edit this comment"),
  });

  const deleteComment = useMutation({
    mutationFn: async (id) => {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Please login first to delete this comment");
      }

      const res = await fetch(`${api}/comments/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.msg || "Unable to delete this comment");
      }
    },

    onSuccess: async () => {
      toast.success("Comment deleted");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: postQueryKeys.feed }),
        queryClient.invalidateQueries({ queryKey: postQueryKeys.profile }),
        queryClient.invalidateQueries({
          queryKey: postQueryKeys.detail(post.id),
        }),
      ]);
      setOpenDialog(false);
    },

    onError: (err) =>
      toast.error(err.message || "Unable to delete this comment"),
  });

  if (error) {
    return (
      <Box>
        <Typography>{error.message}</Typography>
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box>
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  const addComment = async (e) => {
    e.preventDefault();
    setErr("");

    const token = localStorage.getItem("token");
    const content = inputRef.current.value.trim();

    if (!token || !content) {
      return false;
    }

    try {
      const res = await fetch(`${api}/posts/${id}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      if (res.ok) {
        inputRef.current.value = "";
        await queryClient.invalidateQueries({
          queryKey: postQueryKeys.detail(id),
        });
        await queryClient.invalidateQueries({
          queryKey: postQueryKeys.feed,
        });
        await queryClient.invalidateQueries({
          queryKey: postQueryKeys.profile,
        });
      } else {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.msg || "Unable to comment");
      }
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <Box>
      <PostCard post={post} />

      <Box sx={{ my: 2 }}>
        <form onSubmit={addComment}>
          <OutlinedInput
            fullWidth
            placeholder="Your reply..."
            inputRef={inputRef}
          />

          {err && <Alert severity="warning">{err}</Alert>}

          <Button type="submit" sx={{ mt: 1 }} fullWidth variant="contained">
            Add Reply
          </Button>
        </form>
      </Box>

      <Box>
        {post.comments?.map((comment) => {
          return (
            <Box
              key={comment.id}
              sx={{
                border: "1px solid #66666666",
                mt: 1,
                p: 2,
                position: "relative",
              }}
            >
              <Typography sx={{ fontWeight: "bold" }}>
                {comment.user.name}
              </Typography>
              {isEditing ? (
                <form
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 5,
                    marginTop: 10,
                  }}
                >
                  <OutlinedInput
                    defaultValue={comment.content}
                    inputRef={inputRef}
                    multiline
                    disabled={editComment.isPending}
                  />

                  <ButtonGroup>
                    <Button
                      variant="text"
                      onClick={() => setIsEditing(false)}
                      disabled={editComment.isPending}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="contained"
                      onClick={() => editComment.mutate(comment.id)}
                      disabled={editComment.isPending}
                    >
                      {editComment.isPending ? "Editing..." : "Edit"}
                    </Button>
                  </ButtonGroup>
                </form>
              ) : (
                <Typography>{comment.content}</Typography>
              )}

              {comment.user.id === auth?.id && (
                <>
                  <ButtonGroup sx={{ position: "absolute", top: 2, right: 2 }}>
                    <IconButton size="sm" onClick={() => setIsEditing(true)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="sm"
                      color="error"
                      onClick={() => {
                        setOpenDialog(true);
                      }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </ButtonGroup>

                  <Dialog
                    open={openDialog}
                    onClose={() =>
                      !deleteComment.isPending && setOpenDialog(false)
                    }
                  >
                    <DialogTitle>Delete comment?</DialogTitle>
                    <DialogContent>
                      <DialogContentText>
                        Are you sure that you want to delete this comment? This
                        action cannot be undone.
                      </DialogContentText>
                    </DialogContent>

                    <DialogActions>
                      <Button
                        onClick={() => setOpenDialog(false)}
                        disabled={deleteComment.isPending}
                      >
                        Cancel
                      </Button>

                      <Button
                        onClick={() => deleteComment.mutate(comment.id)}
                        color="error"
                        disabled={deleteComment.isPending}
                        variant="contained"
                      >
                        {deleteComment.isPending ? "Deleting..." : "Delete"}
                      </Button>
                    </DialogActions>
                  </Dialog>
                </>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
