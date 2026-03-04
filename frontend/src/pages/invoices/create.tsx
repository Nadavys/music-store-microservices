import { useNavigation } from "@refinedev/core";
import { Create } from "@refinedev/mui";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { useEffect, useState } from "react";
import { API_URL, TOKEN_KEY } from "../../providers/constants";

type Customer = { customer_id: number; first_name: string; last_name: string; email: string };
type Track = { track_id: number; name: string; artist: string; album: string; genre: string };

const apiFetch = (path: string) => {
  const token = localStorage.getItem(TOKEN_KEY);
  return fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  }).then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json().then((body) => (Array.isArray(body) ? body : (body?.data ?? [])));
  });
};

export const InvoicesCreate = () => {
  const { list } = useNavigation();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [trackSearch, setTrackSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedTrackIds, setSelectedTrackIds] = useState<number[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [tracksLoading, setTracksLoading] = useState(false);

  useEffect(() => {
    apiFetch("/customers").then(setCustomers).catch(console.error);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(trackSearch), 400);
    return () => clearTimeout(t);
  }, [trackSearch]);

  useEffect(() => {
    setTracksLoading(true);
    const path = debouncedSearch
      ? `/tracks?search=${encodeURIComponent(debouncedSearch)}`
      : "/tracks";
    apiFetch(path)
      .then(setTracks)
      .catch(console.error)
      .finally(() => setTracksLoading(false));
  }, [debouncedSearch]);

  const handleSave = () => {
    if (!selectedCustomer || selectedTrackIds.length === 0) return;
    const token = localStorage.getItem(TOKEN_KEY);
    setIsCreating(true);

    fetch(`${API_URL}/invoices`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        customer_id: selectedCustomer.customer_id,
        track_ids: selectedTrackIds,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(() => list("invoices"))
      .catch(console.error)
      .finally(() => setIsCreating(false));
  };

  const trackColumns: GridColDef[] = [
    { field: "name", headerName: "Track", flex: 1.5, minWidth: 150 },
    { field: "artist", headerName: "Artist", flex: 1, minWidth: 120 },
    { field: "album", headerName: "Album", flex: 1, minWidth: 120 },
    { field: "genre", headerName: "Genre", width: 130 },
  ];

  return (
    <Create
      saveButtonProps={{
        onClick: handleSave,
        disabled: !selectedCustomer || selectedTrackIds.length === 0,
        loading: isCreating,
        children: "Create",
      }}
    >
      <Box display="flex" flexDirection="column" gap={3}>
        <Autocomplete
          options={customers}
          getOptionLabel={(c) => `${c.first_name} ${c.last_name} — ${c.email}`}
          value={selectedCustomer}
          onChange={(_, value) => setSelectedCustomer(value)}
          renderInput={(params) => <TextField {...params} label="Customer" required />}
          sx={{ width: 420 }}
        />

        <Box>
          <Typography variant="subtitle1" fontWeight={500} mb={1}>
            Select Tracks{selectedTrackIds.length > 0 ? ` (${selectedTrackIds.length} selected)` : ""}
          </Typography>
          <TextField
            label="Search tracks"
            value={trackSearch}
            onChange={(e) => setTrackSearch(e.target.value)}
            size="small"
            sx={{ mb: 1.5, width: 320 }}
          />
          <Box sx={{ height: 400 }}>
            <DataGrid
              rows={tracks}
              columns={trackColumns}
              getRowId={(row) => row.track_id}
              loading={tracksLoading}
              checkboxSelection
              rowSelectionModel={selectedTrackIds}
              onRowSelectionModelChange={(model) => setSelectedTrackIds(model.map(Number))}
              pageSizeOptions={[25, 50]}
              initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
            />
          </Box>
        </Box>
      </Box>
    </Create>
  );
};
