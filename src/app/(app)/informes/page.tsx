import { Typography } from "@mui/material";
import ReportView from "@/components/informes/ReportView";

export const instant = false;

export default function InformesPage() {
  return (
    <>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Informes
      </Typography>
      <ReportView />
    </>
  );
}
