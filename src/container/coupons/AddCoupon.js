
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import categoryStyle from '../category/category.module.css';
import {
    ActiveBankDiscount,
    ActivePercentageDiscount,
    ActivePriceDiscount,
    InActiveBankDiscount,
    InActivePercentageDiscount,
    InActivePriceDiscount,
} from '../../svg';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { Box, Button, MenuItem, Select, TextField } from '@mui/material';
import {
    cancle,
    fieldText,
    formselect,
    saveData,
    TextArea,
} from '../../MaterialsUI';
import {
    ArrowDropDownIcon,
    CalendarIcon,
    LocalizationProvider,
} from '@mui/x-date-pickers';
import CustomSeparator from '../../component/CustomizedBreadcrumb';
import couponStyle from './coupon.module.css';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import {
    DateRangePicker,
    SingleInputDateRangeField,
} from '@mui/x-date-pickers-pro';
import CustomizedCheckbox from '../../component/CustomizedCheckbox';
import { useDispatch } from 'react-redux';
import { addCoupons } from '../../redux/couponSlice';
import { unwrapResult } from '@reduxjs/toolkit';
import Toastify from '../../helper/Toastify';

const AddCoupon = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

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
            noUsageLimit: false,
        },
        validationSchema: schema,
        onSubmit: async (values) => {
            handleSubject(values);
        },
    });

    const handleSubject = async (values) => {
        try {
            const resultAction = await dispatch(addCoupons(values));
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
        width: { xs: '100%', sm: '50%' },
        minWidth: 0,
        boxSizing: 'border-box',
    };

    const inputSx = {
        ...fieldText,
        width: '100%',
        '& .MuiInputBase-root': {
            width: '100%',
        },
    };

    const selectSx = {
        ...formselect,
        width: '100%',
        minWidth: 0,
    };

    const errorText = (field) =>
        errors[field] && touched[field] ? (
            <p style={{ color: 'red', fontSize: '12px', margin: '5px 0 0' }}>
                {errors[field]}
            </p>
        ) : null;

    return (
        <Box
            sx={{
                mt: { xs: 2, sm: 3, md: 6 },
                px: { xs: 1.5, sm: 2.5 },
                pb: 3,
                width: '100%',
                maxWidth: '100%',
                boxSizing: 'border-box',
                overflowX: 'hidden',
            }}
        >
            {/* Page Header */}
            <Box
                className={categoryStyle.container}
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: 2,
                    width: '100%',
                }}
            >
                <Box sx={{ minWidth: 0 }}>
                    <h2 className={categoryStyle.categoryText}>
                        Add Coupons
                    </h2>

                    <CustomSeparator
                        dashboard="Dashboard"
                        type="Coupons"
                        subType="Add Coupons"
                    />
                </Box>

                <Box
                    className={categoryStyle.backToListStyle}
                    onClick={() => navigate('/coupons/Coupons')}
                    sx={{
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        alignSelf: { xs: 'flex-start', sm: 'center' },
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
                    boxSizing: 'border-box',
                    p: { xs: 2, sm: 3 },
                    mt: { xs: 2, sm: 3 },
                }}
            >
                <h6 className={couponStyle.headingText}>
                    Coupon Information
                </h6>

                <p className={couponStyle.description}>
                    Code will be used by users in checkout
                </p>

                {/* Coupon Name and Code */}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        alignItems: 'flex-start',
                        gap: { xs: 2, sm: 2.5 },
                        width: '100%',
                    }}
                >
                    <Box sx={{ ...fieldBoxSx, mt: { xs: 1, sm: 2 } }}>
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
                            sx={inputSx}
                            size="small"
                        />

                        {errorText('name')}
                    </Box>

                    <Box sx={{ ...fieldBoxSx, mt: { xs: 0, sm: 2 } }}>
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
                            sx={inputSx}
                            size="small"
                        />

                        {errorText('code')}
                    </Box>
                </Box>

                {/* Description */}
                <Box sx={{ mt: 2.5, width: '100%' }}>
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
                        sx={{
                            ...TextArea,
                            width: '100%',
                            boxSizing: 'border-box',
                        }}
                    />

                    {errorText('description')}
                </Box>

                <Box className={couponStyle.lineStyle} />

                {/* Coupon Type */}
                <h6 className={couponStyle.headingText}>
                    Coupon Type
                </h6>

                <p className={couponStyle.description}>
                    Code will be used by users in checkout
                </p>

                <Box
                    className={couponStyle.couponTypeStyle}
                    sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: { xs: 1, sm: 2 },
                        width: '100%',
                    }}
                >
                    <Box
                        className={
                            values.type === 'Fixed Discount'
                                ? couponStyle.activeBox
                                : couponStyle.inActiveBox
                        }
                        onClick={() => setFieldValue('type', 'Fixed Discount')}
                        sx={{
                            width: {
                                xs: 'calc(50% - 4px)',
                                sm: 'calc(33.33% - 12px)',
                                md: '25%',
                            },
                            minWidth: { xs: 0, sm: 140 },
                            boxSizing: 'border-box',
                            mr: 0,
                        }}
                    >
                        {values.type === 'Fixed Discount'
                            ? <ActivePriceDiscount />
                            : <InActivePriceDiscount />}

                        <p>Fixed Discount</p>
                    </Box>

                    <Box
                        className={
                            values.type === 'Percentage Discount'
                                ? couponStyle.activeBox
                                : couponStyle.inActiveBox
                        }
                        onClick={() =>
                            setFieldValue('type', 'Percentage Discount')
                        }
                        sx={{
                            width: {
                                xs: 'calc(50% - 4px)',
                                sm: 'calc(33.33% - 12px)',
                                md: '25%',
                            },
                            minWidth: { xs: 0, sm: 140 },
                            boxSizing: 'border-box',
                            mr: 0,
                        }}
                    >
                        {values.type === 'Percentage Discount'
                            ? <ActivePercentageDiscount />
                            : <InActivePercentageDiscount />}

                        <p>Percentage Discount</p>
                    </Box>

                    <Box
                        className={
                            values.type === 'Bank Discount'
                                ? couponStyle.activeBox
                                : couponStyle.inActiveBox
                        }
                        onClick={() => setFieldValue('type', 'Bank Discount')}
                        sx={{
                            width: {
                                xs: 'calc(50% - 4px)',
                                sm: 'calc(33.33% - 12px)',
                                md: '25%',
                            },
                            minWidth: { xs: 0, sm: 140 },
                            boxSizing: 'border-box',
                            mr: 0,
                        }}
                    >
                        {values.type === 'Bank Discount'
                            ? <ActiveBankDiscount />
                            : <InActiveBankDiscount />}

                        <p>Bank Discount</p>
                    </Box>
                </Box>

                {errorText('type')}

                {/* Discount Value and Applies To */}
                <Box
                    className={couponStyle.couponTypeStyle}
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        alignItems: 'flex-start',
                        gap: 2,
                        mt: 2.5,
                        width: '100%',
                    }}
                >
                    <Box sx={fieldBoxSx}>
                        <label className={categoryStyle.label}>
                            Discount Value
                        </label>

                        <Box className={couponStyle.inputbox}>
                            <Box className={couponStyle.inrBox}>
                                {values.type === 'Percentage Discount' ? '%' : 'INR'}
                            </Box>

                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <input
                                    type="number"
                                    min="0"
                                    max={
                                        values.type === 'Percentage Discount'
                                            ? 100
                                            : undefined
                                    }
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

                                        if (
                                            values.type === 'Percentage Discount'
                                        ) {
                                            if (
                                                value === '' ||
                                                (
                                                    !isNaN(value) &&
                                                    Number(value) >= 0 &&
                                                    Number(value) <= 100
                                                )
                                            ) {
                                                setFieldValue(
                                                    'discountValue',
                                                    value
                                                );
                                            }
                                        } else {
                                            setFieldValue(
                                                'discountValue',
                                                value
                                            );
                                        }
                                    }}
                                />
                            </Box>
                        </Box>

                        {errorText('discountValue')}
                    </Box>

                    <Box sx={fieldBoxSx}>
                        <label className={categoryStyle.label}>
                            Applies to
                        </label>

                        <Select
                            fullWidth
                            labelId="applies-to-label"
                            id="applies-to"
                            sx={selectSx}
                            IconComponent={(props) => (
                                <ArrowDropDownIcon
                                    {...props}
                                    style={{ fontSize: '18px' }}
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

                        {errorText('appliesTo')}
                    </Box>
                </Box>

                {/* Minimum Checkout Value and Bank Card */}
                <Box
                    className={couponStyle.couponTypeStyle}
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        alignItems: 'flex-start',
                        gap: 2,
                        mt: 2.5,
                        width: '100%',
                    }}
                >
                    {values.appliesTo ? (
                        <Box sx={fieldBoxSx}>
                            <label className={categoryStyle.label}>
                                Minimum checkout value
                            </label>

                            <Box className={couponStyle.inputbox}>
                                <Box className={couponStyle.inrBox}>
                                    INR
                                </Box>

                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <input
                                        type="number"
                                        placeholder="Amount"
                                        onBlur={handleBlur}
                                        value={values.minimumCheckoutValue || ''}
                                        name="minimumCheckoutValue"
                                        onChange={(e) => {
                                            setFieldValue(
                                                'minimumCheckoutValue',
                                                e.target.value
                                            );
                                        }}
                                    />
                                </Box>
                            </Box>

                            {errorText('minimumCheckoutValue')}
                        </Box>
                    ) : null}

                    {values.type === 'Bank Discount' ? (
                        <Box sx={fieldBoxSx}>
                            <label className={categoryStyle.label}>
                                Bank Card
                            </label>

                            <Select
                                fullWidth
                                labelId="bank-card-label"
                                id="bank-card"
                                sx={selectSx}
                                IconComponent={(props) => (
                                    <ArrowDropDownIcon
                                        {...props}
                                        style={{ fontSize: '18px' }}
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
                    ) : null}
                </Box>

                {/* Duration and Usage Limits */}
                <Box
                    className={couponStyle.couponTypeStyle}
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        alignItems: 'flex-start',
                        gap: 2.5,
                        mt: 2.5,
                        width: '100%',
                    }}
                >
                    {/* Duration */}
                    <Box sx={fieldBoxSx}>
                        <label className={categoryStyle.label}>
                            Duration (Start and end date)
                        </label>

                        <Box sx={{ width: '100%', mt: 0.5 }}>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <DateRangePicker
                                    calendars={1}
                                    value={[
                                        values.startDate
                                            ? dayjs(values.startDate)
                                            : null,
                                        values.endDate
                                            ? dayjs(values.endDate)
                                            : null,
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
                                        field: SingleInputDateRangeField,
                                    }}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            size: 'small',
                                            InputProps: {
                                                endAdornment: <CalendarIcon />,
                                            },
                                        },
                                    }}
                                    disablePast
                                    disabled={isDatePickerDisabled}
                                    sx={{
                                        width: '100%',
                                        '& .MuiInputBase-root': {
                                            fontSize: '14px',
                                            color: '#858D9D',
                                            borderRadius: '8px',
                                            backgroundColor: '#fff',
                                            minHeight: 40,
                                        },
                                        '& .MuiInputBase-input::placeholder': {
                                            color: '#858D9D',
                                            opacity: 1,
                                        },
                                        '& .MuiInputAdornment-root': {
                                            color: '#858D9D',
                                        },
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderColor: '#E0E2E7',
                                        },
                                        '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                            borderColor: '#E0E2E7',
                                        },
                                    }}
                                />
                            </LocalizationProvider>
                        </Box>

                        {errorText('startDate')}
                        {errorText('endDate')}

                        <Box
                            className={couponStyle.settingLimitStyle}
                            sx={{
                                mt: 0.5,
                                ml: { xs: 0, sm: -1 },
                                alignItems: 'center',
                                flexWrap: 'wrap',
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

                    {/* Usage Limit */}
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
                            sx={inputSx}
                            size="small"
                            disabled={isUsageLimitDisabled}
                        />

                        {errorText('usageLimit')}

                        <Box
                            className={couponStyle.settingLimitStyle}
                            sx={{
                                mt: 0.5,
                                ml: { xs: 0, sm: -1 },
                                alignItems: 'center',
                                flexWrap: 'wrap',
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
                        mt: 2.5,
                        display: 'flex',
                        justifyContent: 'flex-end',
                        flexDirection: { xs: 'column-reverse', sm: 'row' },
                        gap: 1.5,
                        width: '100%',
                        '& button': {
                            width: { xs: '100%', sm: 'auto' },
                        },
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
                        Save
                    </Button>
                </Box>
            </Box>
        </Box>
    );
};

export default AddCoupon;
