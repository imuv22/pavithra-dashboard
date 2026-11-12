
import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from "@mui/material/styles";
import { Box, Button, TextField } from '@mui/material';

import {
    custom,
    saveChanges,
    TextInput,
    InputURL
} from '../../MaterialsUI';

import { AddIcon, DeletIcon, ImageIcon } from '../../svg';
import productStyle from '../product/product.module.css';
import { useFormik } from 'formik';
import * as yup from "yup";
import api from '../../helper/Api';
import appearancStyle from './appearance.module.css';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addHeroBanner, getHeroBanner } from '../../redux/appearanceSlice';
import { unwrapResult } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import axios from 'axios';
import Toastify from '../../helper/Toastify';

const CustomAccordion = styled(Accordion)(({ theme }) => ({
    backgroundColor: '#fff',
    boxShadow: 'none',
    border: '1px solid #E0E2E7',
    borderRadius: '8px !important',
    width: '70%',
    overflow: 'visible',

    [theme.breakpoints.down('md')]: {
        width: '100%',
    },

    '&:before': {
        display: 'none',
    },
}));

export default function HeroBanner() {

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { heroBannerData } = useSelector(
        (state) => state.appearance
    );

    const viewHeroBanner = heroBannerData?.data?.banner;

    React.useEffect(() => {
        dispatch(getHeroBanner());
    }, [dispatch]);

    const schema = yup.object().shape({
        banner: yup.array().of(
            yup.object().shape({
                title: yup.string().required("Title is required"),
                image: yup.string().required("At least one image is required"),
                description: yup.string().required("Description is required"),
                buttonText: yup.string().required("Button text is required"),
            })
        ).min(1, "At least one slider is required"),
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
        setValues
    } = useFormik({
        initialValues: {
            banner: [
                {
                    title: '',
                    description: '',
                    image: '',
                    buttonText: '',
                    buttonLink: ''
                }
            ]
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            handleSubject(values);
        }
    });

    const handleSubject = async (value) => {
        try {
            const resultAction = await dispatch(addHeroBanner(value));

            unwrapResult(resultAction);

            navigate("/appearance/Appearance");
        } catch (error) {
            toast.error(error.message);
        }
    };

    React.useEffect(() => {
        if (viewHeroBanner) {
            setValues({
                banner: viewHeroBanner.map((item) => ({
                    title: item?.title || '',
                    description: item?.description || '',
                    image: item?.image || '',
                    buttonText: item?.buttonText || '',
                    buttonLink: item?.buttonLink || ''
                }))
            });
        }
    }, [viewHeroBanner, setValues]);

    // Image Upload
    const handleImageChange = async (e, index) => {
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
                            "Content-Type": file.type
                        }
                    });

                    setFieldValue(
                        `banner[${index}].image`,
                        data?.data?.url
                    );
                }
            }
        } catch (err) {
            console.log(err);
            Toastify.error("Error uploading file");
        }

        // Allows selecting the same file again.
        if (e.target) {
            e.target.value = '';
        }
    };

    const handleAddHeroBanner = () => {
        setFieldValue('banner', [
            ...values.banner,
            {
                title: '',
                description: '',
                image: '',
                buttonText: '',
                buttonLink: ''
            }
        ]);
    };

    const handleDeleteHeroBanner = (index) => {
        const updatedSliders = values.banner.filter(
            (_, i) => i !== index
        );

        setFieldValue('banner', updatedSliders);
    };

    return (
        <Box
            sx={{
                mt: 2.5,
                width: '100%',
                overflowX: 'hidden',
                boxSizing: 'border-box',
            }}
        >
            <CustomAccordion>

                {/* Accordion Header */}
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel1-content"
                    id="panel1-header"
                    sx={{
                        px: {
                            xs: 1.5,
                            sm: 2.5,
                        },
                        minHeight: 56,
                        '& .MuiSvgIcon-root': {
                            color: '#000000',
                        },
                    }}
                >
                    <Typography
                        component="span"
                        sx={{
                            fontWeight: 500,
                            fontFamily: 'Public Sans',
                            fontSize: '16px',
                            lineHeight: '28px',
                            letterSpacing: '0.005em',
                            textAlign: 'left',
                        }}
                    >
                        Hero Banner
                    </Typography>
                </AccordionSummary>

                {/* Banner Sliders */}
                {values.banner.map((banners, index) => (
                    <AccordionDetails
                        key={index}
                        sx={{
                            backgroundColor: '#F8F9FF',
                            height: 'fit-content',
                            padding: {
                                xs: '14px 12px',
                                sm: '18px 20px',
                                md: '18px 29px',
                            },
                            margin: {
                                xs: '0px 8px 12px',
                                sm: '0px 12px 16px',
                                md: '0px 20px 20px 19px',
                            },
                            borderRadius: '6px',
                            boxSizing: 'border-box',
                            minWidth: 0,
                        }}
                    >

                        {/* Slider Title */}
                        <Box sx={{ mb: 1.5, width: '100%' }}>
                            <Typography sx={labelStyle}>
                                Slider {index + 1} Title
                            </Typography>

                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'flex-start',
                                    alignItems: 'center',
                                    gap: 1,
                                    width: '100%',
                                }}
                            >
                                <TextField
                                    fullWidth
                                    placeholder="Enter"
                                    type="text"
                                    name={`banner[${index}].title`}
                                    value={banners.title || ''}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    sx={{
                                        ...TextInput,
                                        flex: 1,
                                        minWidth: 0,
                                    }}
                                />

                                <Box
                                    className={appearancStyle.deleteBackgroundStyle}
                                    onClick={() => handleDeleteHeroBanner(index)}
                                    sx={{
                                        flexShrink: 0,
                                        cursor: 'pointer',
                                    }}
                                >
                                    <DeletIcon />
                                </Box>
                            </Box>

                            {errors.banner?.[index]?.title &&
                                touched.banner?.[index]?.title && (
                                    <ErrorText>
                                        {errors.banner[index].title}
                                    </ErrorText>
                                )}
                        </Box>

                        {/* Banner Subtitle */}
                        <Box sx={{ mb: 1.5, width: '100%' }}>
                            <Typography sx={labelStyle}>
                                Banner Subtitle
                            </Typography>

                            <TextField
                                fullWidth
                                placeholder="Enter"
                                type="text"
                                name={`banner[${index}].description`}
                                value={banners.description || ''}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                sx={{
                                    ...TextInput,
                                    width: '100%',
                                }}
                            />

                            {errors.banner?.[index]?.description &&
                                touched.banner?.[index]?.description && (
                                    <ErrorText>
                                        {errors.banner[index].description}
                                    </ErrorText>
                                )}
                        </Box>

                        {/* Banner Image */}
                        <Box sx={{ mb: 1.5, width: '100%' }}>
                            <Typography sx={labelStyle}>
                                Banner Image
                            </Typography>

                            <Box
                                className={productStyle.imageUpload1}
                                sx={{
                                    width: '100%',
                                    maxWidth: '100%',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <Box
                                    className={productStyle.imageView}
                                    sx={{
                                        width: '100%',
                                        maxWidth: '100%',
                                        boxSizing: 'border-box',
                                        overflow: 'hidden',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        padding: {
                                            xs: '12px',
                                            sm: '16px',
                                        },
                                    }}
                                >
                                    {values.banner[index].image ? (
                                        <img
                                            src={values.banner[index].image}
                                            alt="Selected"
                                            style={{
                                                display: 'block',
                                                maxWidth: '100%',
                                                width: '200px',
                                                height: 'auto',
                                                maxHeight: '200px',
                                                objectFit: 'contain',
                                                marginTop: 0,
                                            }}
                                        />
                                    ) : (
                                        <>
                                            <ImageIcon />

                                            <Box sx={{ width: '100%' }}>
                                                <p
                                                    className={productStyle.uploadText}
                                                    style={{
                                                        marginTop: 10,
                                                        textAlign: 'center',
                                                    }}
                                                >
                                                    Drag and drop image here,
                                                    or click add image
                                                </p>
                                            </Box>
                                        </>
                                    )}

                                    <Box
                                        className={productStyle.pixel}
                                        sx={{ mt: 1.5 }}
                                    >
                                        <input
                                            type="file"
                                            accept="image/*"
                                            id={`imageFile-${index}`}
                                            style={{ display: 'none' }}
                                            onChange={(e) =>
                                                handleImageChange(e, index)
                                            }
                                        />

                                        <label
                                            htmlFor={`imageFile-${index}`}
                                            className={productStyle.uploadBox}
                                        >
                                            {values.banner[index].image
                                                ? 'Change Image'
                                                : 'Add Image'}
                                        </label>
                                    </Box>
                                </Box>
                            </Box>

                            {errors.banner?.[index]?.image &&
                                touched.banner?.[index]?.image && (
                                    <ErrorText>
                                        {errors.banner[index].image}
                                    </ErrorText>
                                )}
                        </Box>

                        {/* Button Link */}
                        <Box sx={{ width: '100%', mb: 1.5 }}>
                            <Typography sx={labelStyle}>
                                Button Link
                            </Typography>

                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: {
                                        xs: 'column',
                                        sm: 'row',
                                    },
                                    justifyContent: 'flex-start',
                                    width: '100%',
                                    alignItems: {
                                        xs: 'stretch',
                                        sm: 'center',
                                    },
                                    gap: 1.5,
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
                                        name={`banner[${index}].buttonText`}
                                        value={banners.buttonText || ''}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        sx={{
                                            ...TextInput,
                                            width: '100%',
                                        }}
                                    />

                                    {errors.banner?.[index]?.buttonText &&
                                        touched.banner?.[index]?.buttonText && (
                                            <ErrorText>
                                                {errors.banner[index].buttonText}
                                            </ErrorText>
                                        )}
                                </Box>

                                {/* Redirection Link */}
                                <Box
                                    sx={{
                                        width: {
                                            xs: '100%',
                                            sm: '70%',
                                        },
                                        minWidth: 0,
                                        display: 'flex',
                                        alignItems: 'center',
                                    }}
                                >
                                    <Box
                                        className={appearancStyle.httpsStyle}
                                        sx={{
                                            flexShrink: 0,
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        https://
                                    </Box>

                                    <TextField
                                        fullWidth
                                        placeholder="Add Redirection Link Here"
                                        type="text"
                                        name={`banner[${index}].buttonLink`}
                                        value={banners.buttonLink || ''}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        sx={{
                                            ...InputURL,
                                            flex: 1,
                                            minWidth: 0,
                                            width: '100%',
                                        }}
                                    />
                                </Box>
                            </Box>
                        </Box>

                    </AccordionDetails>
                ))}

                {/* Add Slider */}
                <Box
                    sx={{
                        mb: 2,
                        px: {
                            xs: 1.5,
                            sm: 2.5,
                        },
                    }}
                >
                    <Box
                        className={appearancStyle.addButtonStyle}
                        onClick={handleAddHeroBanner}
                        sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 1,
                            cursor: 'pointer',
                        }}
                    >
                        <AddIcon />
                        <span>Add Slider</span>
                    </Box>
                </Box>

                {/* Footer Buttons */}
                <Box
                    sx={{
                        mb: 2.5,
                        px: {
                            xs: 1.5,
                            sm: 2.5,
                        },
                        display: 'flex',
                        justifyContent: 'flex-end',
                        width: '100%',
                        alignItems: 'center',
                        gap: 1,
                        boxSizing: 'border-box',
                        flexWrap: 'wrap',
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
        </Box>
    );
}

const labelStyle = {
    fontWeight: 500,
    fontFamily: 'Public Sans',
    fontSize: '14px',
    lineHeight: '28px',
    letterSpacing: '0.005em',
    textAlign: 'left',
    color: '#777980',
};

const ErrorText = ({ children }) => (
    <Typography
        sx={{
            color: 'red',
            fontSize: '12px',
            mt: 0.5,
        }}
    >
        {children}
    </Typography>
);
