
import React, { useCallback, useEffect, useState } from 'react';
import styles from './login.module.css';
import { useLocation, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as yup from 'yup';
import {
    Box,
    Button,
    CircularProgress,
    IconButton,
    InputAdornment,
    TextField,
} from '@mui/material';
import {
    HidePasswordIcon,
    LockIcon,
    PasswordVisible,
} from '../../svg';
import { inputText, save } from '../../MaterialsUI';
import { resetPassword } from '../../redux/loginSlice';
import { jwtDecode } from 'jwt-decode';
import { unwrapResult } from '@reduxjs/toolkit';
import { useDispatch } from 'react-redux';

const ResetPassword = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const location = useLocation();

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleLogin = useCallback(async (values) => {
        setLoading(true);

        try {
            const result = await dispatch(resetPassword(values));
            unwrapResult(result);
            navigate('/');
        } catch (error) {
            console.error('Login failed:', error);
        } finally {
            setLoading(false);
        }
    }, [dispatch, navigate]);

    const schema = yup.object().shape({
        password: yup.string()
            .required('Password is required'),
        confirmPassword: yup.string()
            .required('Confirmed password is required'),
        token: yup.string()
            .required('Token is required'),
    });

    const {
        errors,
        values,
        handleChange,
        touched,
        handleBlur,
        handleSubmit,
        setFieldValue,
    } = useFormik({
        initialValues: {
            password: '',
            token: '',
            confirmPassword: '',
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            await handleLogin(values);
        },
    });

    useEffect(() => {
        const pathParts = location.pathname.split('/');
        const tokenFromUrl = pathParts[pathParts.length - 1];

        if (tokenFromUrl) {
            try {
                const decoded = jwtDecode(tokenFromUrl);

                setFieldValue(
                    'token',
                    decoded.token || tokenFromUrl
                );
            } catch (error) {
                console.warn(
                    'Not a JWT or failed to decode. Using raw token.',
                    error
                );

                setFieldValue('token', tokenFromUrl);
            }
        }
    }, [location.pathname, setFieldValue]);

    return (
        <Box className={styles.main}>
            {/* Logo section */}
            <Box className={styles.mainContainer}>
                <img
                    src="/pavithrajewelslogo.png"
                    alt="Pavithra Jewels"
                    className={styles.imgView}
                />
            </Box>

            {/* Reset password section */}
            <Box className={styles.login}>
                <Box
                    className={styles.content}
                    sx={{
                        width: '100%',
                        maxWidth: '600px',
                        margin: '0 auto',
                    }}
                >
                    <h3
                        style={{
                            paddingBottom: 20,
                            margin: 0,
                        }}
                    >
                        Reset Password!
                    </h3>

                    <Box
                        component="form"
                        noValidate
                        autoComplete="off"
                        onSubmit={handleSubmit}
                        sx={{
                            width: '100%',
                        }}
                    >
                        {/* New password */}
                        <Box sx={{ mt: 2 }}>
                            <Box
                                className={styles.labelText}
                                sx={{ mb: 1 }}
                            >
                                New password
                            </Box>

                            <TextField
                                placeholder="Enter"
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={values.password}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                fullWidth
                                sx={{
                                    ...inputText,
                                    width: '100%',
                                    '& .MuiInputBase-root': {
                                        width: '100%',
                                    },
                                }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <IconButton
                                                disableRipple
                                                tabIndex={-1}
                                                sx={{
                                                    backgroundColor: 'transparent',
                                                    '&:hover': {
                                                        backgroundColor: 'transparent',
                                                    },
                                                }}
                                            >
                                                <LockIcon />
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                onClick={() =>
                                                    setShowPassword(!showPassword)
                                                }
                                                edge="end"
                                                disableRipple
                                                aria-label="Toggle password visibility"
                                            >
                                                {showPassword
                                                    ? <PasswordVisible />
                                                    : <HidePasswordIcon />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />

                            {errors.password && touched.password && (
                                <div className={styles.errorMessage}>
                                    {errors.password}
                                </div>
                            )}
                        </Box>

                        {/* Confirm password */}
                        <Box sx={{ mt: 3, mb: 4 }}>
                            <Box
                                className={styles.labelText}
                                sx={{ mb: 1 }}
                            >
                                Confirm New Password
                            </Box>

                            <TextField
                                placeholder="Enter"
                                id="confirmPassword"
                                type={
                                    showConfirmPassword
                                        ? 'text'
                                        : 'password'
                                }
                                name="confirmPassword"
                                value={values.confirmPassword}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                fullWidth
                                sx={{
                                    ...inputText,
                                    width: '100%',
                                    '& .MuiInputBase-root': {
                                        width: '100%',
                                    },
                                }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <IconButton
                                                disableRipple
                                                tabIndex={-1}
                                                sx={{
                                                    backgroundColor: 'transparent',
                                                    '&:hover': {
                                                        backgroundColor: 'transparent',
                                                    },
                                                }}
                                            >
                                                <LockIcon />
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                onClick={() =>
                                                    setShowConfirmPassword(
                                                        !showConfirmPassword
                                                    )
                                                }
                                                edge="end"
                                                disableRipple
                                                aria-label="Toggle confirm password visibility"
                                            >
                                                {showConfirmPassword
                                                    ? <PasswordVisible />
                                                    : <HidePasswordIcon />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />

                            {errors.confirmPassword &&
                                touched.confirmPassword && (
                                    <div className={styles.errorMessage}>
                                        {errors.confirmPassword}
                                    </div>
                                )}
                        </Box>

                        {/* Save button */}
                        <Button
                            type="submit"
                            fullWidth
                            disabled={loading}
                            sx={{
                                ...save,
                                width: '100%',
                                maxWidth: '100%',
                                minHeight: '48px',
                                color: '#FFFFFF',
                                backgroundColor: '#E87819',
                                '&:hover': {
                                    backgroundColor: '#d66b12',
                                },
                                '&:disabled': {
                                    backgroundColor: '#E87819',
                                    color: '#FFFFFF',
                                    opacity: 0.7,
                                },
                                fontSize: {
                                    xs: '14px',
                                    sm: '16px',
                                },
                            }}
                        >
                            {loading ? (
                                <CircularProgress
                                    size={25}
                                    thickness={4.5}
                                    sx={{ color: '#fff' }}
                                />
                            ) : (
                                'Save'
                            )}
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default ResetPassword;
