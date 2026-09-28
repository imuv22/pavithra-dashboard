// [ADMIN] /Users/personal/Desktop/pavithra-dashboard/pavithra-dashboard/src/component/BankDetailsForm.js
import React, { useEffect, useState } from "react";
// Admin API helper (src/helper/Api.js)
import api from "../helper/Api";

const EMPTY = { bankName: "", branch: "", accountName: "", accountNumber: "", ifsc: "", swift: "" };

const FIELDS = [
  ["bankName", "Bank name"],
  ["branch", "Branch"],
  ["accountName", "Account name"],
  ["accountNumber", "Account number"],
  ["ifsc", "IFSC"],
  ["swift", "SWIFT"],
];

/**
 * Admin form to view/edit the bank details customers see in the app.
 * Put it on your Settings page (or its own page/tab).
 */
export default function BankDetailsForm() {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    api
      .getBankTransferDetails()
      .then((r) => setForm({ ...EMPTY, ...(r.data?.data ?? r.data) }))
      .catch(() => setMsg({ type: "error", text: "Could not load bank details" }))
      .finally(() => setLoading(false));
  }, []);

  const onChange = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    setMsg({ type: "", text: "" });

    const v = {};
    Object.keys(form).forEach((k) => (v[k] = (form[k] || "").trim()));

    if (!v.bankName || !v.accountName || !v.accountNumber || !v.ifsc) {
      return setMsg({ type: "error", text: "Bank name, account name, account number and IFSC are required" });
    }
    v.ifsc = v.ifsc.toUpperCase();
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(v.ifsc)) {
      return setMsg({ type: "error", text: "IFSC looks invalid (example: HDFC0000361)" });
    }
    if (!/^\d{6,20}$/.test(v.accountNumber)) {
      return setMsg({ type: "error", text: "Account number should be digits only" });
    }

    const ok = window.confirm(
      "Customers will transfer money to these details immediately. Save changes?"
    );
    if (!ok) return;

    setSaving(true);
    try {
      await api.updateBankTransferDetails(v);
      setForm(v);
      setMsg({ type: "success", text: "Bank details updated" });
    } catch (e) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Could not save" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 12,
        padding: 20,
        width: "100%",
        maxWidth: 460,
        boxSizing: "border-box",
      }}
    >
      <h5 style={{ marginTop: 0 }}>Bank Transfer Details</h5>
      <p style={{ fontSize: 13, color: "#666" }}>
        Shown to customers in the app when they choose Bank Transfer.
      </p>

      {FIELDS.map(([key, label]) => (
        <div key={key} style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 12, display: "block", marginBottom: 4 }}>{label}</label>
          <input
            value={form[key] || ""}
            onChange={onChange(key)}
            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
          />
        </div>
      ))}

      <button
        onClick={save}
        disabled={saving}
        style={{
          background: "#e0621a",
          color: "#fff",
          border: 0,
          borderRadius: 6,
          padding: "9px 18px",
          cursor: "pointer",
          opacity: saving ? 0.6 : 1,
        }}
      >
        {saving ? "Saving..." : "Save changes"}
      </button>

      {msg.text && (
        <div style={{ marginTop: 10, fontSize: 13, color: msg.type === "error" ? "#c62828" : "#1a7f37" }}>
          {msg.text}
        </div>
      )}
    </div>
  );
}