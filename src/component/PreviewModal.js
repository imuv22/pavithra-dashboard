import React, { useState } from 'react';

import Styles from '../component/styles.module.css';

import { Box, Modal } from '@mui/material';

import { CancelIcon, DownloadIcon } from '../svg';

import orderStyle from '../container/orders/orders.module.css';

import { saveAs } from 'file-saver';



// CHANGE: added optional `title` prop. Default is 'PAN Preview', so every
// existing usage (PAN card) behaves exactly as before.
const PreviewModal = ({ open, onClose, data, title = 'PAN Preview' }) => {
  console.log('data', data);

  // Function to handle image download
  const handleDownload = () => {
    try {
      if (!data) {
        console.error('No image URL available');
        return;
      }

      // Do not use fetch() here because the uploaded image
      // may be hosted on S3/cross-origin and fetch can fail due to CORS.
      const link = document.createElement("a");

      link.href = data;
      link.setAttribute("download", "image.png");
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

    } catch (error) {
      console.error("Download failed:", error);

      // Fallback: open the actual uploaded image directly.
      if (data) {
        window.open(data, '_blank', 'noopener,noreferrer');
      }
    }
  };

  // window.open(data, '_blank');

  // const handleDownload = async () =>{
  //   try {
  //     const response = await fetch(data);
  //     console.log('response',response);
      
  //     const blob= await response.blob();
  //     saveAs(blob, "image.jpg");
  //   } catch (error) {
  //     console.error("Download failed:", error);
  //   }
  // };
  
  const style = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    bgcolor: "white",
    border: "none",
    padding: "27px 22px",
    height: "fit-content",
    display: "block",
    width: '520px',
    borderRadius: '7px',
    "&:focus": {
      outline: "none",
    },
    overflowY: 'auto',
    maxHeight: '90vh',
  };

  return (
    <Modal
      open={open}
      onClose={onClose}  // Close the modal when backdrop is clicked
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
    >
      <Box sx={style}>
        <div className={Styles.notification}>
          {/* CHANGE: was hardcoded "PAN Preview" */}
          <div className={Styles.notifText}>{title}</div>

          <div
            className={Styles.notificationAll}
            onClick={onClose}
          >
            <CancelIcon />
          </div>
        </div>

        {/* 
        <a
          style={{ marginTop: 20, marginBottom: 20, cursor: 'pointer' }}
          className={orderStyle.downloadingButtonStyle}
          href={data}
          download
          onClick={e => handleDownload(e)}
        >
          <DownloadIcon /> Download
        </a>
        */}

        <div
          onClick={handleDownload}
          className={orderStyle.downloadingButtonStyle}
          style={{
            marginTop: 20,
            marginBottom: 20,
            cursor: 'pointer'
          }}
        >
          <DownloadIcon /> Download
        </div>

        {/* CHANGE: alt stays 'Pancard' for the default PAN usage */}
     <img
  src={data}
  onError={(event) => {
    console.error('PAN preview image failed to load:', {
      src: event.currentTarget.src,
      data,
    });
  }}
  style={{
    width: '100%',
    height: '300px',
    objectFit: 'contain',
    minHeight: '20vh',
  }}
  alt={title === 'PAN Preview' ? 'Pancard' : title}
/>

      </Box>
    </Modal>
  );
};

export default PreviewModal;