
import React, { useState } from 'react';
import styles from './login.module.css';
import { useFormik } from 'formik';
import * as yup from 'yup';
import Divider from '@mui/material/Divider';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { SuccessfullyIcon } from '../../svg';
import { unwrapResult } from '@reduxjs/toolkit';
import { useDispatch } from 'react-redux';
import { forgotPassword } from '../../redux/loginSlice';

const ResendConfirmation = () => {
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(false);

    const email = localStorage.getItem('email') || '';

    const schema = yup.object().shape({
        email: yup.string()
            .email('Please enter a valid email')
            .required('Email is required'),
    });

    const { handleSubmit } = useFormik({
        initialValues: {
            email: email,
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            setLoading(true);

            try {
                const result = await dispatch(forgotPassword(values));
                unwrapResult(result);
            } catch (error) {
                console.error('Login failed:', error);
            } finally {
                setLoading(false);
            }
        },
    });

    return (
        <Box className={styles.main}>
            <Box className={styles.mainContainer}>
                <img
                    src="/pavithrajewelslogo.png"
                    alt="Pavithra Jewels"
                    className={styles.imgView}
                />
            </Box>

            <Box className={styles.login}>
                <Box
                    className={styles.content}
                    sx={{
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        maxWidth: '600px',
                        margin: '0 auto',
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            width: '100%',
                            mb: 2,
                        }}
                    >
                        <SuccessfullyIcon />
                    </Box>

                    <h3
                        style={{
                            paddingBottom: 20,
                            textAlign: 'center',
                            margin: 0,
                            width: '100%',
                        }}
                    >
                        Almost There!
                    </h3>

                    <p
                        style={{
                            textAlign: 'center',
                            width: '100%',
                            margin: 0,
                        }}
                    >
                        Check your email inbox and confirm your account
                    </p>

                    <Divider
                        sx={{
                            width: '100%',
                            borderColor: '#E6E9F4',
                            borderWidth: 1,
                            marginTop: {
                                xs: '30px',
                                sm: '40px',
                                md: '50px',
                            },
                        }}
                    />

                    <p
                        style={{
                            paddingTop: 20,
                            paddingBottom: 20,
                            textAlign: 'center',
                            width: '100%',
                            margin: 0,
                        }}
                    >
                        Didn’t receive any mail?
                    </p>

                    <Button
                        className={styles.resendButtonStyle}
                        onClick={() => handleSubmit()}
                        disabled={loading}
                        fullWidth
                        sx={{
                            width: '100%',
                            maxWidth: '480px',
                            minHeight: '48px',
                            textTransform: 'none',
                            borderRadius: '7px',
                            fontSize: {
                                xs: '14px',
                                sm: '16px',
                            },
                            gap: 1,
                        }}
                    >
                        {loading ? (
                            <>
                                <CircularProgress
                                    size={20}
                                    sx={{ color: '#1E5EFF' }}
                                />
                                Sending...
                            </>
                        ) : (
                            'Resend Confirmation'
                        )}
                    </Button>
                </Box>
            </Box>
        </Box>
    );
};

export default ResendConfirmation;
