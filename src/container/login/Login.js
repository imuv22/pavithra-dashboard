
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
import {
    HidePasswordIcon,
    LockIcon,
    MailBoxIcon,
    PasswordVisible
} from '../../svg';
import { inputText, save } from '../../MaterialsUI';
import { useDispatch } from 'react-redux';
import { login } from '../../redux/loginSlice';

const Login = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const schema = yup.object().shape({
        email: yup.string()
            .email('Please enter a valid email')
            .required('Email is required'),
        password: yup.string()
            .required('Password is required')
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
            password: ''
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            setLoading(true);

            try {
                const result = await dispatch(login(values)).unwrap();

                if (result.success) {
                    navigate('/dashboard');
                }
            } catch (error) {
                console.error('Login failed:', error);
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
                        width: '100%',
                        maxWidth: { xs: 180, sm: 220, md: '80%' },
                        height: 'auto',
                        objectFit: 'contain'
                    }}
                />
            </Box>

            {/* Login Form */}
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
                        maxWidth: 480,
                        boxSizing: 'border-box',
                        px: { xs: 1, sm: 3, md: 4 },
                        py: { xs: 2, sm: 3, md: 4 }
                    }}
                >
                    <h3
                        style={{
                            paddingBottom: 20,
                            margin: 0,
                            fontSize: 'clamp(22px, 4vw, 28px)'
                        }}
                    >
                        Hi, Welcome Back!
                    </h3>

                    <p>
                        Login to your account to enjoy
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
                        {/* Email */}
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

                        {errors.email && touched.email && (
                            <div className={styles.errorMessage}>
                                {errors.email}
                            </div>
                        )}

                        {/* Password */}
                        <Box
                            className={styles.labelText}
                            sx={{
                                mt: 2,
                                mb: 1
                            }}
                        >
                            Password
                        </Box>

                        <TextField
                            id="password"
                            placeholder="Password"
                            variant="outlined"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={values.password}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={touched.password && Boolean(errors.password)}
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
                                            <LockIcon />
                                        </IconButton>
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={() => setShowPassword(!showPassword)}
                                            edge="end"
                                            aria-label={
                                                showPassword
                                                    ? 'Hide password'
                                                    : 'Show password'
                                            }
                                            sx={{
                                                backgroundColor: 'transparent',
                                                border: 'none',
                                                p: 0.5,
                                                '&:hover': {
                                                    backgroundColor: 'transparent'
                                                }
                                            }}
                                        >
                                            {showPassword
                                                ? <PasswordVisible />
                                                : <HidePasswordIcon />
                                            }
                                        </IconButton>
                                    </InputAdornment>
                                )
                            }}
                        />

                        {errors.password && touched.password && (
                            <div className={styles.errorMessage}>
                                {errors.password}
                            </div>
                        )}

                        {/* Forgot Password */}
                        <Box
                            className={styles.forgotText}
                            onClick={() => navigate('/login/forgotPassword')}
                            sx={{
                                mt: 2,
                                textAlign: 'right',
                                cursor: 'pointer'
                            }}
                        >
                            Forgot your password?
                        </Box>

                        <Box
                            className={styles.bottomLine}
                            sx={{
                                width: '100%',
                                boxSizing: 'border-box',
                                my: 2
                            }}
                        />

                        {/* Login Button */}
                        <Button
                            type="submit"
                            fullWidth
                            disabled={loading}
                            sx={{
                                ...save,
                                width: '100%',
                                minHeight: 44,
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
                                'Log In'
                            )}
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default Login;
