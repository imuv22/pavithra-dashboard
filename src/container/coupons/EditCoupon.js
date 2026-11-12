
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import categoryStyle from '../category/category.module.css';
import {
    ActiveBankDiscount,
    ActivePercentageDiscount,
    ActivePriceDiscount,
    InActiveBankDiscount,
    InActivePercentageDiscount,
    InActivePriceDiscount
} from '../../svg';
import { useFormik } from 'formik';
import * as yup from 'yup';
import {
    Box,
    Button,
    MenuItem,
    Select,
    TextField
} from '@mui/material';
import {
    cancle,
    fieldText,
    formselect,
    saveData,
    TextArea
} from '../../MaterialsUI';
import {
    ArrowDropDownIcon,
    CalendarIcon,
    LocalizationProvider
} from '@mui/x-date-pickers';
import CustomSeparator from '../../component/CustomizedBreadcrumb';
import couponStyle from './coupon.module.css';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import {
    DateRangePicker,
    SingleInputDateRangeField
} from '@mui/x-date-pickers-pro';
import CustomizedCheckbox from '../../component/CustomizedCheckbox';
import { useDispatch } from 'react-redux';
import { editCoupons } from '../../redux/couponSlice';
import { unwrapResult } from '@reduxjs/toolkit';
import Toastify from '../../helper/Toastify';

