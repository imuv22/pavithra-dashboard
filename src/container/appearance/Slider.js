
import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from "@mui/material/styles";
import { Box, Button, TextField } from '@mui/material';
import { custom, InputURL, saveChanges, TextArea, TextInput } from '../../MaterialsUI';
import { AddIcon, DeletIcon, ImageIcon } from '../../svg';
import appearancStyle from './appearance.module.css';
import productStyle from '../product/product.module.css';
import { useFormik } from 'formik';
import * as yup from "yup";
import api from '../../helper/Api';
import { useDispatch } from 'react-redux';
import { addSliders } from '../../redux/appearanceSlice';
import { unwrapResult } from '@reduxjs/toolkit';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import Toastify from '../../helper/Toastify';

const CustomAccordion = styled(Accordion)(({ theme }) => ({
    backgroundColor: '#fff',
    boxShadow: 'none',
    border: '1px solid #E0E2E7',
    borderRadius: '8px !important',
    width: '70%',
    maxWidth: '100%',
    overflow: 'visible',

    [theme.breakpoints.down('md')]: {
        width: '100%',
    },

    '&:before': {
        display: 'none',
    },
}));

export default function Slider() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const schema = yup.object().shape({
        sliders: yup.array().of(
            yup.object().shape({
                title: yup.string().required("Title is required"),
                image: yup.string().required("At least one image is required"),
                description: yup.string().required("Description is required"),
                buttonText: yup.string().required("Button text is required"),
                buttonLink: yup.string().url("Invalid URL").required("Button link is required"),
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
        resetForm
    } = useFormik({
        initialValues: {
            sliders: [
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
            const resultAction = await dispatch(addSliders(value));
            unwrapResult(resultAction);
            navigate("/appearance/Appearance");
        } catch (error) {
            toast.error(error.message);
        }
    };

    // Media Image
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
                        headers: { "Content-Type": file.type }
                    });

                    setFieldValue(`sliders[${index}].image`, data?.data?.url);
                }
            }
        } catch (err) {
            console.log(err);
            Toastify.error("Error uploading file");
        }
    };

    const handleAddSlider = () => {
        setFieldValue('sliders', [
            ...values.sliders,
            {
                title: '',
                description: '',
                image: '',
                buttonText: '',
                buttonLink: ''
            }
        ]);
    };

    const handleDeleteSlider = (index) => {
        const updatedSliders = values.sliders.filter((_, i) => i !== index);
        setFieldValue('sliders', updatedSliders);
    };

    return (
        <Box
            sx={{
                marginTop: { xs: '12px', sm: '20px' },
                width: '100%',
                maxWidth: '100%',
                boxSizing: 'border-box',
                overflowX: 'hidden',
            }}
        >
            <CustomAccordion>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel1-content"
                    id="panel1-header"
                    sx={{
                        minHeight: { xs: '52px', sm: '64px' },
                        px: { xs: 1.5, sm: 2.5 },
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
                            fontSize: { xs: '14px', sm: '16px' },
                            lineHeight: '28px',
                            letterSpacing: '0.005em',
                            textAlign: 'left',
                        }}
                    >
                        Sliders
                    </Typography>
                </AccordionSummary>

                {values.sliders.map((slider, index) => (
                    <AccordionDetails
                        key={index}
                        sx={{
                            backgroundColor: '#F8F9FF',
                            height: 'fit-content',
                            padding: { xs: '14px 12px', sm: '18px 29px' },
                            margin: { xs: '0 8px 12px', sm: '0 20px 20px 19px' },
                            width: 'auto',
                            boxSizing: 'border-box',
                            minWidth: 0,
                        }}
                    >
                        {/* Slider Title */}
                        <Box sx={{ marginBottom: '10px', width: '100%', minWidth: 0 }}>
                            <Typography
                                sx={{
                                    fontWeight: '500',
                                    fontFamily: 'Public Sans',
                                    fontSize: '14px',
                                    lineHeight: '28px',
                                    letterSpacing: '0.005em',
                                    textAlign: 'left',
                                    color: '#777980',
                                }}
                            >
                                Slider {index + 1}
                            </Typography>

                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: { xs: 'column', sm: 'row' },
                                    justifyContent: 'flex-start',
                                    alignItems: { xs: 'stretch', sm: 'center' },
                                    gap: '10px',
                                    width: '100%',
                                    minWidth: 0,
                                }}
                            >
                                <TextField
                                    placeholder="Enter"
                                    type="text"
                                    name={`sliders[${index}].title`}
                                    value={slider.title}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    sx={{
                                        ...TextInput,
                                        width: { xs: '100%', sm: 'auto' },
                                        flex: 1,
                                        minWidth: 0,
                                    }}
                                />

                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1,
                                        flexWrap: 'wrap',
                                    }}
                                >
                                    {errors.sliders?.[index]?.title &&
                                        touched.sliders?.[index]?.title && (
                                            <Typography
                                                sx={{ color: 'red', fontSize: '12px' }}
                                            >
                                                {errors.sliders[index].title}
                                            </Typography>
                                        )}

                                    <Box
                                        className={appearancStyle.deleteBackgroundStyle}
                                        onClick={() => handleDeleteSlider(index)}
                                        sx={{
                                            cursor: 'pointer',
                                            flexShrink: 0,
                                        }}
                                    >
                                        <DeletIcon />
                                    </Box>
                                </Box>
                            </Box>
                        </Box>

                        {/* Description */}
                        <Box sx={{ marginBottom: '10px', width: '100%', minWidth: 0 }}>
                            <Typography
                                sx={{
                                    fontWeight: '500',
                                    fontFamily: 'Public Sans',
                                    fontSize: '14px',
                                    lineHeight: '28px',
                                    letterSpacing: '0.005em',
                                    textAlign: 'left',
                                    color: '#777980',
                                }}
                            >
                                Description
                            </Typography>

                            <TextField
                                placeholder="Enter"
                                type="text"
                                name={`sliders[${index}].description`}
                                value={slider.description}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                sx={{
                                    ...TextArea,
                                    width: '100%',
                                    minWidth: 0,
                                }}
                                multiline
                                rows={4}
                                fullWidth
                            />

                            {errors.sliders?.[index]?.description &&
                                touched.sliders?.[index]?.description && (
                                    <Typography sx={{ color: 'red', fontSize: '12px' }}>
                                        {errors.sliders[index].description}
                                    </Typography>
                                )}
                        </Box>

                        {/* Slider Image */}
                        <Box sx={{ marginBottom: '10px', width: '100%', minWidth: 0 }}>
                            <Typography
                                sx={{
                                    fontWeight: '500',
                                    fontFamily: 'Public Sans',
                                    fontSize: '14px',
                                    lineHeight: '28px',
                                    letterSpacing: '0.005em',
                                    textAlign: 'left',
                                    color: '#777980',
                                }}
                            >
                                Slider {index + 1} Image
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
                                        minHeight: { xs: '150px', sm: '200px' },
                                        boxSizing: 'border-box',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: { xs: 1.5, sm: 2 },
                                        overflow: 'hidden',
                                    }}
                                >
                                    {values.sliders[index].image ? (
                                        <img
                                            src={values.sliders[index].image}
                                            alt="Selected"
                                            style={{
                                                maxWidth: '100%',
                                                width: '200px',
                                                height: 'auto',
                                                maxHeight: '200px',
                                                objectFit: 'contain',
                                                marginTop: '0px',
                                            }}
                                        />
                                    ) : (
                                        <>
                                            <ImageIcon />

                                            <Box sx={{ width: '100%', textAlign: 'center' }}>
                                                <p
                                                    className={productStyle.uploadText}
                                                    style={{
                                                        marginTop: 10,
                                                        padding: '0 8px',
                                                        overflowWrap: 'anywhere',
                                                    }}
                                                >
                                                    Drag and drop image here, or click add image
                                                </p>
                                            </Box>

                                            <Box
                                                className={productStyle.pixel}
                                                sx={{ marginTop: '10px' }}
                                            >
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    id={`imageFile-${index}`}
                                                    style={{ display: 'none' }}
                                                    onChange={(e) => handleImageChange(e, index)}
                                                />

                                                <label
                                                    htmlFor={`imageFile-${index}`}
                                                    className={productStyle.uploadBox}
                                                >
                                                    Add Image
                                                </label>
                                            </Box>
                                        </>
                                    )}
                                </Box>
                            </Box>

                            {errors.sliders?.[index]?.image &&
                                touched.sliders?.[index]?.image && (
                                    <Typography sx={{ color: 'red', fontSize: '12px' }}>
                                        {errors.sliders[index].image}
                                    </Typography>
                                )}
                        </Box>

                        {/* Button Link */}
                        <Typography
                            sx={{
                                fontWeight: '500',
                                fontFamily: 'Public Sans',
                                fontSize: '14px',
                                lineHeight: '28px',
                                letterSpacing: '0.005em',
                                textAlign: 'left',
                                color: '#777980',
                            }}
                        >
                            Button Link
                        </Typography>

                        <Box
                            sx={{
                                marginBottom: '10px',
                                display: 'flex',
                                flexDirection: { xs: 'column', sm: 'row' },
                                justifyContent: 'flex-start',
                                width: '100%',
                                alignItems: { xs: 'stretch', sm: 'center' },
                                gap: '10px',
                                minWidth: 0,
                            }}
                        >
                            <Box
                                sx={{
                                    width: { xs: '100%', sm: '30%' },
                                    minWidth: 0,
                                }}
                            >
                                <TextField
                                    placeholder="Button Text"
                                    type="text"
                                    name={`sliders[${index}].buttonText`}
                                    value={slider.buttonText || ''}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    sx={{
                                        ...TextInput,
                                        width: '100%',
                                    }}
                                />

                                {errors.sliders?.[index]?.buttonText &&
                                    touched.sliders?.[index]?.buttonText && (
                                        <Typography sx={{ color: 'red', fontSize: '12px' }}>
                                            {errors.sliders[index].buttonText}
                                        </Typography>
                                    )}
                            </Box>

                            <Box
                                sx={{
                                    width: '100%',
                                    minWidth: 0,
                                    display: 'flex',
                                    flexDirection: 'row',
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
                                    placeholder="Add Redirection Link Here"
                                    type="text"
                                    name={`sliders[${index}].buttonLink`}
                                    value={slider.buttonLink || ''}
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

                            {errors.sliders?.[index]?.buttonLink &&
                                touched.sliders?.[index]?.buttonLink && (
                                    <Typography sx={{ color: 'red', fontSize: '12px' }}>
                                        {errors.sliders[index].buttonLink}
                                    </Typography>
                                )}
                        </Box>
                    </AccordionDetails>
                ))}

                {/* Add Slider */}
                <Box
                    sx={{
                        margin: { xs: '12px', sm: '0 20px 20px' },
                    }}
                >
                    <Box
                        className={appearancStyle.addButtonStyle}
                        onClick={handleAddSlider}
                        sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 1,
                            cursor: 'pointer',
                            maxWidth: '100%',
                        }}
                    >
                        <AddIcon />
                        <span>Add Slider</span>
                    </Box>
                </Box>

                {/* Action Buttons */}
                <Box
                    sx={{
                        marginBottom: { xs: '12px', sm: '20px' },
                        marginRight: { xs: '12px', sm: '20px' },
                        marginLeft: { xs: '12px', sm: 0 },
                        display: 'flex',
                        justifyContent: 'flex-end',
                        flexDirection: { xs: 'column-reverse', sm: 'row' },
                        width: { xs: 'auto', sm: '100%' },
                        alignItems: 'stretch',
                        gap: '10px',
                    }}
                >
                    <Button
                        sx={{
                            ...custom,
                            width: { xs: '100%', sm: 'auto' },
                        }}
                        onClick={resetForm}
                    >
                        Cancel
                    </Button>

                    <Button
                        sx={{
                            ...saveChanges,
                            width: { xs: '100%', sm: 'auto' },
                        }}
                        onClick={handleSubmit}
                    >
                        Save Changes
                    </Button>
                </Box>
            </CustomAccordion>
        </Box>
    );
}
