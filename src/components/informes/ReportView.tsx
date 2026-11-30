"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import EmailIcon from "@mui/icons-material/Email";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import TableChartIcon from "@mui/icons-material/TableChart";
import { api, apiDownload } from "@/lib/api";
import { formatMoney } from "@/lib/invoices";
import { formatDay } from "@/lib/reports";
import type { UnpaidReport } from "@/lib/reports";
import ErrorState from "@/components/common/ErrorState";
import ClientReportCard from "./ClientReportCard";

type Action = "pdf" | "excel" | "send";
type Notice = { message: string; severity: "success" | "error" };

export default function ReportView() {
  const [report, setReport] = useState<UnpaidReport | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState<Action | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [notice, setNotice] = useState<Notice>({
    message: "",
    severity: "success",
  });
  const [noticeOpen, setNoticeOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    api<UnpaidReport>("/reports/unpaid")
      .then((data) => {
        if (!cancelled) setReport(data);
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
    setReport(null);
    setVersion((v) => v + 1);
  }

  function notify(message: string, severity: Notice["severity"]) {
    setNotice({ message, severity });
    setNoticeOpen(true);
  }

  async function download(kind: "pdf" | "excel") {
    if (!report) return;

    const extension = kind === "pdf" ? "pdf" : "xlsx";
    setBusy(kind);
    try {
      await apiDownload(
        `/reports/unpaid/${kind}`,
        `informe-por-cobrar-${report.date}.${extension}`,
      );
    } catch (e) {
      notify(e instanceof Error ? e.message : "Ocurrió un error", "error");
    } finally {
      setBusy(null);
    }
  }

  async function send() {
    setConfirmOpen(false);
    setBusy("send");
    try {
      await api("/reports/send", { method: "POST" });
      notify("Informe enviado por correo", "success");
    } catch (e) {
      notify(e instanceof Error ? e.message : "Ocurrió un error", "error");
    } finally {
      setBusy(null);
    }
  }

  if (error) {
    return (
      <Paper>
        <ErrorState message={error} onRetry={retry} />
      </Paper>
    );
  }

  if (!report) {
    return (
      <Stack spacing={2}>
        <Skeleton variant="rounded" height={40} />
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
          }}
        >
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} variant="rounded" height={88} />
          ))}
        </Box>
        <Skeleton variant="rounded" height={200} />
      </Stack>
    );
  }

  const stats = [
    { label: "Total por cobrar", value: formatMoney(report.total) },
    { label: "De eso, vencido", value: formatMoney(report.overdueTotal) },
    { label: "Facturas", value: String(report.count) },
  ];

  return (
    <Stack spacing={2}>
      <Typography sx={{ color: "text.secondary" }}>
        Facturas pendientes de pago al {formatDay(report.date)}
      </Typography>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
        <Button
          variant="outlined"
          startIcon={<PictureAsPdfIcon />}
          disabled={busy !== null}
          onClick={() => download("pdf")}
        >
          {busy === "pdf" ? "Descargando..." : "Descargar PDF"}
        </Button>
        <Button
          variant="outlined"
          startIcon={<TableChartIcon />}
          disabled={busy !== null}
          onClick={() => download("excel")}
        >
          {busy === "excel" ? "Descargando..." : "Descargar Excel"}
        </Button>
        <Button
          variant="contained"
          startIcon={<EmailIcon />}
          disabled={busy !== null}
          onClick={() => setConfirmOpen(true)}
        >
          {busy === "send" ? "Enviando..." : "Enviar por correo ahora"}
        </Button>
      </Stack>

      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
        }}
      >
        {stats.map((stat) => (
          <Paper key={stat.label} sx={{ p: 2 }}>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {stat.label}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {stat.value}
            </Typography>
          </Paper>
        ))}
      </Box>

      {report.count === 0 ? (
        <Alert severity="success">
          Todo al día: no hay facturas pendientes de pago.
        </Alert>
      ) : (
        report.clients.map((client) => (
          <ClientReportCard key={client.clientId} client={client} />
        ))
      )}

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Enviar informe por correo</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Se enviará el informe de hoy a los correos de Sermak.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={send}>
            Enviar
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={noticeOpen}
        autoHideDuration={4000}
        onClose={() => setNoticeOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Alert
          severity={notice.severity}
          variant="filled"
          onClose={() => setNoticeOpen(false)}
        >
          {notice.message}
        </Alert>
      </Snackbar>
    </Stack>
  );
}
