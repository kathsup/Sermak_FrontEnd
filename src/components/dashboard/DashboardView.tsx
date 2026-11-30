"use client";

import { useEffect, useState } from "react";
import { Box, Paper, Skeleton, Stack } from "@mui/material";
import { api } from "@/lib/api";
import type { DashboardSummary } from "@/lib/dashboard";
import ErrorState from "@/components/common/ErrorState";
import DueSoonList from "./DueSoonList";
import RecentActivity from "./RecentActivity";
import StatusBreakdown from "./StatusBreakdown";
import SummaryCards from "./SummaryCards";

export default function DashboardView() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    api<DashboardSummary>("/dashboard")
      .then((data) => {
        if (!cancelled) setSummary(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });

    return () => {
      cancelled = true;
    };
  }, [version]);

  function retry() {
    setError("");
    setSummary(null);
    setVersion((v) => v + 1);
  }

  if (error) {
    return (
      <Paper>
        <ErrorState message={error} onRetry={retry} />
      </Paper>
    );
  }

  if (!summary) {
    return (
      <Stack spacing={2}>
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
          }}
        >
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} variant="rounded" height={96} />
          ))}
        </Box>
        <Skeleton variant="rounded" height={160} />
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" },
          }}
        >
          <Skeleton variant="rounded" height={240} />
          <Skeleton variant="rounded" height={240} />
        </Box>
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      <SummaryCards summary={summary} />
      <StatusBreakdown byStatus={summary.byStatus} />
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" },
        }}
      >
        <DueSoonList invoices={summary.dueSoon} />
        <RecentActivity movements={summary.recentActivity} />
      </Box>
    </Stack>
  );
}
