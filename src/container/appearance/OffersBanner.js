
import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from '@mui/material/styles';
import { Box, Button, TextField } from '@mui/material';

import { custom, InputURL, saveChanges, TextInput } from '../../MaterialsUI';
import { ImageIcon } from '../../svg';
import productStyle from '../product/product.module.css';
import { useFormik } from 'formik';
import * as yup from 'yup';
import api from '../../helper/Api';
import appearancStyle from './appearance.module.css';
import Toastify from '../../helper/Toastify';
import axios from 'axios';
import { toast } from 'react-toastify';
import { unwrapResult } from '@reduxjs/toolkit';
import { addOfferbanner, getOfferbanner } from '../../redux/appearanceSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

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

export default function OffersBanner() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { offerBannerData } = useSelector((state) => state.appearance);
    const viewOfferBanner = offerBannerData?.data;

    React.useEffect(() => {
        dispatch(getOfferbanner());
    }, [dispatch]);

    const schema = yup.object().shape({
        title: yup.string().required('Title is required'),
        image: yup.string().required('At least one image is required'),
        subtitle: yup.string().required('Sub title is required'),
        buttonText: yup.string().required('Button text is required'),
        // buttonLink: yup.string().url('Invalid URL').required('Button link is required'),
    });

    const {
        handleSubmit,
        errors,
        values,
        touched,
        handleChange,
        setFieldValue,
        handleBlur,
        resetForm,
        setValues,
    } = useFormik({
        initialValues: {
            title: '',
            subtitle: '',
            image: '',
            buttonText: '',
            buttonLink: '',
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            handleSubject(values);
        },
    });

    React.useEffect(() => {
        if (viewOfferBanner) {
            setValues({
                title: viewOfferBanner?.title || '',
                subtitle: viewOfferBanner?.subtitle || '',
                image: viewOfferBanner?.image || '',
                buttonText: viewOfferBanner?.buttonText || '',
                buttonLink: viewOfferBanner?.buttonLink || '',
            });
        }
    }, [viewOfferBanner, setValues]);

    const handleSubject = async (value) => {
        try {
            const resultAction = await dispatch(addOfferbanner(value));
            unwrapResult(resultAction);
            navigate('/appearance/Appearance');
        } catch (error) {
            toast.error(error?.message || 'Something went wrong');
        }
    };

    // Image Upload
    const handleImageChange = async (e) => {
        const file = e.target?.files?.[0] || e.dataTransfer?.files?.[0];

        if (!file) return;

        try {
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

                setFieldValue('image', data?.data?.url);
            }
        } catch (err) {
            console.log(err);
            Toastify.error('Error uploading file');
        } finally {
            e.target.value = '';
        }
    };

    return (
        <div style={{ marginTop: 20, width: '100%' }}>
            <CustomAccordion>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="offers-banner-content"
                    id="offers-banner-header"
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
                            name="title"
                            value={values.title || ''}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            sx={TextInput}
                        />

                        {errors.title && touched.title && (
                            <p style={{ color: 'red', fontSize: '12px' }}>
                                {errors.title}
                            </p>
                        )}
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
                            name="subtitle"
                            value={values.subtitle || ''}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            sx={TextInput}
                        />

                        {errors.subtitle && touched.subtitle && (
                            <p style={{ color: 'red', fontSize: '12px' }}>
                                {errors.subtitle}
                            </p>
                        )}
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
                                {values?.image ? (
                                    <img
                                        src={values.image}
                                        alt="Selected banner"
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
                                        id="bannerImageFile"
                                        style={{ display: 'none' }}
                                        onChange={handleImageChange}
                                    />

                                    <label
                                        htmlFor="bannerImageFile"
                                        className={productStyle.uploadBox}
                                    >
                                        {values.image ? 'Change Image' : 'Add Image'}
                                    </label>
                                </div>
                            </div>
                        </div>

                        {errors.image && touched.image && (
                            <p style={{ color: 'red', fontSize: '12px' }}>
                                {errors.image}
                            </p>
                        )}
                    </Box>

                    {/* Button Text and Button Link */}
                    <Box
                        sx={{
                            marginBottom: '10px',
                            display: 'flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            justifyContent: 'flex-start',
                            width: '100%',
                            alignItems: { xs: 'stretch', sm: 'flex-start' },
                            gap: { xs: '10px', sm: '15px' },
                        }}
                    >
                        {/* Button Text */}
                        <Box
                            sx={{
                                width: { xs: '100%', sm: '30%' },
                                minWidth: 0,
                            }}
                        >
                            <Typography sx={labelStyle}>
                                Button Text
                            </Typography>

                            <TextField
                                fullWidth
                                placeholder="Button Text"
                                type="text"
                                name="buttonText"
                                value={values.buttonText || ''}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                sx={TextInput}
                            />

                            {errors.buttonText && touched.buttonText && (
                                <p style={{ color: 'red', fontSize: '12px' }}>
                                    {errors.buttonText}
                                </p>
                            )}
                        </Box>

                        {/* Button Link */}
                        <Box
                            sx={{
                                width: { xs: '100%', sm: '70%' },
                                minWidth: 0,
                            }}
                        >
                            <Typography sx={labelStyle}>
                                Button Link
                            </Typography>

                            <Box
                                sx={{
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'stretch',
                                    minWidth: 0,
                                }}
                            >
                                <div
                                    className={appearancStyle.httpsStyle}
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
                                    name="buttonLink"
                                    value={values.buttonLink || ''}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    sx={{
                                        ...InputURL,
                                        minWidth: 0,
                                        '& .MuiInputBase-root': {
                                            minWidth: 0,
                                        },
                                    }}
                                />
                            </Box>

                            {/* Button link validation was commented out in the original code. */}
                        </Box>
                    </Box>
                </AccordionDetails>

                {/* Action Buttons */}
                <Box
                    sx={{
                        marginBottom: { xs: '12px', sm: '20px' },
                        marginRight: { xs: '12px', sm: '20px' },
                        marginLeft: { xs: '12px', sm: 0 },
                        display: 'flex',
                        justifyContent: 'flex-end',
                        flexWrap: 'wrap',
                        width: { xs: 'auto', sm: '100%' },
                        alignItems: 'center',
                        gap: '10px',
                    }}
                >
                    <Button
                        sx={custom}
                        onClick={resetForm}
                    >
                        Cancel
                    </Button>

                    <Button
                        sx={saveChanges}
                        onClick={handleSubmit}
                    >
                        Save Changes
                    </Button>
                </Box>
            </CustomAccordion>
        </div>
    );
}
