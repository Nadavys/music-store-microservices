import LibraryMusicOutlined from "@mui/icons-material/LibraryMusicOutlined";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { Link } from "react-router";

export const Title = ({ collapsed }: { collapsed: boolean }) => (
  <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
    <Box display="flex" alignItems="center" gap={1} px={1}>
      <LibraryMusicOutlined color="primary" />
      {!collapsed && (
        <Typography variant="h6" color="primary" fontWeight={700} noWrap>
          Music Store
        </Typography>
      )}
    </Box>
  </Link>
);
