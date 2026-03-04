import type { DataProvider } from "@refinedev/core";
import { API_URL, TOKEN_KEY } from "./constants";

const getHeaders = (): HeadersInit => {
  const token = localStorage.getItem(TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const wrapList = (res: any) => {
  const data: unknown[] = Array.isArray(res) ? res : (res?.data ?? []);
  return { data, total: data.length };
};

export const dataProvider: DataProvider = {
  getApiUrl: () => API_URL,

  getList: async ({ resource, filters }) => {
    if (resource === "tracks") {
      const searchFilter = filters?.find(
        (f) => "field" in f && f.field === "search"
      );
      const search =
        searchFilter && "value" in searchFilter ? searchFilter.value : "";
      const url = `${API_URL}/tracks${search ? `?search=${encodeURIComponent(search)}` : ""}`;
      const res = await fetch(url, { headers: getHeaders() });
      if (!res.ok) throw new Error("Failed to fetch tracks");
      return wrapList(await res.json());
    }

    if (resource === "customers") {
      const res = await fetch(`${API_URL}/customers`, {
        headers: getHeaders(),
      });
      if (!res.ok) throw new Error("Failed to fetch customers");
      return wrapList(await res.json());
    }

    if (resource === "invoices") {
      const customerFilter = filters?.find(
        (f) => "field" in f && f.field === "customer_id"
      );
      const customerId =
        customerFilter && "value" in customerFilter
          ? customerFilter.value
          : null;
      const url = customerId
        ? `${API_URL}/invoices/customer/${customerId}`
        : `${API_URL}/invoices`;
      const res = await fetch(url, { headers: getHeaders() });
      if (!res.ok) throw new Error("Failed to fetch invoices");
      return wrapList(await res.json());
    }

    throw new Error(`Resource "${resource}" not supported`);
  },

  create: async ({ resource, variables }) => {
    if (resource === "invoices") {
      const res = await fetch(`${API_URL}/invoices`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(variables),
      });
      if (!res.ok) throw new Error("Failed to create invoice");
      const body = await res.json();
      return { data: body.data ?? body };
    }
    throw new Error(`Create not supported for "${resource}"`);
  },

  getOne: async () => {
    throw new Error("getOne not implemented");
  },
  update: async () => {
    throw new Error("update not implemented");
  },
  deleteOne: async () => {
    throw new Error("deleteOne not implemented");
  },
};
