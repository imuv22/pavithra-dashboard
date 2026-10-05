import React, { useState } from "react";
// ADAPT: import the same axios instance your admin uses for other order calls
import api from "../helper/Api";
// Same modal your PAN card uses (needs the small optional `title` prop change, see notes)
import PreviewModal from "../../component/PreviewModal";

const STATUS = {
  PENDING_VERIFICATION: { label: "Awaiting verification", color: "#b26a00", bg: "#fff4e0" },
  VERIFIED: { label: "Verified", color: "#1a7f37", bg: "#e6f6ea" },
  REJECTED: { label: "Rejected", color: "#c62828", bg: "#fdeaea" },
};

const inr = (n) => (n == null ? "-" : "₹ " + Number(n).toLocaleString("en-IN"));

/**
 * Shows only for bank-transfer orders. Place it right after your Payment card.
 * Props: order (the same order object the page already has), onUpdated (refetch fn)
 */
export default function BankTransferCard({ order, onUpdated }) {
  const bt = order?.bankTransfer;
  const [amount, setAmount] = useState(bt?.amountExpected ?? "");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);

  if (!bt || order?.payment?.method !== "BANK_TRANSFER") return null;

  const isPdf = /\.pdf($|\?)/i.test(bt.receiptUrl || "");

  const st = STATUS[bt.verificationStatus] || STATUS.PENDING_VERIFICATION;

  const call = async (action, body) => {
    setBusy(true);
    setError("");
    try {
      await api.patch(`/admin/bank-transfer/orders/${order._id}/${action}`, body);
      onUpdated && onUpdated();
    } catch (e) {
      setError(e?.response?.data?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const row = { display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 14 };
  const btn = (bg) => ({
    background: bg, color: "#fff", border: 0, borderRadius: 6,
    padding: "8px 14px", cursor: "pointer", opacity: busy ? 0.6 : 1,
  });

  return (
    <div className="card" style={{ background: "#fff", borderRadius: 12, padding: 20, width: 380 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h5 style={{ margin: 0 }}>Bank Transfer</h5>
        <span style={{ background: st.bg, color: st.color, padding: "3px 10px", borderRadius: 12, fontSize: 12 }}>
          {st.label}
        </span>
      </div>
      <hr />

      <div style={row}><span>Reference no</span><b>{bt.referenceNumber || "-"}</b></div>
      <div style={row}><span>Expected amount</span><b>{inr(bt.amountExpected)}</b></div>
      {bt.amountReceived != null && (
        <div style={row}><span>Received amount</span><b>{inr(bt.amountReceived)}</b></div>
      )}
      <div style={row}>
        <span>Submitted</span>
        <b>{bt.submittedAt ? new Date(bt.submittedAt).toLocaleString("en-IN") : "-"}</b>
      </div>

      {bt.remarks && (
        <div style={{ fontSize: 13, margin: "6px 0" }}>Customer remarks: {bt.remarks}</div>
      )}

      {bt.receiptUrl && isPdf && (
        <a href={bt.receiptUrl} target="_blank" rel="noreferrer" style={{ display: "block", marginTop: 8 }}>
          Open receipt (PDF)
        </a>
      )}

      {bt.receiptUrl && !isPdf && (
        <>
          <img
            src={bt.receiptUrl}
            alt="Payment receipt"
            onClick={() => setPreview(true)}
            style={{ width: "100%", maxHeight: 220, objectFit: "contain", border: "1px solid #eee", borderRadius: 8, marginTop: 8, cursor: "pointer" }}
          />
          <div style={{ fontSize: 12, marginTop: 4 }}>Click to preview / download receipt</div>
          <PreviewModal
            open={preview}
            onClose={() => setPreview(false)}
            data={bt.receiptUrl}
            title="Payment Receipt Preview"
          />
        </>
      )}

      {bt.verificationStatus === "REJECTED" && (
        <div style={{ color: "#c62828", marginTop: 8, fontSize: 13 }}>Reason: {bt.rejectionReason}</div>
      )}

      {bt.history?.length > 0 && (
        <details style={{ marginTop: 10, fontSize: 13 }}>
          <summary>Previous attempts ({bt.history.length})</summary>
          {bt.history.map((h, i) => (
            <div key={i} style={{ padding: "6px 0", borderBottom: "1px solid #eee" }}>
              Ref {h.referenceNumber || "-"}: {h.rejectionReason}{" "}
              {h.receiptUrl && <a href={h.receiptUrl} target="_blank" rel="noreferrer">receipt</a>}
            </div>
          ))}
        </details>
      )}

      {bt.verificationStatus === "PENDING_VERIFICATION" && (
        <div style={{ marginTop: 14 }}>
          <label style={{ fontSize: 12 }}>Amount received in bank (₹)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{ width: "100%", padding: 8, margin: "4px 0 10px" }}
          />
          <button style={btn("#1a7f37")} disabled={busy || !amount}
            onClick={() => window.confirm("Confirm payment received in bank?") && call("verify", { amountReceived: Number(amount) })}>
            Verify payment
          </button>

          <textarea
            placeholder="Reason for rejection"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            style={{ width: "100%", padding: 8, marginTop: 14 }}
          />
          <button style={btn("#c62828")} disabled={busy || !reason.trim()}
            onClick={() => call("reject", { reason })}>
            Reject
          </button>
        </div>
      )}

      {error && <div style={{ color: "#c62828", marginTop: 8, fontSize: 13 }}>{error}</div>}
    </div>
  );
}