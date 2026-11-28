import {
  Box,
  Chip,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { formatMoney, statusColors, statusLabels } from "@/lib/invoices";
import { formatDay } from "@/lib/reports";
import type { ClientReport, UnpaidInvoice } from "@/lib/reports";

function StatusChip({ invoice }: { invoice: UnpaidInvoice }) {
  const label =
    invoice.status === "VENCIDA"
      ? `${statusLabels.VENCIDA} (${invoice.daysLate} d)`
      : statusLabels[invoice.status];

  return (
    <Chip label={label} color={statusColors[invoice.status]} size="small" />
  );
}

export default function ClientReportCard({ client }: { client: ClientReport }) {
  return (
    <Paper sx={{ p: 2 }}>
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", alignItems: "center", mb: 1 }}
      >
        <Typography variant="h6" sx={{ fontWeight: 500 }}>
          {client.clientName}
        </Typography>
        <Typography sx={{ fontWeight: 700 }}>
          {formatMoney(client.total)}
        </Typography>
      </Stack>

      {/* Tabla en pantallas medianas o más grandes */}
      <Box sx={{ display: { xs: "none", md: "block" } }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>N°</TableCell>
              <TableCell>Concepto</TableCell>
              <TableCell>Día de pago</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell align="right">Monto</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {client.invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell>{invoice.number}</TableCell>
                <TableCell>{invoice.concept}</TableCell>
                <TableCell>{formatDay(invoice.dueDate)}</TableCell>
                <TableCell>
                  <StatusChip invoice={invoice} />
                </TableCell>
                <TableCell align="right">
                  {formatMoney(invoice.amount)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      {/* Tarjetas en celular */}
      <Stack
        divider={<Divider />}
        spacing={1.5}
        sx={{ display: { xs: "flex", md: "none" } }}
      >
        {client.invoices.map((invoice) => (
          <Box key={invoice.id}>
            <Stack
              direction="row"
              sx={{ justifyContent: "space-between", alignItems: "center" }}
            >
              <Typography sx={{ fontWeight: 500 }}>
                N° {invoice.number}
              </Typography>
              <StatusChip invoice={invoice} />
            </Stack>
            <Typography variant="body2">{invoice.concept}</Typography>
            <Stack direction="row" sx={{ justifyContent: "space-between" }}>
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                Pago: {formatDay(invoice.dueDate)}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {formatMoney(invoice.amount)}
              </Typography>
            </Stack>
          </Box>
        ))}
      </Stack>
    </Paper>
  );
}
