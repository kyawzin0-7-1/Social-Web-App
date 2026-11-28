import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { postQueryKeys } from "../../libs/postQueryKeys";
import { api } from "../../libs/api";
import {
  Alert,
  Box,
  Button,
  ButtonGroup,
  OutlinedInput,
  Typography,
} from "@mui/material";
import PostCard from "../components/PostCard";
import { useRef, useState } from "react";
import { queryClient } from "../AppProvider";

async function fetchPost(id) {
  const res = await fetch(`${api}/posts/${id}`);
  return await res.json();
}

export default function View() {
  const { id } = useParams();
  const inputRef = useRef(null);
  const [err, setErr] = useState("");

  const {
    data: post,
    error,
    isLoading,
  } = useQuery({
    queryKey: postQueryKeys.detail(id),
    queryFn: () => fetchPost(id),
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
              sx={{ border: "1px solid #66666666", mt: 1, p: 2 }}
            >
              <Typography sx={{ fontWeight: "bold" }}>
                {comment.user.name}
              </Typography>
              <Typography>{comment.content}</Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
