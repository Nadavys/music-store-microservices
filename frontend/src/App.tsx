import { Authenticated, Refine } from "@refinedev/core";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";

import {
  ErrorComponent,
  RefineSnackbarProvider,
  ThemedLayout,
  useNotificationProvider,
} from "@refinedev/mui";

import LibraryMusicOutlined from "@mui/icons-material/LibraryMusicOutlined";
import PeopleOutlined from "@mui/icons-material/PeopleOutlined";
import ReceiptOutlined from "@mui/icons-material/ReceiptOutlined";
import CssBaseline from "@mui/material/CssBaseline";
import GlobalStyles from "@mui/material/GlobalStyles";
import routerProvider, {
  CatchAllNavigate,
  DocumentTitleHandler,
  UnsavedChangesNotifier,
} from "@refinedev/react-router";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router";
import { Header, Title } from "./components";
import { ColorModeContextProvider } from "./contexts/color-mode";
import { ForgotPassword } from "./pages/forgotPassword";
import { Login } from "./pages/login";
import { Register } from "./pages/register";
import { TracksList } from "./pages/tracks/list";
import { CustomersList } from "./pages/customers/list";
import { InvoicesList } from "./pages/invoices/list";
import { InvoicesCreate } from "./pages/invoices/create";
import { authProvider } from "./providers/auth";
import { dataProvider } from "./providers/data";

function App() {
  return (
    <BrowserRouter>
      <RefineKbarProvider>
        <ColorModeContextProvider>
          <CssBaseline />
          <GlobalStyles styles={{ html: { WebkitFontSmoothing: "auto" } }} />
          <RefineSnackbarProvider>
            <Refine
              dataProvider={dataProvider}
              notificationProvider={useNotificationProvider}
              routerProvider={routerProvider}
              authProvider={authProvider}
              resources={[
                {
                  name: "tracks",
                  list: "/tracks",
                  meta: { label: "Tracks", icon: <LibraryMusicOutlined /> },
                },
                {
                  name: "customers",
                  list: "/customers",
                  meta: { label: "Customers", icon: <PeopleOutlined /> },
                },
                {
                  name: "invoices",
                  list: "/invoices",
                  create: "/invoices/create",
                  meta: { label: "Invoices", icon: <ReceiptOutlined /> },
                },
              ]}
              options={{
                syncWithLocation: true,
                warnWhenUnsavedChanges: true,
              }}
            >
              <Routes>
                <Route
                  element={
                    <Authenticated
                      key="authenticated-layout"
                      fallback={<CatchAllNavigate to="/login" />}
                    >
                      <ThemedLayout Header={Header} Title={Title}>
                        <Outlet />
                      </ThemedLayout>
                    </Authenticated>
                  }
                >
                  <Route index element={<Navigate to="/tracks" replace />} />
                  <Route path="/tracks" element={<TracksList />} />
                  <Route path="/customers" element={<CustomersList />} />
                  <Route path="/invoices" element={<InvoicesList />} />
                  <Route path="/invoices/create" element={<InvoicesCreate />} />
                  <Route path="*" element={<ErrorComponent />} />
                </Route>

                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
              </Routes>

              <RefineKbar />
              <UnsavedChangesNotifier />
              <DocumentTitleHandler />
            </Refine>
          </RefineSnackbarProvider>
        </ColorModeContextProvider>
      </RefineKbarProvider>
    </BrowserRouter>
  );
}

export default App;
