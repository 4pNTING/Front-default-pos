import {
  LOAD_PUBLIC_MENU_QUERY,
  CREATE_PUBLIC_ORDER_MUTATION,
  LOAD_PUBLIC_TABLE_ORDER_QUERY,
} from "@/gql/queries/qrOrder";
import {
  LoadPublicMenuResponse,
  LoadPublicTableOrderResponse,
  CreatePublicOrderResponse,
} from "../type/qrOrderType";

const getApiEndpoint = (): string => {
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api-gateway";
};

export const resolvePublicImageUrl = (photoUrl?: string | null): string => {
  if (!photoUrl) return "";
  if (photoUrl.startsWith("http://") || photoUrl.startsWith("https://")) {
    return photoUrl;
  }
  const apiUrl = getApiEndpoint();
  const baseUrl = apiUrl.includes("/api-gateway")
    ? apiUrl.replace("/api-gateway", "")
    : apiUrl;
  return `${baseUrl}${photoUrl}`;
};

async function executePublicGraphQL<T>(
  query: string,
  variables: Record<string, any>
): Promise<T> {
  const response = await fetch(getApiEndpoint(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      platform: "pos_svc",
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Server error (${response.status})`);
  }

  const json = await response.json();
  if (json.errors && json.errors.length > 0) {
    throw new Error(json.errors[0].message || "Request failed");
  }

  return json.data as T;
}

export async function fetchPublicMenu(
  qrToken: string
): Promise<LoadPublicMenuResponse> {
  const data = await executePublicGraphQL<{
    loadPublicMenu: LoadPublicMenuResponse;
  }>(LOAD_PUBLIC_MENU_QUERY, {
    input: {
      qrToken,
      onlyAvailable: false,
    },
  });
  return data.loadPublicMenu;
}

export async function fetchPublicTableOrder(
  qrToken: string
): Promise<LoadPublicTableOrderResponse> {
  const data = await executePublicGraphQL<{
    loadPublicTableOrder: LoadPublicTableOrderResponse;
  }>(LOAD_PUBLIC_TABLE_ORDER_QUERY, {
    input: { qrToken },
  });
  return data.loadPublicTableOrder;
}

export async function submitPublicOrder(params: {
  qrToken: string;
  note?: string;
  items: Array<{
    menuItemId: string;
    quantity: number;
    optionIds?: string[];
    note?: string;
  }>;
}): Promise<CreatePublicOrderResponse> {
  const data = await executePublicGraphQL<{
    createPublicOrder: CreatePublicOrderResponse;
  }>(CREATE_PUBLIC_ORDER_MUTATION, {
    input: {
      qrToken: params.qrToken,
      note: params.note || undefined,
      items: params.items,
    },
  });
  return data.createPublicOrder;
}
