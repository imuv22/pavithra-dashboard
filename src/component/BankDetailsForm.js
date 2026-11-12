
import React, { useEffect, useState } from "react";
import api from "../helper/Api";

const EMPTY = {
  bankName: "",
  branch: "",
  accountName: "",
  accountNumber: "",
  ifsc: "",
  swift: "",
};

const FIELDS = [
  ["bankName", "Bank name", "Enter bank name"],
  ["branch", "Branch", "Enter branch name"],
  ["accountName", "Account name", "Enter account holder name"],
  ["accountNumber", "Account number", "Enter account number"],
  ["ifsc", "IFSC", "Enter IFSC code"],
  ["swift", "SWIFT", "Enter SWIFT code"],
];

export default function BankDetailsForm() {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 600);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 600);
    };

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    api
      .getBankTransferDetails()
      .then((r) => {
        setForm({
          ...EMPTY,
          ...(r.data?.data ?? r.data),
        });
      })
      .catch((error) => {
        console.error("Could not load bank details:", error);

        setMsg({
          type: "error",
          text: "Could not load bank details",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const onChange = (key) => (e) => {
    setForm((current) => ({
      ...current,
      [key]: e.target.value,
    }));
  };

  const save = async () => {
    setMsg({
      type: "",
      text: "",
    });

    const values = {};

    Object.keys(form).forEach((key) => {
      values[key] = (form[key] || "").trim();
    });

    if (
      !values.bankName ||
      !values.accountName ||
      !values.accountNumber ||
      !values.ifsc
    ) {
      return setMsg({
        type: "error",
        text: "Bank name, account name, account number and IFSC are required",
      });
    }

    values.ifsc = values.ifsc.toUpperCase();

    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(values.ifsc)) {
      return setMsg({
        type: "error",
        text: "IFSC looks invalid (example: HDFC0000361)",
      });
    }

    if (!/^\d{6,20}$/.test(values.accountNumber)) {
      return setMsg({
        type: "error",
        text: "Account number should be digits only",
      });
    }

    const ok = window.confirm(
      "Customers will transfer money to these details immediately. Save changes?"
    );

    if (!ok) return;

    setSaving(true);

    try {
      await api.updateBankTransferDetails(values);

      setForm(values);

      setMsg({
        type: "success",
        text: "Bank details updated successfully",
      });
    } catch (error) {
      console.error("Could not save bank details:", error);

      setMsg({
        type: "error",
        text:
          error?.response?.data?.message ||
          "Could not save bank details",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          width: "100%",
          maxWidth: "900px",
          background: "#fff",
          border: "1px solid #e4e7ec",
          borderRadius: "12px",
          padding: isMobile ? "18px" : "30px",
          boxSizing: "border-box",
          color: "#667085",
          fontSize: "14px",
        }}
      >
        Loading bank details...
      </div>
    );
  }

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "900px",
        minWidth: 0,
        background: "#ffffff",
        border: "1px solid #e1e4e8",
        borderRadius: "14px",
        padding: isMobile ? "18px 14px" : "28px",
        boxSizing: "border-box",
        boxShadow: "0 2px 8px rgba(16, 24, 40, 0.04)",
      }}
    >
      {/* Header */}
      <div
        style={{
          marginBottom: isMobile ? "20px" : "26px",
          paddingBottom: "18px",
          borderBottom: "1px solid #eaecf0",
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: isMobile ? "18px" : "20px",
            fontWeight: 600,
            color: "#1d2939",
            lineHeight: 1.4,
          }}
        >
          Bank Transfer Details
        </h3>

        <p
          style={{
            margin: "6px 0 0",
            fontSize: isMobile ? "13px" : "14px",
            color: "#667085",
            lineHeight: 1.5,
          }}
        >
          These details will be shown to customers when they choose Bank
          Transfer as their payment method.
        </p>
      </div>

      {/* Form fields */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: isMobile
            ? "minmax(0, 1fr)"
            : "repeat(2, minmax(0, 1fr))",
          gap: isMobile ? "18px" : "22px 24px",
          width: "100%",
        }}
      >
        {FIELDS.map(([key, label, placeholder]) => (
          <div
            key={key}
            style={{
              width: "100%",
              minWidth: 0,
            }}
          >
            <label
              htmlFor={`bank-${key}`}
              style={{
                display: "block",
                marginBottom: "8px",
                fontSize: "14px",
                fontWeight: 500,
                color: "#344054",
              }}
            >
              {label}

              {["bankName", "accountName", "accountNumber", "ifsc"].includes(
                key
              ) && (
                <span
                  style={{
                    color: "#d92d20",
                    marginLeft: "3px",
                  }}
                >
                  *
                </span>
              )}
            </label>

            <input
              id={`bank-${key}`}
              type="text"
              value={form[key]}
              onChange={onChange(key)}
              placeholder={placeholder}
              disabled={saving}
              autoComplete="off"
              style={{
                width: "100%",
                height: "46px",
                padding: "0 14px",
                boxSizing: "border-box",
                border: "1px solid #d0d5dd",
                borderRadius: "8px",
                backgroundColor: saving ? "#f9fafb" : "#ffffff",
                color: "#101828",
                fontSize: "14px",
                outline: "none",
                transition:
                  "border-color 0.2s ease, box-shadow 0.2s ease",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "#f27c0c";
                e.currentTarget.style.boxShadow =
                  "0 0 0 3px rgba(242, 124, 12, 0.12)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "#d0d5dd";
                e.currentTarget.style.boxShadow = "none";
              }}
            />
          </div>
        ))}
      </div>

      {/* Message */}
      {msg.text && (
        <div
          style={{
            marginTop: "22px",
            padding: "11px 14px",
            borderRadius: "8px",
            fontSize: "13px",
            lineHeight: 1.5,
            border:
              msg.type === "success"
                ? "1px solid #abefc6"
                : "1px solid #fecdca",
            backgroundColor:
              msg.type === "success" ? "#ecfdf3" : "#fef3f2",
            color: msg.type === "success" ? "#067647" : "#b42318",
            overflowWrap: "anywhere",
          }}
        >
          {msg.text}
        </div>
      )}

      {/* Footer / Save */}
      <div
        style={{
          display: "flex",
          justifyContent: isMobile ? "stretch" : "flex-end",
          alignItems: "center",
          marginTop: isMobile ? "22px" : "28px",
          paddingTop: "20px",
          borderTop: "1px solid #eaecf0",
        }}
      >
        <button
          type="button"
          onClick={save}
          disabled={saving}
          style={{
            width: isMobile ? "100%" : "auto",
            minWidth: isMobile ? "0" : "145px",
            height: "44px",
            padding: "0 22px",
            border: "none",
            borderRadius: "7px",
            backgroundColor: saving ? "#f6a15c" : "#f47b0b",
            color: "#ffffff",
            fontSize: "14px",
            fontWeight: 600,
            cursor: saving ? "not-allowed" : "pointer",
            boxShadow: "none",
            transition: "background-color 0.2s ease",
          }}
          onMouseEnter={(e) => {
            if (!saving) {
              e.currentTarget.style.backgroundColor = "#df6d05";
            }
          }}
          onMouseLeave={(e) => {
            if (!saving) {
              e.currentTarget.style.backgroundColor = "#f47b0b";
            }
          }}
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </div>
  );
}
