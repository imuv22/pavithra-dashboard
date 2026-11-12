
import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import categoryStyle from './category.module.css';
import { ImageIcon } from '../../svg';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { Button, MenuItem, Select, TextField } from '@mui/material';
import { cancle, fieldText, formselect, saveData, TextArea } from '../../MaterialsUI';
import { ArrowDropDownIcon } from '@mui/x-date-pickers';
import CustomSeparator from '../../component/CustomizedBreadcrumb';
import api from '../../helper/Api';
import { editCategories, getCategoryById } from '../../redux/categoriesSlice';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import Toastify from '../../helper/Toastify';
import { unwrapResult } from '@reduxjs/toolkit';

const EditCategory = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { id } = useParams();

    const { categoryByIdData } = useSelector(
        (state) => state.categories
    );

    useEffect(() => {
        dispatch(getCategoryById(id));
    }, [dispatch, id]);

    const schema = yup.object().shape({
        name: yup.string().required('Name is required'),
        status: yup.string().required('Status is required'),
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
        },
        validationSchema: schema,
        onSubmit: async (formValues) => {
            await handleSubject(formValues);
        },
    });

    useEffect(() => {
        if (categoryByIdData && categoryByIdData._id === id) {
            setValues({
                name: categoryByIdData?.name || '',
                description: categoryByIdData?.description || '',
                thumbnailPhoto: categoryByIdData?.thumbnailPhoto || '',
                status: categoryByIdData?.status || '',
                _id: id,
            });
        }
    }, [categoryByIdData, setValues, id]);

    const handleCancel = () => {
        if (categoryByIdData) {
            resetForm({
                values: {
                    name: categoryByIdData?.name || '',
                    description: categoryByIdData?.description || '',
                    thumbnailPhoto: categoryByIdData?.thumbnailPhoto || '',
                    status: categoryByIdData?.status || '',
                    _id: categoryByIdData?._id || id,
                },
            });
        }
    };

    const handleSubject = async (formValues) => {
        try {
            const result = await dispatch(editCategories(formValues));
            unwrapResult(result);
            navigate('/categories/Categories');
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

    return (
        <div className={categoryStyle.editPage}>
            <div className={categoryStyle.container}>
                <div>
                    <h2 className={categoryStyle.categoryText}>
                        Edit Category
                    </h2>

                    <CustomSeparator
                        dashboard="Dashboard"
                        type="Category"
                        subType="Edit Category"
                    />
                </div>

                <div
                    className={categoryStyle.backToListStyle}
                    onClick={() => navigate('/categories/Categories')}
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
                            Category Name
                        </label>

                        <TextField
                            type="text"
                            name="name"
                            value={values.name}
                            placeholder="Type category name here. . ."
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
                                        htmlFor="catFile"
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
                                        id="catFile"
                                        style={{ display: 'none' }}
                                        onChange={handleImageChange}
                                    />
                                </div>

                                <div className={categoryStyle.pixel}>
                                    <label htmlFor="catFile">
                                        Update Image
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={categoryStyle.catStatusStyle}>
                        <h6 className={categoryStyle.variationText}>
                            Status
                        </h6>

                        <div className={categoryStyle.editField}>
                            <label className={categoryStyle.label}>
                                Category Status
                            </label>

                            <Select
                                labelId="demo-simple-select-label"
                                id="demo-simple-select"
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

export default EditCategory;
