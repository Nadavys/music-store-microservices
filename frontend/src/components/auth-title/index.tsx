import HeadphonesOutlined from "@mui/icons-material/HeadphonesOutlined";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export const AuthTitle = () => (
  <Box display="flex" flexDirection="column" alignItems="center" gap={1} mb={1}>
    <HeadphonesOutlined color="primary" sx={{ fontSize: 48 }} />
    <Typography variant="h5" fontWeight={700} textAlign="center">
      Music Store Platform Demo
    </Typography>
  </Box>
);
