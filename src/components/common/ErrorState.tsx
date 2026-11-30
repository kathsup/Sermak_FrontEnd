"use client";

import { Button, Stack, Typography } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutlined";

type Props = {
  message?: string;
  onRetry: () => void;
};

export default function ErrorState({
  message = "No se pudo cargar la información.",
  onRetry,
}: Props) {
  return (
    <Stack
      spacing={1.5}
      sx={{ alignItems: "center", py: 8, textAlign: "center" }}
    >
      <ErrorOutlineIcon sx={{ fontSize: 48, color: "error.main" }} />
      <Typography color="text.secondary">{message}</Typography>
      <Button variant="outlined" onClick={onRetry}>
        Reintentar
      </Button>
    </Stack>
  );
}
