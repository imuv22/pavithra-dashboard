
import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from '@mui/material/styles';
import { Box, Button, MenuItem, Select, TextField } from '@mui/material';

import {
    custom,
    InputURL,
    saveChanges,
    SelectStyle,
    TextInput,
} from '../../MaterialsUI';

import { AddIcon, ImageIcon } from '../../svg';
import productStyle from '../product/product.module.css';
import { useFormik } from 'formik';
import * as yup from 'yup';
import api from '../../helper/Api';
import appearanceStyle from './appearance.module.css';
import CustomSeparator from '../../component/CustomizedBreadcrumb';
import { useNavigate } from 'react-router-dom';
import { ArrowDropDownIcon } from '@mui/x-date-pickers';

const CustomAccordion = styled(Accordion)(() => ({
    backgroundColor: '#fff',
    boxShadow: 'none',
    border: '1px solid #E0E2E7',
    borderRadius: '8px !important',
    width: '70%',
    overflow: 'visible',

    '&:before': {
        display: 'none',
    },

    '@media (max-width: 1052px)': {
        width: '100%',
    },
}));

const labelStyle = {
    fontWeight: '500',
    fontFamily: 'Public Sans',
    fontSize: '14px',
    lineHeight: '28px',
    letterSpacing: '0.005em',
    textAlign: 'left',
    color: '#777980',
};

