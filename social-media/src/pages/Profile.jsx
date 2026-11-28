import { Avatar, Box, Typography } from "@mui/material";
import { green, grey } from "@mui/material/colors";
import { useApp } from "../AppProvider";
import { useQuery } from "@tanstack/react-query";
import { postQueryKeys } from "../../libs/postQueryKeys";
import { api } from "../../libs/api";
import PostCard from "../components/PostCard";

async function fetchPosts() {
  const token = localStorage.getItem("token");

  if (!token) {
    return false;
  }

  const res = await fetch(`${api}/posts/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.msg || "Post not found");
  }

  return res.json();
}

export default function Profile() {
  const { auth, setAuth } = useApp();

  const {
    data: posts,
    error,
    isLoading,
  } = useQuery({
    queryKey: postQueryKeys.profile,
    queryFn: fetchPosts,
    enabled: Boolean(auth),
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
      {auth && (
        <Box>
          <Box
            sx={{
              background: grey[500],
              padding: 2,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <Avatar sx={{ width: 100, height: 100, background: green[500] }}>
              <Typography
                sx={{
                  fontSize: "300%",
                  fontWeight: "bold",
                }}
              >
                {auth?.name[0].toUpperCase()}
              </Typography>
            </Avatar>
          </Box>
          <Box sx={{ my: 2 }}>
            <Typography
              sx={{ fontSize: 21, fontWeight: "bold", textAlign: "center" }}
            >
              {auth?.name}
            </Typography>
            <Typography
              sx={{ textAlign: "center", fontSize: "0.8em", color: grey[500] }}
            >
              {auth?.bio ? auth.bio : ""}
            </Typography>
          </Box>
          <Box>
            {posts.map((post) => {
              return <PostCard key={post.id} post={post} />;
            })}
          </Box>
        </Box>
      )}
    </Box>
  );
}
