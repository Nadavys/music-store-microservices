import { List } from "@refinedev/mui";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import CloseIcon from "@mui/icons-material/Close";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useEffect, useState } from "react";
import { API_URL, TOKEN_KEY } from "../../providers/constants";

type InvoiceLine = {
  invoice_line_id: number;
  track_id: number;
  track_name: string;
  artist: string;
  unit_price: string;
  quantity: number;
};

export const InvoicesList = () => {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalLines, setModalLines] = useState<InvoiceLine[] | null>(null);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    setLoading(true);
    setError(null);

    fetch(`${API_URL}/invoices`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((body) => setRows(Array.isArray(body) ? body : (body?.data ?? [])))
      .catch((err) => setError(String(err)))
      .finally(() => setLoading(false));
  }, []);

  const lineColumns: GridColDef[] = [
    { field: "track_name", headerName: "Track", flex: 2, minWidth: 160 },
    { field: "artist", headerName: "Artist", flex: 1.5, minWidth: 120 },
    {
      field: "unit_price",
      headerName: "Price",
      width: 90,
      valueFormatter: (value: string) => `$${parseFloat(value).toFixed(2)}`,
    },
    { field: "quantity", headerName: "Qty", width: 70 },
  ];

  const columns: GridColDef[] = [
    { field: "invoice_id", headerName: "ID", width: 80 },
    {
      field: "customer_name",
      headerName: "Customer",
      width: 180,
    },
    {
      field: "invoice_date",
      headerName: "Date",
      width: 160,
      valueFormatter: (value: string) =>
        value ? new Date(value).toLocaleDateString() : "",
    },
    { field: "billing_city", headerName: "City", width: 130 },
    { field: "billing_country", headerName: "Country", width: 130 },
    {
      field: "total",
      headerName: "Total",
      width: 100,
      valueFormatter: (value: string) =>
        value ? `$${parseFloat(value).toFixed(2)}` : "",
    },
    {
      field: "lines",
      headerName: "Items",
      width: 90,
      renderCell: (params: GridRenderCellParams) => {
        const lines: InvoiceLine[] = params.value ?? [];
        return (
          <Chip
            label={lines.length}
            size="small"
            clickable
            onClick={(e) => {
              e.stopPropagation();
              setModalLines(lines);
            }}
          />
        );
      },
    },
  ];

  return (
    <List>
      {error && <Typography color="error" mb={1}>{error}</Typography>}
      <Typography variant="caption" color="text.secondary" mb={1} display="block">
        {loading ? "Loading..." : `${rows.length} invoices`}
      </Typography>
      <Box sx={{ height: 600 }}>
        <DataGrid
          rows={rows}
          columns={columns}
          getRowId={(row) => row.invoice_id}
          loading={loading}
          pageSizeOptions={[25, 50, 100]}
          initialState={{
            pagination: { paginationModel: { pageSize: 25 } },
            sorting: { sortModel: [{ field: "invoice_id", sort: "desc" }] },
          }}
          disableRowSelectionOnClick
        />
      </Box>

      <Dialog open={!!modalLines} onClose={() => setModalLines(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          Invoice Lines ({modalLines?.length ?? 0} tracks)
          <IconButton size="small" onClick={() => setModalLines(null)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ height: 400 }}>
            <DataGrid
              rows={modalLines ?? []}
              columns={lineColumns}
              getRowId={(row) => row.invoice_line_id}
              pageSizeOptions={[10, 25]}
              initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
              disableRowSelectionOnClick
            />
          </Box>
        </DialogContent>
      </Dialog>
    </List>
  );
};
