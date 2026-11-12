
import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from "@mui/material/styles";
import { Box, Button, TextField } from '@mui/material';
import { custom, saveChanges, TextInput } from '../../MaterialsUI';
import { useFormik } from 'formik';
import * as yup from "yup";
import { CrossIcon, ImageIcon } from '../../svg';
import appearancStyle from './appearance.module.css';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addTestimonials, getTestimonials } from '../../redux/appearanceSlice';
import { unwrapResult } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import api from '../../helper/Api';
import axios from 'axios';
import Toastify from '../../helper/Toastify';
import productStyle from '../product/product.module.css';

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

export default function Testimonials() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { testimonialsData } = useSelector((state) => state.appearance);
    const viewTestimonials = testimonialsData?.data;

    React.useEffect(() => {
        dispatch(getTestimonials());
    }, [dispatch]);

    const schema = yup.object().shape({
        image: yup.array().min(1, "At least one image is required"),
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
            customerName: '',
            image: [],
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            handleSubject(values);
        },
    });

    React.useEffect(() => {
        if (viewTestimonials) {
            setValues({
                customerName: viewTestimonials?.customerName || '',
                image: viewTestimonials?.image || [],
            });
        }
    }, [viewTestimonials, setValues]);

    const handleSubject = async (value) => {
        try {
            const resultAction = await dispatch(addTestimonials(value));
            unwrapResult(resultAction);
            navigate("/appearance/Appearance");
        } catch (error) {
            toast.error(error.message);
        }
    };

    // Upload multiple images
    const handleImageChange = async (e) => {
        const files = e.target?.files;

        if (!files || files.length === 0) return;

        try {
            const uploadedImages = [];

            for (let i = 0; i < files.length; i++) {
                const file = files[i];

                const body = {
                    key: `${Date.now()}_${file.name}`,
                    fileName: file.name,
                };

                const { data, status } = await api.getPutSignedUrl(body);

                if (status === 200) {
                    await axios.put(data.data?.preSigned, file, {
                        headers: {
                            "Content-Type": file.type,
                        },
                    });

                    const imageUrl = data?.data?.url;

                    if (imageUrl) {
                        uploadedImages.push(imageUrl);
                    }
                }
            }

            setFieldValue('image', [
                ...(values.image || []),
                ...uploadedImages,
            ]);

            e.target.value = null;
        } catch (err) {
            console.error("error", err);
            Toastify.error("Error uploading images");
        }
    };

    // Delete selected image
    const handleDeleteImage = (imageUrl, imgIndex) => {
        const updatedImages = values.image.filter(
            (_, index) => index !== imgIndex
        );

        setFieldValue("image", updatedImages);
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
                        Happy Clients
                    </Typography>
                </AccordionSummary>

                {/* Photos */}
                <Box
                    sx={{
                        margin: {
                            xs: '12px',
                            sm: '0 20px 20px 19px',
                        },
                        width: 'auto',
                        minWidth: 0,
                    }}
                >
                    <Typography
                        component="label"
                        className={productStyle.label}
                        sx={{
                            display: 'block',
                            marginBottom: 1,
                        }}
                    >
                        Photos
                    </Typography>

                    <Box
                        className={productStyle.imageUpload1test}
                        sx={{
                            width: '100%',
                            maxWidth: '100%',
                            boxSizing: 'border-box',
                        }}
                    >
                        <Box
                            className={productStyle.imageViewtest}
                            sx={{
                                width: '100%',
                                maxWidth: '100%',
                                boxSizing: 'border-box',
                                padding: { xs: 1.5, sm: 2 },
                                overflow: 'hidden',
                            }}
                        >
                            {values?.image?.length > 0 ? (
                                <>
                                    <Box
                                        className={productStyle.imageContainertest}
                                        sx={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: { xs: 1, sm: 2 },
                                            width: '100%',
                                            maxWidth: '100%',
                                        }}
                                    >
                                        {values.image.map((img, imgIndex) => (
                                            <Box
                                                key={imgIndex}
                                                className={productStyle.imageWrappertest}
                                                sx={{
                                                    position: 'relative',
                                                    width: {
                                                        xs: 'calc(50% - 6px)',
                                                        sm: '150px',
                                                    },
                                                    maxWidth: '100%',
                                                    boxSizing: 'border-box',
                                                }}
                                            >
                                                <Box
                                                    className={productStyle.deleteImageStyles}
                                                    sx={{
                                                        zIndex: 1,
                                                        cursor: 'pointer',
                                                    }}
                                                    onClick={() =>
                                                        handleDeleteImage(img, imgIndex)
                                                    }
                                                >
                                                    <CrossIcon />
                                                </Box>

                                                <img
                                                    src={img}
                                                    alt="Uploaded"
                                                    className={productStyle.inventoryImagetest}
                                                    style={{
                                                        width: '100%',
                                                        maxWidth: '100%',
                                                        height: 'auto',
                                                        objectFit: 'cover',
                                                    }}
                                                />
                                            </Box>
                                        ))}
                                    </Box>

                                    <Box
                                        className={productStyle.pixel}
                                        sx={{ marginTop: '10px' }}
                                    >
                                        <input
                                            type="file"
                                            accept="image/*"
                                            id="imageProfileFile"
                                            style={{ display: 'none' }}
                                            onChange={handleImageChange}
                                            multiple
                                        />

                                        <label
                                            htmlFor="imageProfileFile"
                                            className={productStyle.uploadBox}
                                        >
                                            Add Images
                                        </label>
                                    </Box>
                                </>
                            ) : (
                                <Box
                                    sx={{
                                        width: '100%',
                                        minHeight: { xs: '150px', sm: '200px' },
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        textAlign: 'center',
                                        padding: 2,
                                        boxSizing: 'border-box',
                                    }}
                                >
                                    <ImageIcon />

                                    <Typography
                                        className={productStyle.uploadText}
                                        sx={{
                                            marginTop: '10px',
                                            overflowWrap: 'anywhere',
                                        }}
                                    >
                                        Drag and drop image here, or click add image
                                    </Typography>

                                    <Box
                                        className={productStyle.pixel}
                                        sx={{ marginTop: '10px' }}
                                    >
                                        <input
                                            type="file"
                                            accept="image/*"
                                            id="imageProfileFile"
                                            style={{ display: 'none' }}
                                            onChange={handleImageChange}
                                            multiple
                                        />

                                        <label
                                            htmlFor="imageProfileFile"
                                            className={productStyle.uploadBox}
                                        >
                                            Add Images
                                        </label>
                                    </Box>
                                </Box>
                            )}
                        </Box>
                    </Box>

                    {errors?.image && touched?.image && (
                        <Typography
                            sx={{
                                color: 'red',
                                fontSize: '12px',
                                marginTop: 1,
                            }}
                        >
                            {errors.image}
                        </Typography>
                    )}
                </Box>

                {/* Customer Name */}
                <Box
                    sx={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: {
                            xs: '12px',
                            sm: '10px 20px',
                        },
                    }}
                >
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
                        Customer Name
                    </Typography>

                    <TextField
                        placeholder="Enter"
                        type="text"
                        name="customerName"
                        value={values.customerName || ''}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        sx={{
                            ...TextInput,
                            width: '100%',
                            maxWidth: '100%',
                        }}
                    />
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
