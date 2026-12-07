import { Alert, Box, Button, OutlinedInput, Typography } from "@mui/material";
import { useForm } from "react-hook-form";
import { api } from "../../libs/api";
import { Link, useNavigate } from "react-router";
import { useState } from "react";

export default function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { name: "", username: "", bio: "", password: "" },
  });

  const create = async (data) => {
    try {
      const res = await fetch(`${api}/users`, {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        navigate("/login");
      } else {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.msg || "Unable to register");
      }
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <Box>
      <Typography sx={{ textAlign: "center" }} variant="h4">
        Registration
      </Typography>
      {error && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
      <form onSubmit={handleSubmit(create)}>
        <OutlinedInput
          sx={{ mt: 2 }}
          fullWidth
          placeholder="name"
          {...register("name", { required: "Name is required" })}
          error={errors.name}
        />
        {errors.name && (
          <Typography color="error" sx={{ fontWeight: "0.8em" }}>
            Name is required
          </Typography>
        )}

        <OutlinedInput
          sx={{ mt: 1 }}
          fullWidth
          placeholder="username"
          {...register("username", { required: "Username is required" })}
          error={errors.username}
        />
        {errors.username && (
          <Typography color="error" sx={{ fontSize: "0.8em" }}>
            Username is required
          </Typography>
        )}

        <OutlinedInput
          sx={{ mt: 1 }}
          fullWidth
          placeholder="bio(optional)"
          {...register("bio")}
        />

        <OutlinedInput
          sx={{ mt: 1 }}
          fullWidth
          type="password"
          placeholder="password"
          {...register("password", { required: "Password is required" })}
          error={errors.password}
        />
        {errors.password && (
          <Typography color="error" sx={{ fontSize: "0.8em" }}>
            Password is required
          </Typography>
        )}

        <Button type="submit" sx={{ mt: 2 }} fullWidth variant="contained">
          Sign Up
        </Button>
      </form>

      <Box sx={{ my: 2 }}>
        <Typography sx={{ textAlign: "center" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "inherit" }}>
            Login
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}
