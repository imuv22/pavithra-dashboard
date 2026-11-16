
import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from "@mui/material/styles";
import { Box, Button, TextField } from '@mui/material';
import { custom, saveChanges, TextArea, TextInput } from '../../MaterialsUI';
import appearancStyle from './appearance.module.css';
import productStyle from '../product/product.module.css';
import { useFormik } from 'formik';
import * as yup from "yup";
import { ImageIcon } from '../../svg';
import api from '../../helper/Api';
import { addAboutus, getAboutus } from '../../redux/appearanceSlice';
import { useDispatch, useSelector } from 'react-redux';
import { unwrapResult } from '@reduxjs/toolkit';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Toastify from '../../helper/Toastify';
import axios from 'axios';

const CustomAccordion = styled(Accordion)(({ theme }) => ({
    backgroundColor: '#fff',
    boxShadow: 'none',
    border: '1px solid #E0E2E7',
    borderRadius: '8px !important',
    width: '70%',
    overflow: 'visible',

    '@media (max-width: 1052px)': {
        width: '100%',
    },

    '@media (max-width: 599px)': {
        width: '100%',
        margin: '0 !important',
        boxSizing: 'border-box',
    },
}));





// Shared label style
const labelSx = {
    fontWeight: '500',
    fontFamily: 'Public Sans',
    fontSize: '14px',
    lineHeight: '28px',
    letterSpacing: '0.005em',
    textAlign: 'left',
    color: '#777980',
};

// Responsive uploader
const uploaderBoxSx = {
    minWidth: 0,
    '@media (max-width:599px)': {
        width: '100%',
        '& > div, & > div > div': {
            width: '100% !important',
            minWidth: 0,
            boxSizing: 'border-box',
        },
    },
};