export default function OffersPage() {
    const navigate = useNavigate();

    const schema = yup.object().shape({
        productName: yup.string().required('Product name is required'),
        status: yup.string().required('Status is required'),
        description: yup.string().required('Description is required'),
    });

    const {
        handleSubmit,
        errors,
        values,
        touched,
        handleChange,
        setFieldValue,
        handleBlur,
    } = useFormik({
        initialValues: {
            productName: '',
            description: '',
            media: {
                photo: [],
                video: [],
            },
            featuredImage: '',
            category: '',
            subCategory: [],
            status: '',
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            // handleSubject(values);
        },
    });

    // Image Upload
    const handleImageChange = async (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const body = new FormData();
        body.append('image', file);

        try {
            const { data, status } = await api.fileUpload(body);

            if (status === 200) {
                const imageUrl = Array.isArray(data.data)
                    ? data.data[0]
                    : data.data;

                setFieldValue('featuredImage', imageUrl);
            } else {
                console.error(`Upload failed with status: ${status}`);
            }
        } catch (error) {
            console.error(
                'Error uploading file:',
                error.response ? error.response.data : error.message
            );
        } finally {
            e.target.value = '';
        }
    };

    const handleCategoryChange = (event) => {
        const selectedAttributeId = event.target.value;

        setFieldValue('category', selectedAttributeId);
        setFieldValue('subCategory', []);
    };

    return (
        <div
            style={{
                padding: '20px',
                marginTop: '60px',
                width: '100%',
                boxSizing: 'border-box',
                overflowX: 'hidden',
            }}
        >
            {/* Page Header */}
            <div
                className={productStyle.container}
                style={{
                    paddingBottom: 20,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: 12,
                    width: '100%',
                    boxSizing: 'border-box',
                }}
            >
                <div style={{ minWidth: 0, flex: '1 1 250px' }}>
                    <h2 className={productStyle.categoryText}>
                        Offers Page
                    </h2>

                    <CustomSeparator
                        dashboard="Dashboard"
                        type="Page Appearance "
                        subType="Offer Page Builder"
                    />
                </div>

                <div
                    className={appearanceStyle.backToStyle}
                    style={{
                        marginTop: 10,
                        cursor: 'pointer',
                        flexShrink: 0,
                    }}
                    onClick={() => navigate('/appearance/Appearance')}
                >
                    Back to list
                </div>
            </div>

            {/* Offers Form */}
            <div style={{ marginTop: 20, width: '100%' }}>
                <CustomAccordion>
                    <AccordionSummary
                        expandIcon={<ExpandMoreIcon />}
                        aria-controls="offers-panel-content"
                        id="offers-panel-header"
                        sx={{
                            px: { xs: 1.5, sm: 2.5 },
                            minHeight: { xs: 52, sm: 64 },
                            '& .MuiSvgIcon-root': {
                                color: '#000000',
                            },
                        }}
                    >
                        <Typography
                            component="span"
                            sx={{
                                fontWeight: '500',
                                fontFamily: 'Public Sans',
                                fontSize: '16px',
                                lineHeight: '28px',
                                letterSpacing: '0.005em',
                                textAlign: 'left',
                            }}
                        >
                            Offers Banner
                        </Typography>
                    </AccordionSummary>

                    <AccordionDetails
                        sx={{
                            backgroundColor: '#F8F9FF',
                            height: 'fit-content',
                            padding: {
                                xs: '12px',
                                sm: '18px 20px',
                                md: '18px 29px',
                            },
                            margin: {
                                xs: '0 8px 12px',
                                sm: '0 15px 20px',
                                md: '0 20px 20px 19px',
                            },
                            boxSizing: 'border-box',
                            minWidth: 0,
                        }}
                    >
                        {/* Banner Title */}
                        <Box sx={{ marginBottom: '10px', width: '100%' }}>
                            <Typography sx={labelStyle}>
                                Banner Title
                            </Typography>

                            <TextField
                                fullWidth
                                placeholder="Enter"
                                type="text"
                                name="name"
                                sx={TextInput}
                            />
                        </Box>

                        {/* Banner Subtitle */}
                        <Box sx={{ marginBottom: '10px', width: '100%' }}>
                            <Typography sx={labelStyle}>
                                Banner Subtitle
                            </Typography>

                            <TextField
                                fullWidth
                                placeholder="Enter"
                                type="text"
                                name="name"
                                sx={TextInput}
                            />
                        </Box>

                        {/* Banner Image */}
                        <Box sx={{ marginBottom: '10px', width: '100%' }}>
                            <Typography sx={labelStyle}>
                                Banner Image
                            </Typography>

                            <div
                                className={productStyle.imageUpload1}
                                style={{
                                    width: '100%',
                                    maxWidth: '100%',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <div
                                    className={productStyle.imageView}
                                    style={{
                                        width: '100%',
                                        boxSizing: 'border-box',
                                        padding: 12,
                                    }}
                                >
                                    {values?.featuredImage ? (
                                        <img
                                            src={values.featuredImage}
                                            alt="Selected"
                                            style={{
                                                display: 'block',
                                                width: '100%',
                                                maxWidth: 400,
                                                maxHeight: 250,
                                                height: 'auto',
                                                objectFit: 'contain',
                                                margin: '0 auto',
                                            }}
                                        />
                                    ) : (
                                        <>
                                            <ImageIcon />

                                            <p
                                                className={productStyle.uploadText}
                                                style={{ marginTop: 10 }}
                                            >
                                                Drag and drop image here, or click add image
                                            </p>
                                        </>
                                    )}

                                    <div
                                        className={productStyle.pixel}
                                        style={{ marginTop: 10 }}
                                    >
                                        <input
                                            type="file"
                                            accept="image/*"
                                            id="imageFile"
                                            style={{ display: 'none' }}
                                            onChange={handleImageChange}
                                        />

                                        <label
                                            htmlFor="imageFile"
                                            className={productStyle.uploadBox}
                                        >
                                            {values.featuredImage
                                                ? 'Change Image'
                                                : 'Add Image'}
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </Box>

                        {/* Category and Offer Range */}
                        <Box
                            sx={{
                                marginBottom: '10px',
                                display: 'flex',
                                flexDirection: {
                                    xs: 'column',
                                    sm: 'row',
                                },
                                justifyContent: 'flex-start',
                                width: '100%',
                                alignItems: 'flex-start',
                                gap: { xs: 2, sm: '10px' },
                            }}
                        >
                            {/* Category */}
                            <Box
                                sx={{
                                    width: {
                                        xs: '100%',
                                        sm: '33.33%',
                                    },
                                    minWidth: 0,
                                }}
                            >
                                <Typography sx={labelStyle}>
                                    Category
                                </Typography>

                                <Select
                                    labelId="demo-simple-select-label"
                                    id="demo-simple-select"
                                    fullWidth
                                    sx={SelectStyle}
                                    IconComponent={(props) => (
                                        <ArrowDropDownIcon
                                            {...props}
                                            style={{ fontSize: '18px' }}
                                        />
                                    )}
                                    displayEmpty
                                    name="category"
                                    value={values.category || ''}
                                    onChange={handleCategoryChange}
                                >
                                    <MenuItem value="">
                                        Select
                                    </MenuItem>

                                    {/* 
                                    {categoryData?.map((category) => (
                                        <MenuItem
                                            key={category._id}
                                            value={category._id}
                                        >
                                            {category.name}
                                        </MenuItem>
                                    ))}
                                    */}
                                </Select>

                                {errors.category && touched.category && (
                                    <p style={{ color: 'red', fontSize: 12 }}>
                                        {errors.category}
                                    </p>
                                )}
                            </Box>

                            {/* Offer Start Range */}
                            <Box
                                sx={{
                                    width: {
                                        xs: '100%',
                                        sm: '33.33%',
                                    },
                                    minWidth: 0,
                                }}
                            >
                                <Typography sx={labelStyle}>
                                    Offer start range in %
                                </Typography>

                                <TextField
                                    fullWidth
                                    placeholder="Select..."
                                    type="number"
                                    name="name"
                                    sx={TextInput}
                                />
                            </Box>

                            {/* Offer End Range */}
                            <Box
                                sx={{
                                    width: {
                                        xs: '100%',
                                        sm: '33.33%',
                                    },
                                    minWidth: 0,
                                }}
                            >
                                <Typography sx={labelStyle}>
                                    Offer end range in %
                                </Typography>

                                <TextField
                                    fullWidth
                                    placeholder="Select..."
                                    type="number"
                                    name="name"
                                    sx={TextInput}
                                />
                            </Box>
                        </Box>

                        {/* Button Text and Button Link */}
                        <Typography sx={labelStyle}>
                            Button Link
                        </Typography>

                        <Box
                            sx={{
                                marginBottom: '10px',
                                display: 'flex',
                                flexDirection: {
                                    xs: 'column',
                                    sm: 'row',
                                },
                                justifyContent: 'flex-start',
                                width: '100%',
                                alignItems: 'flex-start',
                                gap: { xs: 2, sm: '10px' },
                            }}
                        >
                            {/* Button Text */}
                            <Box
                                sx={{
                                    width: {
                                        xs: '100%',
                                        sm: '30%',
                                    },
                                    minWidth: 0,
                                }}
                            >
                                <TextField
                                    fullWidth
                                    placeholder="Button Text"
                                    type="text"
                                    name="name"
                                    sx={TextInput}
                                />
                            </Box>

                            {/* Button URL */}
                            <Box
                                sx={{
                                    width: {
                                        xs: '100%',
                                        sm: '70%',
                                    },
                                    minWidth: 0,
                                    display: 'flex',
                                    alignItems: 'stretch',
                                }}
                            >
                                <div
                                    className={appearanceStyle.httpsStyle}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        flexShrink: 0,
                                        padding: '0 10px',
                                    }}
                                >
                                    https://
                                </div>

                                <TextField
                                    fullWidth
                                    placeholder="Add Redirection Link Here"
                                    type="text"
                                    name="name"
                                    sx={{
                                        ...InputURL,
                                        minWidth: 0,
                                        '& .MuiInputBase-root': {
                                            minWidth: 0,
                                        },
                                    }}
                                />
                            </Box>
                        </Box>
                    </AccordionDetails>

                    {/* Add Another */}
                    <Box
                        sx={{
                            margin: {
                                xs: '12px',
                                sm: '0 20px 20px',
                            },
                        }}
                    >
                        <div
                            className={appearanceStyle.addButtonStyle}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                gap: 6,
                            }}
                        >
                            <AddIcon />
                            <span>Add another</span>
                        </div>
                    </Box>

                    {/* Action Buttons */}
                    <Box
                        sx={{
                            marginBottom: {
                                xs: '12px',
                                sm: '20px',
                            },
                            marginRight: {
                                xs: '12px',
                                sm: '20px',
                            },
                            marginLeft: {
                                xs: '12px',
                                sm: 0,
                            },
                            display: 'flex',
                            justifyContent: 'flex-end',
                            flexWrap: 'wrap',
                            width: {
                                xs: 'auto',
                                sm: '100%',
                            },
                            alignItems: 'center',
                            gap: '10px',
                        }}
                    >
                        <Button sx={custom}>
                            Cancel
                        </Button>

                        <Button sx={saveChanges}>
                            Save Changes
                        </Button>
                    </Box>
                </CustomAccordion>
            </div>
        </div>
    );
}
