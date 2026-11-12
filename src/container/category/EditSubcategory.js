
import React, { useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import categoryStyle from './category.module.css';
import { ImageIcon } from '../../svg';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { Button, MenuItem, Select, TextField } from '@mui/material';
import {
    cancle,
    fieldText,
    formselect,
    saveData,
    TextArea,
} from '../../MaterialsUI';
import { ArrowDropDownIcon } from '@mui/x-date-pickers';
import CustomSeparator from '../../component/CustomizedBreadcrumb';
import { useDispatch, useSelector } from 'react-redux';
import { getCategoriesExport } from '../../redux/categoriesSlice';
import {
    editSubCategories,
    getSubCategoriesById,
} from '../../redux/subCategoriesSlice';
import { unwrapResult } from '@reduxjs/toolkit';
import api from '../../helper/Api';
import axios from 'axios';
import Toastify from '../../helper/Toastify';

const EditSubcategory = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { id } = useParams();
    const location = useLocation();

    const item = location.state;
    const data = item?.item;

    const { categoriesExportData } = useSelector(
        (state) => state.categories
    );

    const { subCategoriesByIdData } = useSelector(
        (state) => state.subCategories
    );

    const schema = yup.object().shape({
        name: yup.string().required('Name is required'),
        status: yup.string().required('Status is required'),
        description: yup.string().required('Description is required'),
        thumbnailPhoto: yup.string().required('Image is required'),
        parentId: yup.string().required('Category is required'),
    });

    const {
        handleSubmit,
        errors,
        values,
        touched,
        handleChange,
        setFieldValue,
        handleBlur,
        setValues,
        resetForm,
    } = useFormik({
        initialValues: {
            name: '',
            description: '',
            status: '',
            thumbnailPhoto: '',
            parentId: '',
        },
        validationSchema: schema,
        onSubmit: async (formValues) => {
            await handleSubject(formValues);
        },
    });

    useEffect(() => {
        dispatch(getCategoriesExport());
        dispatch(getSubCategoriesById(id));
    }, [dispatch, id]);

    useEffect(() => {
        if (subCategoriesByIdData && subCategoriesByIdData._id === id) {
            setValues({
                name: subCategoriesByIdData?.name || '',
                description: subCategoriesByIdData?.description || '',
                thumbnailPhoto: subCategoriesByIdData?.thumbnailPhoto || '',
                status: subCategoriesByIdData?.status || '',
                parentId: subCategoriesByIdData?.parentId || '',
                _id: id,
            });
        }
    }, [subCategoriesByIdData, setValues, id]);

    const handleSubject = async (formValues) => {
        try {
            const result = await dispatch(editSubCategories(formValues));
            unwrapResult(result);
            navigate('/categories/Subcategories');
        } catch (error) {
            console.log(error);
        }
    };

    const handleImageChange = async (e) => {
        const file = e.target?.files?.[0] || e.dataTransfer?.files?.[0];

        try {
            if (file) {
                const body = {
                    key: `${Date.now()}_${file.name}`,
                    fileName: file.name,
                };

                const { data, status } = await api.getPutSignedUrl(body);

                if (status === 200) {
                    await axios.put(data.data?.preSigned, file, {
                        headers: {
                            'Content-Type': file.type,
                        },
                    });

                    setFieldValue('thumbnailPhoto', data?.data?.url);
                }
            }
        } catch (err) {
            console.log(err);
            Toastify.error('Error uploading file');
        } finally {
            e.target.value = '';
        }
    };

    const handleCancel = () => {
        if (subCategoriesByIdData) {
            resetForm({
                values: {
                    name: subCategoriesByIdData?.name || '',
                    description: subCategoriesByIdData?.description || '',
                    thumbnailPhoto: subCategoriesByIdData?.thumbnailPhoto || '',
                    status: subCategoriesByIdData?.status || '',
                    parentId: subCategoriesByIdData?.parentId || '',
                    _id: subCategoriesByIdData?._id || id,
                },
            });
        }
    };

    return (
        <div className={categoryStyle.editPage}>
            <div className={categoryStyle.container}>
                <div>
                    <h2 className={categoryStyle.categoryText}>
                        Edit Subcategory
                    </h2>

                    <CustomSeparator
                        dashboard="Dashboard"
                        type="Categories"
                        subType="Edit Subcategory"
                    />
                </div>

                <div
                    className={categoryStyle.backToListStyle}
                    onClick={() => navigate('/categories/Subcategories')}
                >
                    <span>Back to list</span>
                </div>
            </div>

            <div
                className={`${categoryStyle.entryView} ${categoryStyle.editFormLayout}`}
            >
                <div className={categoryStyle.variationStyle}>
                    <h6 className={categoryStyle.variationText}>
                        General Information
                    </h6>

                    <div className={categoryStyle.editField}>
                        <label className={categoryStyle.label}>
                            Category Name*
                        </label>

                        <Select
                            labelId="demo-simple-select-label"
                            id="demo-simple-select"
                            sx={{
                                ...formselect,
                                '& .MuiSelect-select': {
                                    fontWeight: values.parentId ? '500' : '400',
                                    color: values.parentId ? '#081735' : '#858D9D',
                                },
                            }}
                            IconComponent={(props) => (
                                <ArrowDropDownIcon
                                    {...props}
                                    style={{ fontSize: '18px' }}
                                />
                            )}
                            displayEmpty
                            name="parentId"
                            value={values.parentId}
                            onChange={handleChange}
                        >
                            <MenuItem value="" sx={{ color: '#858D9D' }}>
                                Select
                            </MenuItem>

                            {categoriesExportData?.data?.length > 0 &&
                                categoriesExportData.data.map((category) => (
                                    <MenuItem
                                        key={category._id}
                                        value={category._id}
                                        sx={{
                                            color:
                                                values.parentId === category._id
                                                    ? '#081735'
                                                    : 'inherit',
                                            fontWeight:
                                                values.parentId === category._id
                                                    ? '600'
                                                    : 'normal',
                                        }}
                                    >
                                        {category.name}
                                    </MenuItem>
                                ))}
                        </Select>

                        {errors.parentId && touched.parentId && (
                            <p className={categoryStyle.editError}>
                                {errors.parentId}
                            </p>
                        )}
                    </div>

                    <div className={categoryStyle.editField}>
                        <label className={categoryStyle.label}>
                            Subcategory Name*
                        </label>

                        <TextField
                            type="text"
                            name="name"
                            value={values.name}
                            placeholder="Type subcategory name here. . ."
                            onChange={handleChange}
                            onBlur={handleBlur}
                            sx={fieldText}
                        />

                        {errors.name && touched.name && (
                            <p className={categoryStyle.editError}>
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div className={categoryStyle.editField}>
                        <label className={categoryStyle.label}>
                            Description
                        </label>

                        <TextField
                            type="text"
                            name="description"
                            value={values.description}
                            placeholder="Type category description here. . ."
                            onChange={handleChange}
                            onBlur={handleBlur}
                            multiline
                            rows={4}
                            sx={TextArea}
                        />

                        {errors.description && touched.description && (
                            <p className={categoryStyle.editError}>
                                {errors.description}
                            </p>
                        )}
                    </div>

                    <div className={categoryStyle.buttons}>
                        <Button
                            sx={cancle}
                            onClick={handleCancel}
                            variant="contained"
                            disableElevation
                        >
                            Cancel
                        </Button>

                        <Button
                            sx={saveData}
                            onClick={handleSubmit}
                            variant="contained"
                            disableElevation
                        >
                            Save Changes
                        </Button>
                    </div>
                </div>

                <div className={categoryStyle.thumbanilStyle}>
                    <h6 className={categoryStyle.variationText}>
                        Thumbnail
                    </h6>

                    <div className={categoryStyle.editField}>
                        <label className={categoryStyle.label}>
                            Photo
                        </label>

                        <div className={categoryStyle.imageUpload1}>
                            <div className={categoryStyle.imageView}>
                                {values.thumbnailPhoto ? (
                                    <img
                                        src={values.thumbnailPhoto}
                                        alt="Selected"
                                        className={categoryStyle.editImagePreview}
                                    />
                                ) : (
                                    <ImageIcon />
                                )}

                                <div>
                                    <label
                                        htmlFor="subCatFile"
                                        className={categoryStyle.uploadBox}
                                    >
                                        <p className={categoryStyle.uploadText}>
                                            Drag and drop image here, or click
                                            add image
                                        </p>
                                    </label>

                                    <input
                                        type="file"
                                        accept="image/*"
                                        id="subCatFile"
                                        style={{ display: 'none' }}
                                        onChange={handleImageChange}
                                    />
                                </div>

                                <div className={categoryStyle.pixel}>
                                    <label htmlFor="subCatFile">
                                        Update Image
                                    </label>
                                </div>
                            </div>
                        </div>

                        {errors.thumbnailPhoto && touched.thumbnailPhoto && (
                            <p className={categoryStyle.editError}>
                                {errors.thumbnailPhoto}
                            </p>
                        )}
                    </div>

                    <div className={categoryStyle.catStatusStyle}>
                        <h6 className={categoryStyle.variationText}>
                            Status
                        </h6>

                        <div className={categoryStyle.editField}>
                            <label className={categoryStyle.label}>
                                Subcategory Status*
                            </label>

                            <Select
                                labelId="subcategory-status-label"
                                id="subcategory-status"
                                sx={{
                                    ...formselect,
                                    '& .MuiSelect-select': {
                                        fontWeight: values.status ? '500' : '400',
                                        color: values.status ? '#081735' : '#858D9D',
                                    },
                                }}
                                IconComponent={(props) => (
                                    <ArrowDropDownIcon
                                        {...props}
                                        style={{ fontSize: '18px' }}
                                    />
                                )}
                                displayEmpty
                                name="status"
                                value={values.status}
                                onChange={handleChange}
                            >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value="ACTIVE">Active</MenuItem>
                                <MenuItem value="INACTIVE">Inactive</MenuItem>
                            </Select>

                            {errors.status && touched.status && (
                                <p className={categoryStyle.editError}>
                                    {errors.status}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditSubcategory;
