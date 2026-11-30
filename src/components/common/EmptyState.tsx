"use client";

import { ReactNode } from "react";
import { Stack, Typography } from "@mui/material";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";

type Props = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export default function EmptyState({ title, description, action }: Props) {
  return (
    <Stack
      spacing={1.5}
      sx={{ alignItems: "center", py: 8, textAlign: "center" }}
    >
      <InboxOutlinedIcon sx={{ fontSize: 48, color: "text.disabled" }} />
      <Typography variant="h6" sx={{ fontWeight: 500 }}>
        {title}
      </Typography>
      {description && (
        <Typography color="text.secondary">{description}</Typography>
      )}
      {action}
    </Stack>
  );
}
