
import React, { useState } from 'react';
import styles from './login.module.css';
import { useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as yup from 'yup';
import {
    Box,
    Button,
    CircularProgress,
    IconButton,
    InputAdornment,
    TextField
} from '@mui/material';
import { MailBoxIcon } from '../../svg';
import { inputText, save } from '../../MaterialsUI';
import { unwrapResult } from '@reduxjs/toolkit';
import { useDispatch } from 'react-redux';
import { forgotPassword } from '../../redux/loginSlice';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(false);

    const schema = yup.object().shape({
        email: yup.string()
            .email('Please enter a valid email')
            .required('Email is required'),
    });

    const {
        errors,
        values,
        handleChange,
        touched,
        handleBlur,
        handleSubmit
    } = useFormik({
        initialValues: {
            email: '',
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            setLoading(true);

            try {
                const result = await dispatch(forgotPassword(values));
                unwrapResult(result);

                console.log('Email submitted successfully');
                navigate('/login/resendConfirmation');
            } catch (error) {
                console.error('Forgot password failed:', error);
            } finally {
                setLoading(false);
            }
        }
    });

    return (
        <Box
            className={styles.main}
            sx={{
                width: '100%',
                minHeight: '100vh',
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                boxSizing: 'border-box',
                overflowX: 'hidden'
            }}
        >
            {/* Logo Section */}
            <Box
                className={styles.mainContainer}
                sx={{
                    width: { xs: '100%', md: '50%' },
                    minHeight: { xs: 'auto', md: '100vh' },
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    boxSizing: 'border-box',
                    py: { xs: 3, sm: 4, md: 0 },
                    px: 2
                }}
            >
                <Box
                    component="img"
                    src="/pavithrajewelslogo.png"
                    alt="Pavithra Jewels"
                    className={styles.imgView}
                    sx={{
                        maxWidth: { xs: '180px', sm: '220px', md: '80%' },
                        width: '100%',
                        height: 'auto',
                        objectFit: 'contain'
                    }}
                />
            </Box>

            {/* Forgot Password Section */}
            <Box
                className={styles.login}
                sx={{
                    width: { xs: '100%', md: '50%' },
                    minHeight: { xs: 'auto', md: '100vh' },
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    boxSizing: 'border-box',
                    px: { xs: 2, sm: 4, md: 3 },
                    py: { xs: 3, sm: 4, md: 5 }
                }}
            >
                <Box
                    className={styles.content}
                    sx={{
                        width: '100%',
                        maxWidth: '480px',
                        boxSizing: 'border-box',
                        px: { xs: 1, sm: 3, md: 4 },
                        py: { xs: 2, sm: 3, md: 4 }
                    }}
                >
                    <h3
                        style={{
                            paddingBottom: 20,
                            paddingTop: 10,
                            margin: 0,
                            fontSize: 'clamp(22px, 4vw, 28px)'
                        }}
                    >
                        Forgot password
                    </h3>

                    <p style={{ marginTop: 0 }}>
                        Enter the registered email id
                    </p>

                    <Box
                        component="form"
                        noValidate
                        autoComplete="off"
                        onSubmit={handleSubmit}
                        sx={{
                            width: '100%'
                        }}
                    >
                        <Box
                            className={styles.labelText}
                            sx={{
                                mt: { xs: 3, sm: 4 },
                                mb: 1
                            }}
                        >
                            Email address
                        </Box>

                        <TextField
                            id="email"
                            variant="outlined"
                            placeholder="Email"
                            name="email"
                            type="email"
                            value={values.email}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={touched.email && Boolean(errors.email)}
                            helperText={touched.email && errors.email}
                            fullWidth
                            sx={{
                                ...inputText,
                                '& .MuiInputBase-root': {
                                    minWidth: 0
                                }
                            }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <IconButton
                                            disableRipple
                                            tabIndex={-1}
                                            sx={{
                                                backgroundColor: 'transparent',
                                                border: 'none',
                                                p: 0.5,
                                                '&:hover': {
                                                    backgroundColor: 'transparent'
                                                }
                                            }}
                                        >
                                            <MailBoxIcon />
                                        </IconButton>
                                    </InputAdornment>
                                )
                            }}
                        />

                        <Button
                            type="submit"
                            fullWidth
                            disabled={loading}
                            sx={{
                                ...save,
                                mt: 3,
                                minHeight: 44,
                                width: '100%',
                                boxSizing: 'border-box'
                            }}
                            disableElevation
                        >
                            {loading ? (
                                <CircularProgress
                                    size={25}
                                    thickness={4.5}
                                    sx={{ color: '#fff' }}
                                />
                            ) : (
                                'Submit'
                            )}
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default ForgotPassword;
