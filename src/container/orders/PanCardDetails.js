import React from "react";
import styles from "./panCard.module.css";

const PanCardDetails = ({ panNumber, panImage }) => {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.iconCircle}>🪪</div>
        <h3 className={styles.title}>PAN Card Details</h3>
      </div>

      <div className={styles.divider} />

      <div className={styles.row}>
        <span className={styles.label}>PAN Number</span>
        <p className={styles.value}>{panNumber || "Not Provided"}</p>
      </div>

      <div className={styles.row}>
        <span className={styles.label}>PAN Image</span>
        {panImage ? (
          <a href={panImage} target="_blank" rel="noreferrer">
            <img src={panImage} alt="PAN card" className={styles.image} />
          </a>
        ) : (
          <p className={styles.value}>Not Provided</p>
        )}
      </div>
    </div>
  );
};

export default PanCardDetails;