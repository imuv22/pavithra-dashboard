
import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { styled } from '@mui/material/styles';
import { Box, Button, TextField } from '@mui/material';
import { custom, InputURL, saveChanges } from '../../MaterialsUI';
import appearancStyle from './appearance.module.css';
import productStyle from '../product/product.module.css';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { AddIcon, ImageIcon } from '../../svg';
import api from '../../helper/Api';
import Toastify from '../../helper/Toastify';
import axios from 'axios';
import { addInstagram, getInstagram } from '../../redux/appearanceSlice';
import { unwrapResult } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

const CustomAccordion = styled(Accordion)(() => ({
    backgroundColor: '#fff',
    boxShadow: 'none',
    border: '1px solid #E0E2E7',
    borderRadius: '8px !important',
    width: '70%',
    overflow: 'visible',

    '@media (max-width: 1052px)': {
        width: '100%',
    },

    '&:before': {
        display: 'none',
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

export default function Instagram() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { instagramData } = useSelector((state) => state.appearance);
    const viewInsta = instagramData?.data?.instagram;

    React.useEffect(() => {
        dispatch(getInstagram());
    }, [dispatch]);

    const schema = yup.object().shape({
        instagram: yup.array().of(
            yup.object().shape({
                image1: yup.string().required('Image one is required'),
                image2: yup.string().required('Image two is required'),
                buttonLink: yup
                    .string()
                    .url('Invalid URL')
                    .required('Button link is required'),
            })
        ).min(1, 'At least one slider is required'),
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
            instagram: [
                {
                    image1: '',
                    image2: '',
                    buttonLink: '',
                },
            ],
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            handleSubject(values);
        },
    });

    React.useEffect(() => {
        if (viewInsta) {
            setValues({
                instagram: viewInsta.length
                    ? viewInsta.map((item) => ({
                        image1: item?.image1 || '',
                        image2: item?.image2 || '',
                        buttonLink: item?.buttonLink || '',
                    }))
                    : [{ image1: '', image2: '', buttonLink: '' }],
            });
        }
    }, [viewInsta, setValues]);

    const handleSubject = async (value) => {
        try {
            const resultAction = await dispatch(addInstagram(value));
            unwrapResult(resultAction);
            navigate('/appearance/Appearance');
        } catch (error) {
            toast.error(error?.message || 'Something went wrong');
        }
    };

    // Upload Image 1
    const handleImageOneChange = async (e, index) => {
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
                    headers: { 'Content-Type': file.type },
                });

                setFieldValue(`instagram[${index}].image1`, data?.data?.url);
            }
        } catch (err) {
            console.log(err);
            Toastify.error('Error uploading file');
        } finally {
            e.target.value = '';
        }
    };

    // Upload Image 2
    const handleImageTwoChange = async (e, index) => {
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
                    headers: { 'Content-Type': file.type },
                });

                setFieldValue(`instagram[${index}].image2`, data?.data?.url);
            }
        } catch (err) {
            console.log(err);
            Toastify.error('Error uploading file');
        } finally {
            e.target.value = '';
        }
    };

    const handleAddInstagram = () => {
        setFieldValue('instagram', [
            ...values.instagram,
            { image1: '', image2: '', buttonLink: '' },
        ]);
    };

    const handleDeleteInstagram = (index) => {
        if (values.instagram.length <= 1) {
            toast.error('At least one Instagram section is required');
            return;
        }

        const updatedInstagram = values.instagram.filter(
            (_, i) => i !== index
        );

        setFieldValue('instagram', updatedInstagram);
    };

    return (
        <div style={{ marginTop: 20, width: '100%' }}>
            <CustomAccordion>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="instagram-panel-content"
                    id="instagram-panel-header"
                    sx={{
                        minHeight: { xs: 52, sm: 64 },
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
                            fontSize: '16px',
                            lineHeight: '28px',
                        }}
                    >
                        Instagram
                    </Typography>
                </AccordionSummary>

                {values?.instagram?.map((insta, index) => (
                    <AccordionDetails
                        key={index}
                        sx={{
                            backgroundColor: '#F8F9FF',
                            height: 'fit-content',
                            padding: { xs: '12px', sm: '18px 20px', md: '18px 29px' },
                            margin: { xs: '0 8px 12px', sm: '0 15px 20px', md: '0 20px 20px 19px' },
                            boxSizing: 'border-box',
                            minWidth: 0,
                        }}
                    >
                        {/* Section heading and delete */}
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                mb: 1,
                            }}
                        >
                            <Typography
                                sx={{
                                    fontWeight: 600,
                                    fontSize: '14px',
                                    fontFamily: 'Public Sans',
                                    color: '#555',
                                }}
                            >
                                Instagram Image {index + 1}
                            </Typography>

                            <Button
                                onClick={() => handleDeleteInstagram(index)}
                                disabled={values.instagram.length <= 1}
                                sx={{
                                    minWidth: 'auto',
                                    color: '#D32F2F',
                                    padding: '5px',
                                    '&:disabled': {
                                        color: '#aaa',
                                    },
                                }}
                            >
                                <DeleteOutlineIcon />
                            </Button>
                        </Box>

                        {/* Image Upload Sections */}
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', sm: 'row' },
                                gap: { xs: 2, sm: 2.5 },
                                width: '100%',
                                minWidth: 0,
                                mb: 2,
                            }}
                        >
                            {/* Image 1 */}
                            <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
                                <Typography sx={labelStyle}>
                                    Image 1
                                </Typography>

                                <div
                                    className={productStyle.imageUpload1}
                                    style={{ width: '100%', boxSizing: 'border-box' }}
                                >
                                    <div
                                        className={productStyle.imageView}
                                        style={{
                                            width: '100%',
                                            boxSizing: 'border-box',
                                            padding: 12,
                                        }}
                                    >
                                        {insta.image1 ? (
                                            <img
                                                src={insta.image1}
                                                alt="Instagram image 1"
                                                style={{
                                                    display: 'block',
                                                    width: '100%',
                                                    maxWidth: 250,
                                                    height: 'auto',
                                                    aspectRatio: '5 / 4',
                                                    objectFit: 'cover',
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
                                                id={`imageOneFile-${index}`}
                                                style={{ display: 'none' }}
                                                onChange={(e) =>
                                                    handleImageOneChange(e, index)
                                                }
                                            />

                                            <label
                                                htmlFor={`imageOneFile-${index}`}
                                                className={productStyle.uploadBox}
                                            >
                                                {insta.image1 ? 'Change Image' : 'Add Image'}
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {errors.instagram?.[index]?.image1 &&
                                    touched.instagram?.[index]?.image1 && (
                                        <p style={{ color: 'red', fontSize: 12 }}>
                                            {errors.instagram[index].image1}
                                        </p>
                                    )}
                            </Box>

                            {/* Image 2 */}
                            <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
                                <Typography sx={labelStyle}>
                                    Image 2
                                </Typography>

                                <div
                                    className={productStyle.imageUpload1}
                                    style={{ width: '100%', boxSizing: 'border-box' }}
                                >
                                    <div
                                        className={productStyle.imageView}
                                        style={{
                                            width: '100%',
                                            boxSizing: 'border-box',
                                            padding: 12,
                                        }}
                                    >
                                        {insta.image2 ? (
                                            <img
                                                src={insta.image2}
                                                alt="Instagram image 2"
                                                style={{
                                                    display: 'block',
                                                    width: '100%',
                                                    maxWidth: 250,
                                                    height: 'auto',
                                                    aspectRatio: '5 / 4',
                                                    objectFit: 'cover',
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
                                                id={`imageTwoFile-${index}`}
                                                style={{ display: 'none' }}
                                                onChange={(e) =>
                                                    handleImageTwoChange(e, index)
                                                }
                                            />

                                            <label
                                                htmlFor={`imageTwoFile-${index}`}
                                                className={productStyle.uploadBox}
                                            >
                                                {insta.image2 ? 'Change Image' : 'Add Image'}
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {errors.instagram?.[index]?.image2 &&
                                    touched.instagram?.[index]?.image2 && (
                                        <p style={{ color: 'red', fontSize: 12 }}>
                                            {errors.instagram[index].image2}
                                        </p>
                                    )}
                            </Box>
                        </Box>

                        {/* Button Link */}
                        <Box sx={{ marginBottom: '10px', width: '100%', minWidth: 0 }}>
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
                                <Box
                                    className={appearancStyle.httpsStyle}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        flexShrink: 0,
                                        padding: { xs: '0 8px', sm: '0 12px' },
                                    }}
                                >
                                    https://
                                </Box>

                                <TextField
                                    fullWidth
                                    placeholder="Add Redirection Link Here"
                                    type="text"
                                    name={`instagram[${index}].buttonLink`}
                                    value={insta.buttonLink || ''}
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

                            {errors.instagram?.[index]?.buttonLink &&
                                touched.instagram?.[index]?.buttonLink && (
                                    <div style={{ color: 'red', fontSize: 12 }}>
                                        {errors.instagram[index].buttonLink}
                                    </div>
                                )}
                        </Box>
                    </AccordionDetails>
                ))}

                {/* Add Another */}
                <Box
                    sx={{
                        margin: { xs: '12px', sm: '0 20px 20px' },
                    }}
                >
                    <div
                        className={appearancStyle.addButtonStyle}
                        onClick={handleAddInstagram}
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
