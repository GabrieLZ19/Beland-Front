import { apiRequest } from "./api";

export async function getWallet() {
  console.log("walletApi.getWallet: requesting /wallets/user");
  return apiRequest("/wallets/user", { method: "GET" });
}

export async function getWalletById(walletId: string) {
  return apiRequest(`/wallets/${walletId}`, { method: "GET" });
}

export async function createWallet(payload: Record<string, unknown>) {
  return apiRequest("/wallets", { method: "POST", body: payload });
}

export async function createRecharge(rechargeData: Record<string, unknown>) {
  return apiRequest("/wallets/recharge", {
    method: "POST",
    body: rechargeData,
  });
}

export async function createTransfer(transferData: Record<string, unknown>) {
  return apiRequest("/wallets/transfer", {
    method: "POST",
    body: transferData,
  });
}

export async function getPresetAmounts() {
  return apiRequest("/preset-amount", { method: "GET" });
}

export async function createPresetAmount(data: Record<string, unknown>) {
  return apiRequest("/preset-amount", { method: "POST", body: data });
}

export async function deletePresetAmount(id: string) {
  return apiRequest(`/preset-amount/${id}`, { method: "DELETE" });
}

export async function getWalletTransactions() {
  // Endpoint used historically: /transactions or /history — try /transactions first
  try {
    return await apiRequest("/transactions", { method: "GET" });
  } catch (err: unknown) {
    console.warn("/transactions fallback to /history", err);
    return apiRequest("/history", { method: "GET" });
  }
}

export async function getWalletByUser() {
  return apiRequest(`/wallets/user`, { method: "GET" });
}

export async function createPurchaseBecoin(
  purchaseData: Record<string, unknown>
) {
  return apiRequest("/wallets/purchase-becoin", {
    method: "POST",
    body: purchaseData,
  });
}

export async function purchaseResource(resourceId: string, quantity: number) {
  return apiRequest("/wallets/purchase-resource", {
    method: "POST",
    body: { resource_id: resourceId, quantity },
  });
}

export async function getWalletQRWithToken(token: string) {
  return apiRequest("/wallets/qr", {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function getDataPayment(walletId: string) {
  return apiRequest(`/wallets/data-Payment/${walletId}`, { method: "GET" });
}

export async function getAmountsToPayment() {
  return apiRequest("/amount-to-payment", { method: "GET" });
}

export async function createAmountToPayment(amount: number) {
  return apiRequest("/amount-to-payment", { method: "POST", body: { amount } });
}

export async function deleteAmountToPayment(id: string) {
  return apiRequest(`/amount-to-payment/${id}`, { method: "DELETE" });
}

export async function rechargeWithPayphoneAPI(data: Record<string, unknown>) {
  return apiRequest("/wallets/recharge", { method: "POST", body: data });
}

export async function getWalletByUserId(): Promise<Record<string, unknown>> {
  // Backend returns the wallet for the authenticated user
  return apiRequest(`/wallets/user`, { method: "GET" });
}

export async function rechargeByUserEmail(
  userEmail: string,
  userId: string,
  amountUsd: number,
  recargeMethod: string = "CREDIT_CARD"
) {
  const wallet = await getWalletByUserId();
  const referenceCode = `RCH-${Date.now()}-${Math.random()
    .toString(36)
    .substr(2, 9)}`;
  const webCrypto =
    typeof crypto !== "undefined"
      ? (crypto as unknown as { randomUUID?: () => string })
      : undefined;
  const clientTransactionId = webCrypto?.randomUUID
    ? webCrypto.randomUUID()
    : `${Date.now()}-tx-uuid`;
  const rechargeData = {
    wallet_id: wallet?.id,
    amountUsd,
    referenceCode,
    payphone_transactionId: Date.now(),
    clientTransactionId,
    recargeMethod,
  } as Record<string, unknown>;
  return createRecharge(rechargeData);
}

export async function updateWallet(
  walletId: string,
  updateData: Record<string, unknown>
) {
  return apiRequest(`/wallets/${walletId}`, {
    method: "PUT",
    body: updateData,
  });
}

export async function getAllWallets(page: number = 1, limit: number = 10) {
  return apiRequest(`/wallets?page=${page}&limit=${limit}`, { method: "GET" });
}

export async function findWalletByIdentifier(alias: string) {
  return apiRequest(`/wallets/alias/${alias}`, { method: "GET" });
}

export async function transferBetweenUsers(
  senderEmail: string,
  recipientIdentifier: string,
  amount: number
) {
  const recipientWallet = await findWalletByIdentifier(recipientIdentifier);
  if (!recipientWallet) throw new Error("Recipient wallet not found");
  const transferData = {
    toWalletId: recipientWallet.id,
    amountBecoin: amount,
  } as Record<string, unknown>;
  return createTransfer(transferData);
}

export async function getWalletQR(token?: string) {
  if (token) return getWalletQRWithToken(token);
  return apiRequest(`/wallets/qr`, { method: "GET" });
}

export async function healthCheck() {
  try {
    await apiRequest(`/wallets?page=1&limit=1`, { method: "GET" });
    return {
      status: "OK",
      message: "WalletService está funcionando correctamente",
    };
  } catch (err: unknown) {
    return {
      status: "ERROR",
      message: `WalletService no está disponible: ${
        err instanceof Error ? err.message : "Error desconocido"
      }`,
    };
  }
}
