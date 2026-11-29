import { Alert, Box, Button, OutlinedInput, Typography } from "@mui/material";

import { useQuery } from "@tanstack/react-query";
import { postQueryKeys } from "../../libs/postQueryKeys";
import { api } from "../../libs/api";
import PostCard from "../components/PostCard";
import { useRef, useState } from "react";
import { queryClient, useApp } from "../AppProvider";

async function fetchPosts() {
  const res = await fetch(`${api}/posts`);
  return await res.json();
}

export default function Home() {
  const inputRef = useRef(null);
  const [err, setErr] = useState(null);
  const { auth } = useApp();

  const {
    data: posts,
    error,
    isLoading,
  } = useQuery({
    queryKey: postQueryKeys.feed,
    queryFn: fetchPosts,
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

  const addPost = async (e) => {
    const token = localStorage.getItem("token");
    const content = inputRef.current.value.trim();
    e.preventDefault();
    setErr("");

    if (!token || !content) {
      return false;
    }

    try {
      const res = await fetch(`${api}/posts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      if (res.ok) {
        inputRef.current.value = "";
        await queryClient.invalidateQueries({ queryKey: postQueryKeys.feed });
        await queryClient.invalidateQueries({
          queryKey: postQueryKeys.profile,
        });
      } else {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.msg || "Unable to post");
      }
    } catch (err) {
      setErr(err.message);
    }
  };

  return (
    <Box>
      {auth && (
        <Box sx={{ my: 2 }}>
          <form onSubmit={addPost}>
            <OutlinedInput
              fullWidth
              inputRef={inputRef}
              placeholder="What's on your mind..."
              required
            />

            {err && (
              <Alert severity="warning" sx={{ mt: 1 }}>
                {err}
              </Alert>
            )}

            <Button type="submit" fullWidth sx={{ mt: 1 }} variant="contained">
              Add Post
            </Button>
          </form>
        </Box>
      )}

      {posts.map((post) => {
        return <PostCard key={post.id} post={post} />;
      })}
    </Box>
  );
}
