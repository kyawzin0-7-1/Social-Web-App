import { Box, Typography } from "@mui/material";

import { useQuery } from "@tanstack/react-query";
import { postQueryKeys } from "../../libs/postQueryKeys";
import { api } from "../../libs/api";
import PostCard from "../components/PostCard";

async function fetchPosts() {
  const res = await fetch(`${api}/posts`);
  return await res.json();
}

export default function Home() {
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

  return (
    <Box>
      {posts.map((post) => {
        return <PostCard key={post.id} post={post} />;
      })}
    </Box>
  );
}
