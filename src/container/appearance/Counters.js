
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
import { AddIcon, DeletIcon } from '../../svg';
import appearancStyle from './appearance.module.css';
import { unwrapResult } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { addCounters, getCounters } from '../../redux/appearanceSlice';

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

export default function Counters() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { countersData } = useSelector((state) => state.appearance);
    const viewCounters = countersData?.data?.counters;

    React.useEffect(() => {
        dispatch(getCounters());
    }, [dispatch]);

    const schema = yup.object().shape({
        counters: yup.array().of(
            yup.object().shape({
                name: yup.string().required("Name is required"),
                counts: yup.number()
                    .typeError("Count must be a number")
                    .min(1, "Count is required")
                    .required("Count is required"),
            })
        ).min(1, "At least one counter is required"),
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
            counters: [
                {
                    name: '',
                    counts: 0,
                }
            ]
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            handleSubject(values);
        }
    });

    React.useEffect(() => {
        if (viewCounters) {
            setValues({
                counters: viewCounters.map((item) => ({
                    name: item?.name || '',
                    counts: item?.counts || 0,
                }))
            });
        }
    }, [viewCounters, setValues]);

    const handleSubject = async (value) => {
        try {
            const resultAction = await dispatch(addCounters(value));

            unwrapResult(resultAction);

            navigate("/appearance/Appearance");
        } catch (error) {
            toast.error(error.message);
        }
    };

    const handleAddHeroBanner = () => {
        setFieldValue('counters', [
            ...values.counters,
            { name: '', counts: 0 }
        ]);
    };

    const handleRemoveCounter = (index) => {
        const updatedCounters = values.counters.filter(
            (_, i) => i !== index
        );

        setFieldValue('counters', updatedCounters);
    };

    return (
        <Box
            sx={{
                mt: 2.5,
                width: '100%',
                overflowX: 'hidden',
            }}
        >
            <CustomAccordion>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel1-content"
                    id="panel1-header"
                    sx={{
                        minHeight: 56,
                        px: { xs: 2, sm: 2.5 },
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
                        Counters
                    </Typography>
                </AccordionSummary>

                {values?.counters?.map((count, index) => (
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
                        }}
                    >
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
                                gap: {
                                    xs: 1.5,
                                    sm: 2,
                                },
                            }}
                        >
                            {/* Name */}
                            <Box
                                sx={{
                                    width: {
                                        xs: '100%',
                                        sm: '50%',
                                    },
                                    minWidth: 0,
                                }}
                            >
                                <Typography
                                    sx={{
                                        fontWeight: 500,
                                        fontFamily: 'Public Sans',
                                        fontSize: '14px',
                                        lineHeight: '28px',
                                        letterSpacing: '0.005em',
                                        color: '#777980',
                                    }}
                                >
                                    Name
                                </Typography>

                                <TextField
                                    fullWidth
                                    placeholder="Enter"
                                    type="text"
                                    name={`counters[${index}].name`}
                                    value={count.name || ''}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    sx={{
                                        ...TextInput,
                                        width: '100%',
                                    }}
                                />

                                {errors.counters?.[index]?.name &&
                                    touched.counters?.[index]?.name && (
                                        <Typography
                                            sx={{
                                                color: 'red',
                                                fontSize: '12px',
                                                mt: 0.5,
                                            }}
                                        >
                                            {errors.counters[index].name}
                                        </Typography>
                                    )}
                            </Box>

                            {/* Counts */}
                            <Box
                                sx={{
                                    width: {
                                        xs: '100%',
                                        sm: '50%',
                                    },
                                    minWidth: 0,
                                }}
                            >
                                <Typography
                                    sx={{
                                        fontWeight: 500,
                                        fontFamily: 'Public Sans',
                                        fontSize: '14px',
                                        lineHeight: '28px',
                                        letterSpacing: '0.005em',
                                        color: '#777980',
                                    }}
                                >
                                    Counts
                                </Typography>

                                <TextField
                                    fullWidth
                                    placeholder="Enter"
                                    type="number"
                                    name={`counters[${index}].counts`}
                                    value={count.counts || ''}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    sx={{
                                        ...TextInput,
                                        width: '100%',
                                    }}
                                />

                                {errors.counters?.[index]?.counts &&
                                    touched.counters?.[index]?.counts && (
                                        <Typography
                                            sx={{
                                                color: 'red',
                                                fontSize: '12px',
                                                mt: 0.5,
                                            }}
                                        >
                                            {errors.counters[index].counts}
                                        </Typography>
                                    )}
                            </Box>

                            {/* Delete */}
                            <Box
                                className={appearancStyle.deleteBackgroundStyle}
                                onClick={() => handleRemoveCounter(index)}
                                sx={{
                                    mt: {
                                        xs: 0,
                                        sm: '30px',
                                    },
                                    alignSelf: {
                                        xs: 'flex-end',
                                        sm: 'center',
                                    },
                                    cursor: 'pointer',
                                    flexShrink: 0,
                                }}
                            >
                                <DeletIcon />
                            </Box>
                        </Box>
                    </AccordionDetails>
                ))}

                {/* Add Counter */}
                <Box
                    className={appearancStyle.addButtonStyle}
                    onClick={handleAddHeroBanner}
                    sx={{
                        mt: 2,
                        ml: {
                            xs: 1.5,
                            sm: 2.5,
                        },
                        mb: 2,
                        display: 'inline-flex',
                        alignItems: 'center',
                        cursor: 'pointer',
                        gap: 1,
                    }}
                >
                    <AddIcon />
                    <span>Counter</span>
                </Box>

                {/* Action Buttons */}
                <Box
                    sx={{
                        mb: 2.5,
                        px: {
                            xs: 1.5,
                            sm: 2.5,
                        },
                        display: 'flex',
                        justifyContent: 'flex-end',
                        alignItems: 'center',
                        gap: 1,
                        width: '100%',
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
