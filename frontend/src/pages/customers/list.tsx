import { List } from "@refinedev/mui";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { useEffect, useState } from "react";
import { API_URL, TOKEN_KEY } from "../../providers/constants";

export const CustomersList = () => {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    setLoading(true);
    setError(null);

    fetch(`${API_URL}/customers`, {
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

  const columns: GridColDef[] = [
    { field: "customer_id", headerName: "ID", width: 70 },
    { field: "first_name", headerName: "First Name", width: 130 },
    { field: "last_name", headerName: "Last Name", width: 130 },
    { field: "email", headerName: "Email", flex: 1, minWidth: 180 },
    { field: "company", headerName: "Company", flex: 1, minWidth: 150 },
    { field: "city", headerName: "City", width: 130 },
    { field: "country", headerName: "Country", width: 130 },
    { field: "phone", headerName: "Phone", width: 150 },
  ];

  return (
    <List canCreate={false}>
      {error && <Typography color="error" mb={1}>{error}</Typography>}
      <Typography variant="caption" color="text.secondary" mb={1} display="block">
        {loading ? "Loading..." : `${rows.length} customers`}
      </Typography>
      <Box sx={{ height: 600 }}>
        <DataGrid
          rows={rows}
          columns={columns}
          getRowId={(row) => row.customer_id}
          loading={loading}
          pageSizeOptions={[25, 50, 100]}
          initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
          disableRowSelectionOnClick
        />
      </Box>
    </List>
  );
};
