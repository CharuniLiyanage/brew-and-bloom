
import api from "./api";

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

const digitalReceiptService = {
  async issueReceiptAccess(credential, sessionId) {
    if (!credential || !sessionId) {
      throw new Error("Table authentication required.");
    }

    const response = await api.post(
      `/kiosk/sessions/${encodeURIComponent(sessionId)}/receipt-access`,
      null,
      {
        headers: {
          Authorization: `Device ${credential}`,
        },
      }
    );

    const data = response.data;

    if (
      !TOKEN_PATTERN.test(data?.token || "") ||
      !data.billNumber ||
      !Number.isFinite(Date.parse(data.expiresAt)) ||
      Date.parse(data.expiresAt) <= Date.now()
    ) {
      throw new Error("Invalid receipt access response.");
    }

    return data;
  },

  async getReceipt(token, signal) {
    if (!TOKEN_PATTERN.test(token || "")) {
      throw new Error("Invalid receipt link.");
    }

    const response = await api.get("/receipts", {
      signal,
      headers: {
        Authorization: `Receipt ${token}`,
      },
    });

    const receipt = response.data;

    if (
      receipt?.status !== "PAID" ||
      receipt.currency !== "LKR" ||
      !receipt.billNumber ||
      !Array.isArray(receipt.items) ||
      !receipt.items.length ||
      !["CASH", "CARD"].includes(receipt.paymentMethod) ||
      receipt.paidAmount == null ||
      receipt.totalAmount == null ||
      !Number.isFinite(Number(receipt.totalAmount)) ||
      Number(receipt.totalAmount) < 0 ||
      Number(receipt.paidAmount) !== Number(receipt.totalAmount)
    ) {
      throw new Error("Receipt could not be verified.");
    }

    return receipt;
  },

  buildReceiptUrl(token) {
    if (!TOKEN_PATTERN.test(token || "")) {
      throw new Error("Invalid receipt token.");
    }

    const base =
      import.meta.env.VITE_RECEIPT_BASE_URL ||
      window.location.origin;

    const url = new URL("/receipt", base);

    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("Invalid receipt website URL.");
    }

    url.hash = `token=${encodeURIComponent(token)}`;

    return url.toString();
  },
};

export default digitalReceiptService;