export default function AboutUs() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { aboutUsData } = useSelector((state) => state.appearance);

    const viewAboutus = aboutUsData?.data;

    React.useEffect(() => {
        dispatch(getAboutus());
    }, [dispatch]);

    const schema = yup.object().shape({
        title: yup.string().required("Title is required"),
        description: yup.string().required("Description is required"),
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
            title: "",
            description: "",
            image1: '',
            image2: '',
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            handleSubject(values);
        },
    });

    React.useEffect(() => {
        if (viewAboutus) {
            setValues({
                title: viewAboutus?.title,
                description: viewAboutus?.description,
                image1: viewAboutus?.image1,
                image2: viewAboutus?.image2,
            });
        }
    }, [viewAboutus, setValues]);

    const handleSubject = async (value) => {
        try {
            const resultAction = await dispatch(addAboutus(value));
            unwrapResult(resultAction);
            navigate("/appearance/Appearance");
        } catch (error) {
            toast.error(error.message);
        }
    };

    const handleImageChange = async (e, attribute, repo) => {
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
                            "Content-Type": file.type,
                        },
                    });

                    setFieldValue('image1', data?.data?.url);
                }
            }
        } catch (err) {
            console.log(err);
            Toastify.error("Error uploading file");
        }
    };

    const handleImage2Change = async (e, attribute, repo) => {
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
                            "Content-Type": file.type,
                        },
                    });

                    setFieldValue('image2', data?.data?.url);
                }
            }
        } catch (err) {
            console.log(err);
            Toastify.error("Error uploading file");
        }
    };

    return (
        <div className={appearancStyle.aboutUsPage}>

            <CustomAccordion>

                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel1-content"
                    id="panel1-header"
                    sx={{
                        minHeight: 56,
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
                        About Us
                    </Typography>
                </AccordionSummary>

                <AccordionDetails
                    sx={{
                        backgroundColor: '#F8F9FF',
                        height: 'fit-content',
                        padding: {
                            xs: '14px',
                            sm: '18px 29px'
                        },
                        margin: {
                            xs: '0 12px 16px',
                            sm: '0px 20px 20px 19px'
                        },
                        boxSizing: 'border-box',
                    }}
                >

                    {/* Title */}
                    <Box sx={{ marginBottom: '10px', width: '100%' }}>
                        <Typography sx={labelSx}>
                            Title
                        </Typography>

                        <TextField
                            placeholder='Enter'
                            type={'text'}
                            name="title"
                            value={values.title || ''}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            sx={[
                                TextInput,
                                {
                                    width: '100%',
                                    maxWidth: '100%',
                                    boxSizing: 'border-box',
                                }
                            ]}
                        />

                        {errors.title && touched.title && (
                            <p style={{ color: "red", fontSize: "12px" }}>
                                {errors.title}
                            </p>
                        )}
                    </Box>

                    {/* Description */}
                    <Box sx={{ marginBottom: '10px', width: '100%' }}>
                        <Typography sx={labelSx}>
                            Description
                        </Typography>

                        <TextField
                            placeholder='Enter'
                            type={'text'}
                            name="description"
                            value={values.description || ''}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            sx={[
                                TextArea,
                                {
                                    width: '100%',
                                    maxWidth: '100%',
                                    boxSizing: 'border-box',
                                }
                            ]}
                            multiline
                            rows={4}
                        />

                        {errors.description && touched.description && (
                            <p style={{ color: "red", fontSize: "12px" }}>
                                {errors.description}
                            </p>
                        )}
                    </Box>

                    {/* Images */}
                    <Box
                        sx={{
                            marginBottom: '10px',
                            display: 'flex',
                            gap: '10px',
                            alignItems: {
                                xs: 'stretch',
                                sm: 'center'
                            },
                            flexDirection: {
                                xs: 'column',
                                sm: 'row'
                            },
                            width: '100%',
                            minWidth: 0,
                        }}
                    >

                        {/* Image 1 */}
                        <Box sx={uploaderBoxSx}>
                            <Typography sx={labelSx}>
                                Image 1
                            </Typography>

                            <div className={productStyle.imageUpload1}>
                                <div className={productStyle.imageView}>

                                    {values?.image1?.length > 0 ? (
                                        <div>
                                            <img
                                                src={values.image1}
                                                alt="Selected"
                                                style={{
                                                    maxWidth: '100%',
                                                    marginTop: '0px',
                                                    width: 200,
                                                    height: 100,
                                                    objectFit: 'cover'
                                                }}
                                            />
                                        </div>
                                    ) : (
                                        <>
                                            <ImageIcon />

                                            <div>
                                                <p
                                                    className={productStyle.uploadText}
                                                    style={{ marginTop: 10 }}
                                                >
                                                    Drag and drop image here, or click add image
                                                </p>
                                            </div>
                                        </>
                                    )}

                                    <div>
                                        {values?.image1?.length > 0 && (
                                            <p
                                                className={productStyle.uploadText}
                                                style={{ marginTop: 10 }}
                                            >
                                                Drag and drop image here, or click add image
                                            </p>
                                        )}
                                    </div>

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
                                            {values?.image1?.length > 0
                                                ? 'Change Image'
                                                : 'Add Image'}
                                        </label>
                                    </div>

                                </div>
                            </div>
                        </Box>

                        {/* Image 2 */}
                        <Box sx={uploaderBoxSx}>
                            <Typography sx={labelSx}>
                                Image 2
                            </Typography>

                            <div className={productStyle.imageUpload1}>
                                <div className={productStyle.imageView}>

                                    {values?.image2?.length > 0 ? (
                                        <div>
                                            <img
                                                src={values.image2}
                                                alt="Selected"
                                                style={{
                                                    maxWidth: '100%',
                                                    marginTop: '0px',
                                                    width: 200,
                                                    height: 100,
                                                    objectFit: 'cover'
                                                }}
                                            />
                                        </div>
                                    ) : (
                                        <>
                                            <ImageIcon />

                                            <div>
                                                <p
                                                    className={productStyle.uploadText}
                                                    style={{ marginTop: 10 }}
                                                >
                                                    Drag and drop image here, or click add image
                                                </p>
                                            </div>
                                        </>
                                    )}

                                    <div>
                                        {values?.image2?.length > 0 && (
                                            <p
                                                className={productStyle.uploadText}
                                                style={{ marginTop: 10 }}
                                            >
                                                Drag and drop image here, or click add image
                                            </p>
                                        )}
                                    </div>

                                    <div
                                        className={productStyle.pixel}
                                        style={{ marginTop: 10 }}
                                    >
                                        <input
                                            type="file"
                                            accept="image/*"
                                            id="imageTwoFile"
                                            style={{ display: 'none' }}
                                            onChange={handleImage2Change}
                                        />

                                        <label
                                            htmlFor="imageTwoFile"
                                            className={productStyle.uploadBox}
                                        >
                                            {values?.image2?.length > 0
                                                ? 'Change Image'
                                                : 'Add Image'}
                                        </label>
                                    </div>

                                </div>
                            </div>

                            {errors.image && touched.image && (
                                <p style={{ color: "red", fontSize: "12px" }}>
                                    {errors.image}
                                </p>
                            )}
                        </Box>

                    </Box>

                </AccordionDetails>

                {/* Footer buttons */}
                <Box
                    sx={{
                        marginBottom: '20px',
                        marginRight: '20px',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        width: '100%',
                        alignItems: 'center',
                        gap: '10px',

                        '@media (max-width:599px)': {
                            marginRight: 0,
                            padding: '0 12px',
                            boxSizing: 'border-box',
                            '& .MuiButton-root': {
                                flex: 1,
                                minWidth: 0,
                            },
                        },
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
