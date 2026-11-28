import {
  Alert,
  Box,
  Button,
  colors,
  OutlinedInput,
  Typography,
} from "@mui/material";
import { Link, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { api } from "../../libs/api";
import { useApp } from "../AppProvider";
import { useState } from "react";

export default function Login() {
  const navigate = useNavigate();
  const { auth, setAuth } = useApp();
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { username: "", password: "" },
  });

  const login = async (data) => {
    try {
      const res = await fetch(`${api}/login`, {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (res.ok) {
        const { user, token } = await res.json();
        localStorage.setItem("token", token);
        setAuth(user);
        navigate("/");
      } else {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.msg || "Unable to login");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Box>
      <Typography sx={{ textAlign: "center" }} variant="h4">
        Account Login
      </Typography>

      {error && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit(login)}>
        <OutlinedInput
          sx={{ mt: 2 }}
          fullWidth
          placeholder="username"
          {...register("username", { required: "Username is required" })}
          error={errors.username}
        />

        <OutlinedInput
          type="password"
          sx={{ mt: 1 }}
          fullWidth
          placeholder="password"
          {...register("password", { required: "Password is required" })}
          error={errors.password}
        />

        <Button type="submit" sx={{ mt: 1 }} fullWidth variant="contained">
          Login
        </Button>
      </form>

      <Box sx={{ mt: 2 }}>
        <Typography sx={{ textAlign: "center" }}>
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "inherit" }}>
            Sign up
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}
