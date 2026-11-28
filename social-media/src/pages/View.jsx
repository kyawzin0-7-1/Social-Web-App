import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { postQueryKeys } from "../../libs/postQueryKeys";
import { api } from "../../libs/api";
import {
  Box,
  Button,
  ButtonGroup,
  OutlinedInput,
  Typography,
} from "@mui/material";
import PostCard from "../components/PostCard";

async function fetchPost(id) {
  const res = await fetch(`${api}/posts/${id}`);
  return await res.json();
}

export default function View() {
  const { id } = useParams();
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

  return (
    <Box>
      <PostCard post={post} />

      <Box sx={{ my: 2 }}>
        <form>
          <OutlinedInput fullWidth placeholder="Your reply..." />
          <Button sx={{ mt: 1 }} fullWidth variant="contained">
            Add Reply
          </Button>
        </form>
      </Box>

      <Box>
        {post.comments?.map((comment) => {
          return (
            <Box sx={{ border: "1px solid #66666666", mt: 1, p: 2 }}>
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
