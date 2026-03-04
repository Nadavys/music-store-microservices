import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { List } from "@refinedev/mui";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { useEffect, useState } from "react";
import { API_URL, TOKEN_KEY } from "../../providers/constants";

export const TracksList = () => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const url = debouncedSearch
      ? `${API_URL}/tracks?search=${encodeURIComponent(debouncedSearch)}`
      : `${API_URL}/tracks`;

    setLoading(true);
    setError(null);

    fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((body) => {
        const data = Array.isArray(body) ? body : (body?.data ?? []);
        setRows(data);
      })
      .catch((err) => setError(String(err)))
      .finally(() => setLoading(false));
  }, [debouncedSearch]);

  const columns: GridColDef[] = [
    { field: "track_id", headerName: "ID", width: 70 },
    { field: "name", headerName: "Track", flex: 1.5, minWidth: 150 },
    { field: "artist", headerName: "Artist", flex: 1, minWidth: 120 },
    { field: "album", headerName: "Album", flex: 1, minWidth: 120 },
    { field: "genre", headerName: "Genre", width: 130 },
    { field: "composer", headerName: "Composer", flex: 1, minWidth: 120 },
  ];

  return (
    <List canCreate={false}>
      <Box mb={2}>
        <TextField
          label="Search tracks, artists, albums"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          sx={{ width: 340 }}
        />
      </Box>
      {error && <Typography color="error" mb={1}>{error}</Typography>}
      <Typography variant="caption" color="text.secondary" mb={1} display="block">
        {loading ? "Loading..." : `${rows.length} tracks`}
      </Typography>
      <Box sx={{ height: 600 }}>
        <DataGrid
          rows={rows}
          columns={columns}
          getRowId={(row) => row.track_id}
          loading={loading}
          pageSizeOptions={[25, 50, 100]}
          initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
          disableRowSelectionOnClick
        />
      </Box>
    </List>
  );
};
