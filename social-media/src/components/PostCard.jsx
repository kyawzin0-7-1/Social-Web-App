import {
  Avatar,
  Box,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  IconButton,
  Typography,
} from "@mui/material";
import {
  FavoriteBorderOutlined as LikeIcon,
  ChatBubbleOutlineOutlined as CommentIcon,
} from "@mui/icons-material";

import { green } from "@mui/material/colors";
import { formatDistanceToNow } from "date-fns";
import { useNavigate } from "react-router";

export default function PostCard({ post }) {
  const navigate = useNavigate();

  return (
    <Card sx={{ mb: 2 }}>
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
    </Card>
  );
}
