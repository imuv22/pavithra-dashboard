import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchOffers, addOffer, updateOffer, deleteOffer } from "../../redux/offersSlice";
import styles from "./offers.module.css";
import productStyle from "../product/product.module.css";
import CustomSeparator from "../../component/CustomizedBreadcrumb";

const MAX_SIZE = 5 * 1024 * 1024;
const idOf = (o) => o._id || o.id;

/* ---------- Add / Edit modal ---------- */
const OfferFormModal = ({ offer, saving, onClose, onSubmit }) => {
  const isEdit = !!offer;
  const fileRef = useRef(null);
  const [title, setTitle] = useState(offer?.title || "");
  const [description, setDescription] = useState(offer?.description || "");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(offer?.image || "");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!["image/jpeg", "image/png"].includes(f.type)) {
      setErrors((p) => ({ ...p, image: "Only JPG or PNG allowed" }));
      return;
    }
    if (f.size > MAX_SIZE) {
      setErrors((p) => ({ ...p, image: "Image must be 5MB or smaller" }));
      return;
    }
    setErrors((p) => ({ ...p, image: "" }));
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const submit = () => {
    const e = {};
    if (!preview) e.image = "Please upload an image";
    if (!title.trim()) e.title = "Title is required";
    if (!description.trim()) e.description = "Description is required";
    setErrors(e);
    if (Object.keys(e).length) return;
    onSubmit({ title: title.trim(), description: description.trim(), image: file });
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h3>{isEdit ? "Edit Offer" : "Add New Offer"}</h3>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <div className={styles.upload} onClick={() => fileRef.current?.click()}>
          {preview ? (
            <img src={preview} alt="preview" className={styles.uploadPreview} />
          ) : (
            <>
              <div className={styles.uploadIcon}>⬆</div>
              <div className={styles.uploadText}>Click to upload image</div>
              <div className={styles.uploadHint}>JPG, PNG up to 5MB</div>
            </>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg"
            hidden
            onChange={pickFile}
          />
        </div>
        {errors.image && <p className={styles.error}>{errors.image}</p>}

        <label className={styles.label}>Title</label>
        <input
          className={styles.input}
          placeholder="Enter offer title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        {errors.title && <p className={styles.error}>{errors.title}</p>}

        <label className={styles.label}>Description</label>
        <textarea
          className={styles.textarea}
          placeholder="Add offer details (e.g., discount, validity, terms)..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {errors.description && <p className={styles.error}>{errors.description}</p>}

        <button className={styles.submitBtn} onClick={submit} disabled={saving}>
          {saving ? "Saving..." : isEdit ? "Update" : "Submit"}
        </button>
      </div>
    </div>
  );
};

/* ---------- Delete confirmation modal ---------- */
const ConfirmDeleteModal = ({ offer, saving, onCancel, onConfirm }) => (
  <div className={styles.overlay} onClick={onCancel}>
    <div className={`${styles.modal} ${styles.confirmModal}`} onClick={(e) => e.stopPropagation()}>
      <h3>Delete Offer?</h3>
      <p className={styles.confirmText}>
        Are you sure you want to delete <b>{offer.title}</b>? This action cannot be undone.
      </p>
      <div className={styles.confirmActions}>
        <button className={styles.cancelBtn} onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button className={styles.deleteBtn} onClick={onConfirm} disabled={saving}>
          {saving ? "Deleting..." : "Delete"}
        </button>
      </div>
    </div>
  </div>
);

/* ---------- Page ---------- */
const Offers = () => {
  const dispatch = useDispatch();
  const { list, loading, saving } = useSelector((s) => s.offers);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    dispatch(fetchOffers());
  }, [dispatch]);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (o) => {
    setEditing(o);
    setFormOpen(true);
  };
  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
  };

  const handleSubmit = async (data) => {
    const action = editing
      ? updateOffer({ id: idOf(editing), ...data })
      : addOffer(data);
    const res = await dispatch(action);
    if (!res.error) closeForm();
    // hook up your Toastify helper here for success / error messages
  };

  const handleDelete = async () => {
    const res = await dispatch(deleteOffer(idOf(deleting)));
    if (!res.error) setDeleting(null);
  };

  return (
    <div className={styles.page} style={{ padding: 20, marginTop: 85 }}>
      <div className={productStyle.container}>
        <div>
          <div>
            <h2 className={productStyle.categoryText}>Promotional Offers</h2>
          </div>
          <CustomSeparator dashboard="Dashboard" type="Offers" />
        </div>
      </div>

      <div className={styles.card} style={{ marginTop: 20 }}>
        <div className={styles.cardHeader}>
          <div className={styles.cardTitle}>
            Active Offers <span className={styles.count}>{list.length}</span>
          </div>
          <button className={styles.addBtn} onClick={openAdd}>
            + Add Offer
          </button>
        </div>

        {loading ? (
          <p className={styles.empty}>Loading offers...</p>
        ) : list.length === 0 ? (
          <p className={styles.empty}>No offers yet. Click "Add Offer" to create one.</p>
        ) : (
          <div className={styles.grid}>
            {list.map((o) => (
              <div className={styles.offerCard} key={idOf(o)}>
                <div className={styles.imgWrap}>
                  <img src={o.image} alt={o.title} />
                  <div className={styles.actions}>
                    <button title="Edit" onClick={() => openEdit(o)}>
                      ✎
                    </button>
                    <button title="Delete" onClick={() => setDeleting(o)}>
                      🗑
                    </button>
                  </div>
                </div>
                <div className={styles.offerBody}>
                  <h4>{o.title}</h4>
                  <p>{o.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {formOpen && (
        <OfferFormModal
          offer={editing}
          saving={saving}
          onClose={closeForm}
          onSubmit={handleSubmit}
        />
      )}
      {deleting && (
        <ConfirmDeleteModal
          offer={deleting}
          saving={saving}
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
};

export default Offers;