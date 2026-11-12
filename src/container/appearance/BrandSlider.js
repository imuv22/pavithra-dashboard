import * as React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { styled } from "@mui/material/styles";
import { Box, Button, TextField } from '@mui/material';
import { custom, saveChanges, TextInput } from '../../MaterialsUI';
import { DeletIcon, PlusIcon } from '../../svg';
import appearancStyle from './appearance.module.css';
import { useFormik } from 'formik';
import * as yup from "yup";
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { unwrapResult } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import { addBrandSlider, getBrandSlider } from '../../redux/appearanceSlice';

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
}));

// Label style (unchanged from the original)
const labelSx = {
    fontWeight: '500',
    fontFamily: 'Public Sans',
    fontSize: '14px',
    lineHeight: '28px',
    letterSpacing: '0.005em',
    textAlign: 'left',
    color: '#777980',
};

// Body padding / margin: tighter on phones, original on tablet and desktop
const detailsSx = {
    backgroundColor: '#F8F9FF',
    height: 'fit-content',
    padding: { xs: '14px', sm: '18px 29px' },
    margin: { xs: '0 12px 16px', sm: '0px 20px 20px 19px' },
};

// Footer buttons: share the width on phones
const footerSx = {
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
        '& .MuiButton-root': { flex: 1 },
    },
};

// Input that fills the leftover row width on phones
const growInputSx = [
    TextInput,
    { '@media (max-width:599px)': { flex: 1, minWidth: 0, width: 'auto' } },
];

export default function BrandSlider() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { brandSliderData } = useSelector((state) => state.appearance);

    React.useEffect(() => {
        dispatch(getBrandSlider());
    }, [dispatch]);

    const schema = yup.object().shape({
        brandSliders: yup.array().min(1, "At least one slider is required"),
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
    } = useFormik({
        initialValues: {
            brandSliders: [],
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            handleSubject(values);
        },
    });

    const handleSubject = async (value) => {
        try {
            const resultAction = await dispatch(addBrandSlider(value));
            unwrapResult(resultAction);
            navigate("/appearance/Appearance");
        } catch (error) {
            toast.error(error.message);
        }
    };

    React.useEffect(() => {
        if (brandSliderData.length > 0) {
            setFieldValue("brandSliders", brandSliderData.map(brand => brand));
        }
    }, [brandSliderData, setFieldValue]);

    React.useEffect(() => {
        if (values.brandSliders.length === 0) {
            setFieldValue("brandSliders", [""]); // Ensures at least one input field
        }
    }, []);

    const handleAddBrandSlider = () => {
        setFieldValue("brandSliders", [...values.brandSliders, ""]);
    };

    const handleRemoveBrandSlider = (index) => {
        const updatedSliders = values.brandSliders.filter((_, i) => i !== index);
        setFieldValue('brandSliders', updatedSliders);
    };

    return (
        <div style={{ marginTop: 20 }}>
            <CustomAccordion>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel1-content"
                    id="panel1-header"
                    sx={{
                        '& .MuiSvgIcon-root': { color: '#000000' },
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
                        Brand Slider
                    </Typography>
                </AccordionSummary>

                {values.brandSliders.length > 0 && values.brandSliders.map((brand, index) => (
                    <AccordionDetails key={index} sx={detailsSx}>
                        <Box sx={{ marginBottom: '10px' }}>
                            <Typography sx={labelSx}>Brand Name</Typography>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'flex-start',
                                alignItems: 'center',
                                gap: '10px',
                            }}>
                                <TextField
                                    placeholder='Enter'
                                    type={'text'}
                                    name={`brandSliders.${index}`}
                                    value={values.brandSliders[index] || ""}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    sx={growInputSx}
                                />

                                <div
                                    className={appearancStyle.deleteBackgroundStyle}
                                    onClick={() => handleRemoveBrandSlider(index)}
                                    style={{ flexShrink: 0, cursor: 'pointer' }}
                                >
                                    <DeletIcon />
                                </div>
                            </div>
                            {errors.brandSliders?.[index] && touched.brandSliders?.[index] && (
                                <p style={{ color: "red", fontSize: "12px" }}>
                                    {errors.brandSliders[index]}
                                </p>
                            )}
                        </Box>
                    </AccordionDetails>
                ))}

                <div
                    className={appearancStyle.addBackgroundStyle}
                    onClick={handleAddBrandSlider}
                    style={{ marginLeft: 20, cursor: 'pointer' }}
                >
                    <PlusIcon />
                </div>

                <Box sx={footerSx}>
                    <Button sx={custom} onClick={resetForm}>Cancel</Button>
                    <Button sx={saveChanges} onClick={handleSubmit}>Save Changes</Button>
                </Box>
            </CustomAccordion>
        </div>
    );
}