const EditCoupon = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { id } = useParams();
    const location = useLocation();
    const item = location.state;
    const data = item?.item;

    const [isDatePickerDisabled, setIsDatePickerDisabled] = useState(false);
    const [isUsageLimitDisabled, setIsUsageLimitDisabled] = useState(false);

    const schema = yup.object().shape({
        name: yup.string().required('Name is required'),
        code: yup.string().required('Code is required'),
        description: yup.string().required('Description is required'),
        type: yup.string().required('Discount type is required'),
        discountValue: yup.number().min(1, 'Discount value is required'),
        minimumCheckoutValue: yup.number().min(1, 'Minimum checkout value is required'),
        appliesTo: yup.string().required('Applies to is required'),
        startDate: yup.date().required('Applies to is required'),
        endDate: yup.date().required('Applies to is required'),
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
        setValues
    } = useFormik({
        initialValues: {
            name: '',
            description: '',
            code: '',
            type: '',
            discountValue: 0,
            minimumCheckoutValue: 0,
            appliesTo: '',
            startDate: null,
            endDate: null,
            usageLimit: 0,
            noDurationLimit: false,
            noUsageLimit: false
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            handleSubject(values);
        }
    });

    useEffect(() => {
        if (data) {
            setValues({
                name: data?.name || '',
                description: data?.description || '',
                code: data?.code || '',
                type: data?.type || '',
                discountValue: data?.discountValue || 0,
                minimumCheckoutValue: data?.minimumCheckoutValue || 0,
                appliesTo: data?.appliesTo || '',
                startDate: data?.startDate ? new Date(data.startDate) : null,
                endDate: data?.endDate ? new Date(data.endDate) : null,
                usageLimit: data?.usageLimit || 0,
                noDurationLimit: data?.noDurationLimit || false,
                noUsageLimit: data?.noUsageLimit || false,
                _id: id
            });

            setIsDatePickerDisabled(!!data?.noDurationLimit);
            setIsUsageLimitDisabled(!!data?.noUsageLimit);
        }
    }, [data, setValues, id]);

    const handleSubject = async (values) => {
        try {
            const resultAction = await dispatch(editCoupons(values));
            unwrapResult(resultAction);
            navigate('/coupons/Coupons');
        } catch (error) {
            Toastify.error(error.message);
        }
    };

    const handleCheck = (e) => {
        const isChecked = e.target.checked;
        setFieldValue('noDurationLimit', isChecked);
        setIsDatePickerDisabled(isChecked);
    };

    const handleLimitCheck = (e) => {
        const isChecked = e.target.checked;
        setFieldValue('noUsageLimit', isChecked);
        setIsUsageLimitDisabled(isChecked);
    };

    const fieldBoxSx = {
        width: { xs: '100%', sm: 'calc(50% - 10px)' },
        minWidth: 0,
        mt: 2
    };

    const sectionRowSx = {
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: 'flex-start',
        width: '100%',
        gap: { xs: 1, sm: 2.5 },
        mt: 2
    };

    const couponTypeBox = (active) => ({
        flex: { xs: '1 1 100%', sm: '1 1 30%' },
        minWidth: { xs: '100%', sm: 140 },
        maxWidth: { xs: '100%', sm: 'none' },
        boxSizing: 'border-box',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 1,
        p: { xs: 2, sm: 2.5 },
        borderRadius: 2,
        border: active ? '1px solid #E87819' : '1px solid #E0E2E7'
    });

    return (
        <Box
            sx={{
                width: '100%',
                maxWidth: '100%',
                boxSizing: 'border-box',
                mt: { xs: 7, sm: 6 },
                px: { xs: 1.5, sm: 2.5 },
                pb: 3,
                overflowX: 'hidden'
            }}
        >
            {/* Header */}
            <Box
                className={categoryStyle.container}
                sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    justifyContent: 'space-between',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    gap: 2,
                    width: '100%',
                    mb: 2
                }}
            >
                <Box sx={{ minWidth: 0 }}>
                    <h2 className={categoryStyle.categoryText}>
                        Edit Coupons
                    </h2>
                    <CustomSeparator
                        dashboard="Dashboard"
                        type="Coupons"
                        subType="Edit Coupons"
                    />
                </Box>

                <Box
                    className={categoryStyle.backToListStyle}
                    onClick={() => navigate('/coupons/Coupons')}
                    sx={{
                        cursor: 'pointer',
                        alignSelf: { xs: 'flex-start', sm: 'center' },
                        whiteSpace: 'nowrap'
                    }}
                >
                    <span>Back to list</span>
                </Box>
            </Box>

            {/* Coupon Information */}
            <Box
                className={couponStyle.couponInfoBox}
                sx={{
                    width: '100%',
                    maxWidth: '100%',
                    minWidth: 0,
                    boxSizing: 'border-box',
                    p: { xs: 1.5, sm: 3 },
                    overflow: 'hidden'
                }}
            >
                <h6 className={couponStyle.headingText}>
                    Coupon Information
                </h6>

                <p className={couponStyle.description}>
                    Code will be used by users in checkout
                </p>

                {/* Name and Code */}
                <Box sx={sectionRowSx}>
                    <Box sx={fieldBoxSx}>
                        <label className={categoryStyle.label}>
                            Coupon Name
                        </label>
                        <TextField
                            fullWidth
                            type="text"
                            onBlur={handleBlur}
                            value={values.name}
                            placeholder="Enter"
                            name="name"
                            onChange={handleChange}
                            sx={fieldText}
                        />
                        {errors.name && touched.name && (
                            <p style={{ color: 'red', fontSize: 12 }}>
                                {errors.name}
                            </p>
                        )}
                    </Box>

                    <Box sx={fieldBoxSx}>
                        <label className={categoryStyle.label}>
                            Coupon Code
                        </label>
                        <TextField
                            fullWidth
                            type="text"
                            onBlur={handleBlur}
                            value={values.code}
                            placeholder="Enter"
                            name="code"
                            onChange={handleChange}
                            sx={fieldText}
                        />
                        {errors.code && touched.code && (
                            <p style={{ color: 'red', fontSize: 12 }}>
                                {errors.code}
                            </p>
                        )}
                    </Box>
                </Box>

                {/* Description */}
                <Box sx={{ mt: 2, width: '100%', minWidth: 0 }}>
                    <label className={categoryStyle.label}>
                        Description
                    </label>
                    <TextField
                        fullWidth
                        type="text"
                        onBlur={handleBlur}
                        value={values.description}
                        placeholder="Enter"
                        name="description"
                        onChange={handleChange}
                        multiline
                        rows={4}
                        sx={TextArea}
                    />
                    {errors.description && touched.description && (
                        <p style={{ color: 'red', fontSize: 12 }}>
                            {errors.description}
                        </p>
                    )}
                </Box>

                <Box
                    className={couponStyle.lineStyle}
                    sx={{ my: 2.5 }}
                />

                {/* Coupon Type */}
                <h6 className={couponStyle.headingText}>
                    Coupon Type
                </h6>

                <p className={couponStyle.description}>
                    Code will be used by users in checkout
                </p>

                <Box
                    sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 2,
                        width: '100%',
                        mt: 2
                    }}
                >
                    <Box
                        sx={couponTypeBox(values.type === 'Fixed Discount')}
                        className={
                            values.type === 'Fixed Discount'
                                ? couponStyle.activeBox
                                : couponStyle.inActiveBox
                        }
                        onClick={() => setFieldValue('type', 'Fixed Discount')}
                    >
                        {values.type === 'Fixed Discount'
                            ? <ActivePriceDiscount />
                            : <InActivePriceDiscount />
                        }
                        <p>Fixed Discount</p>
                    </Box>

                    <Box
                        sx={couponTypeBox(values.type === 'Percentage Discount')}
                        className={
                            values.type === 'Percentage Discount'
                                ? couponStyle.activeBox
                                : couponStyle.inActiveBox
                        }
                        onClick={() => setFieldValue('type', 'Percentage Discount')}
                    >
                        {values.type === 'Percentage Discount'
                            ? <ActivePercentageDiscount />
                            : <InActivePercentageDiscount />
                        }
                        <p>Percentage Discount</p>
                    </Box>

                    <Box
                        sx={couponTypeBox(values.type === 'Bank Discount')}
                        className={
                            values.type === 'Bank Discount'
                                ? couponStyle.activeBox
                                : couponStyle.inActiveBox
                        }
                        onClick={() => setFieldValue('type', 'Bank Discount')}
                    >
                        {values.type === 'Bank Discount'
                            ? <ActiveBankDiscount />
                            : <InActiveBankDiscount />
                        }
                        <p>Bank Discount</p>
                    </Box>
                </Box>

                {errors.type && touched.type && (
                    <p style={{ color: 'red', fontSize: 12 }}>
                        {errors.type}
                    </p>
                )}

                {/* Discount Value and Applies To */}
                <Box sx={sectionRowSx}>
                    <Box sx={fieldBoxSx}>
                        <label className={categoryStyle.label}>
                            Discount Value
                        </label>

                        <Box
                            className={couponStyle.inputbox}
                            sx={{
                                width: '100%',
                                boxSizing: 'border-box',
                                display: 'flex',
                                alignItems: 'center',
                                minWidth: 0
                            }}
                        >
                            <Box className={couponStyle.inrBox}>
                                {values.type === 'Percentage Discount' ? '%' : 'INR'}
                            </Box>

                            <input
                                type="number"
                                placeholder={
                                    values.type === 'Percentage Discount'
                                        ? 'Enter'
                                        : 'Amount'
                                }
                                onBlur={handleBlur}
                                value={values.discountValue || ''}
                                name="discountValue"
                                onChange={(e) => {
                                    const value = e.target.value;

                                    if (values.type === 'Percentage Discount') {
                                        if (
                                            !isNaN(value) &&
                                            value >= 0 &&
                                            value <= 100
                                        ) {
                                            setFieldValue('discountValue', value);
                                        }
                                    } else {
                                        setFieldValue('discountValue', value);
                                    }
                                }}
                            />
                        </Box>

                        {errors.discountValue && touched.discountValue && (
                            <p style={{ color: 'red', fontSize: 12 }}>
                                {errors.discountValue}
                            </p>
                        )}
                    </Box>

                    <Box sx={fieldBoxSx}>
                        <label className={categoryStyle.label}>
                            Applies to
                        </label>

                        <Select
                            fullWidth
                            labelId="demo-simple-select-label"
                            id="demo-simple-select"
                            sx={formselect}
                            IconComponent={(props) => (
                                <ArrowDropDownIcon
                                    {...props}
                                    style={{ fontSize: 18 }}
                                />
                            )}
                            displayEmpty
                            name="appliesTo"
                            value={values.appliesTo}
                            onChange={handleChange}
                        >
                            <MenuItem value="">Select</MenuItem>
                            <MenuItem value="All">All</MenuItem>
                            <MenuItem value="Checkout">Checkout</MenuItem>
                        </Select>

                        {errors.appliesTo && touched.appliesTo && (
                            <p style={{ color: 'red', fontSize: 12 }}>
                                {errors.appliesTo}
                            </p>
                        )}
                    </Box>
                </Box>

                {/* Minimum Checkout Value and Bank Card */}
                <Box sx={sectionRowSx}>
                    {values.appliesTo && (
                        <Box sx={fieldBoxSx}>
                            <label className={categoryStyle.label}>
                                Minimum checkout value
                            </label>

                            <Box
                                className={couponStyle.inputbox}
                                sx={{
                                    width: '100%',
                                    boxSizing: 'border-box',
                                    display: 'flex',
                                    alignItems: 'center',
                                    minWidth: 0
                                }}
                            >
                                <Box className={couponStyle.inrBox}>
                                    INR
                                </Box>

                                <input
                                    type="number"
                                    placeholder="Amount"
                                    onBlur={handleBlur}
                                    value={values.minimumCheckoutValue || ''}
                                    name="minimumCheckoutValue"
                                    onChange={(e) => {
                                        const value = e.target.value;

                                        if (values.type === 'Percentage Discount') {
                                            if (
                                                !isNaN(value) &&
                                                value >= 0 &&
                                                value <= 100
                                            ) {
                                                setFieldValue('minimumCheckoutValue', value);
                                            }
                                        } else {
                                            setFieldValue('minimumCheckoutValue', value);
                                        }
                                    }}
                                />
                            </Box>

                            {errors.minimumCheckoutValue &&
                                touched.minimumCheckoutValue && (
                                    <p style={{ color: 'red', fontSize: 12 }}>
                                        {errors.minimumCheckoutValue}
                                    </p>
                                )}
                        </Box>
                    )}

                    {values.type === 'Bank Discount' && (
                        <Box sx={fieldBoxSx}>
                            <label className={categoryStyle.label}>
                                Bank Card
                            </label>

                            <Select
                                fullWidth
                                labelId="demo-simple-select-label"
                                id="demo-simple-select"
                                sx={formselect}
                                IconComponent={(props) => (
                                    <ArrowDropDownIcon
                                        {...props}
                                        style={{ fontSize: 18 }}
                                    />
                                )}
                                displayEmpty
                                name="status"
                                value={values.status ?? ''}
                                onChange={handleChange}
                            >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value={true}>Active</MenuItem>
                                <MenuItem value={false}>Inactive</MenuItem>
                            </Select>
                        </Box>
                    )}
                </Box>

                {/* Duration and Usage Limits */}
                <Box sx={sectionRowSx}>
                    <Box sx={fieldBoxSx}>
                        <label className={categoryStyle.label}>
                            Duration (Start and end date)
                        </label>

                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DateRangePicker
                                calendars={1}
                                value={[
                                    values.startDate ? dayjs(values.startDate) : null,
                                    values.endDate ? dayjs(values.endDate) : null
                                ]}
                                onChange={(newValue) => {
                                    const [startDate, endDate] = newValue;

                                    setFieldValue(
                                        'startDate',
                                        startDate
                                            ? dayjs(startDate).format('YYYY-MM-DD')
                                            : null
                                    );

                                    setFieldValue(
                                        'endDate',
                                        endDate
                                            ? dayjs(endDate).format('YYYY-MM-DD')
                                            : null
                                    );
                                }}
                                slots={{
                                    field: SingleInputDateRangeField
                                }}
                                slotProps={{
                                    textField: {
                                        fullWidth: true,
                                        InputProps: {
                                            endAdornment: <CalendarIcon />
                                        }
                                    }
                                }}
                                disablePast
                                disabled={isDatePickerDisabled}
                                sx={{
                                    width: '100%',
                                    mt: 1,
                                    '& .MuiInputBase-root': {
                                        fontSize: '14px',
                                        color: '#858D9D',
                                        borderRadius: '8px',
                                        backgroundColor: '#fff',
                                        minHeight: '40px',
                                        opacity: 1
                                    },
                                    '& .MuiInputBase-input::placeholder': {
                                        color: '#858D9D',
                                        opacity: 1
                                    },
                                    '& .MuiInputAdornment-root': {
                                        color: '#858D9D'
                                    },
                                    '& .MuiDateRangePickerDay-root': {
                                        bgcolor: '#e3f2fd'
                                    },
                                    '& .MuiDateRangePickerDay-root.Mui-selected': {
                                        bgcolor: '#E87819',
                                        color: '#fff'
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                        borderColor: '#E0E2E7'
                                    },
                                    '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                        borderColor: '#E0E2E7'
                                    }
                                }}
                            />
                        </LocalizationProvider>

                        {(errors.startDate || errors.endDate) &&
                            (touched.startDate || touched.endDate) && (
                                <p style={{ color: 'red', fontSize: 12 }}>
                                    {errors.startDate || errors.endDate}
                                </p>
                            )}

                        <Box
                            className={couponStyle.settingLimitStyle}
                            sx={{
                                mt: 1,
                                ml: { xs: 0, sm: -1 },
                                display: 'flex',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: 0.5
                            }}
                        >
                            <CustomizedCheckbox
                                handleCheck={handleCheck}
                                checked={values.noDurationLimit}
                                disabled={values.noDurationLimit}
                            />
                            <p className={couponStyle.limitText}>
                                Don't set duration
                            </p>
                        </Box>
                    </Box>

                    <Box sx={fieldBoxSx}>
                        <label className={categoryStyle.label}>
                            Usage limits
                        </label>

                        <TextField
                            fullWidth
                            type="number"
                            onBlur={handleBlur}
                            value={values.usageLimit || ''}
                            placeholder="Enter"
                            name="usageLimit"
                            onChange={handleChange}
                            sx={fieldText}
                            disabled={isUsageLimitDisabled}
                        />

                        {errors.usageLimit && touched.usageLimit && (
                            <p style={{ color: 'red', fontSize: 12 }}>
                                {errors.usageLimit}
                            </p>
                        )}

                        <Box
                            className={couponStyle.settingLimitStyle}
                            sx={{
                                mt: 1,
                                ml: { xs: 0, sm: -1 },
                                display: 'flex',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: 0.5
                            }}
                        >
                            <CustomizedCheckbox
                                handleCheck={handleLimitCheck}
                                checked={values.noUsageLimit}
                                disabled={values.noUsageLimit}
                            />
                            <p className={couponStyle.limitText}>
                                Don't limit amount of uses
                            </p>
                        </Box>
                    </Box>
                </Box>

                {/* Buttons */}
                <Box
                    className={categoryStyle.buttons}
                    sx={{
                        mt: 3,
                        display: 'flex',
                        flexDirection: { xs: 'column-reverse', sm: 'row' },
                        justifyContent: 'flex-end',
                        alignItems: 'stretch',
                        gap: 1.5,
                        width: '100%',
                        '& button': {
                            width: { xs: '100%', sm: 'auto' }
                        }
                    }}
                >
                    <Button
                        sx={cancle}
                        onClick={resetForm}
                        variant="contained"
                        disableElevation
                    >
                        Cancel
                    </Button>

                    <Button
                        sx={saveData}
                        onClick={handleSubmit}
                        variant="contained"
                        disableElevation
                    >
                        Save changes
                    </Button>
                </Box>
            </Box>
        </Box>
    );
};

export default EditCoupon;
