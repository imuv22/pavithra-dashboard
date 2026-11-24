import React, { useEffect, useState } from 'react';
import orderStyle from './orderDetails.module.css';
import productStyle from '../../container/product/product.module.css';

import {
    CopyIcon,
    Customer,
    DatePickerIcon,
    DownloadIcon,
    EditBlackIcon,
    EmailIcon,
    HomeIcon,
    IDIcon,
    InfoReviewIcon,
    LocationIcon,
    Orders,
    PayIcon,
    PaymentIcon,
    PhoneIcon,
    ShipingIcon,
    ShipMethodIcon,
} from '../../svg';

import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import {
    getOrdersDetails,
    updateStatus,
} from '../../redux/ordersSlice';

import PreviewModal from '../../component/PreviewModal';
import EditPriceModal from './EditPriceModal';

import { formselect } from '../../MaterialsUI';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Select,
    TextField,
} from '@mui/material';
import { useFormik } from 'formik';
import { ArrowDropDownIcon } from '@mui/x-date-pickers';

import CustomSeparator from '../../component/CustomizedBreadcrumb';
import api from '../../helper/Api';

import {
    MTO_STATUSES,
    currentStatus,
    getStatusMeta,
} from '../../helper/madeToOrderStatus';


/* ============================================================
   PAYMENT STATE
   ============================================================

   Payment display rules:

   1. Cancelled / aborted
      -> Payment Cancelled

   2. Failed / declined
      -> Payment Failed

   3. No actual amount received
      -> Unpaid

   4. Some amount received but full amount is not confirmed
      -> Ad paid / Pending

   5. Full grandTotal received AND (successful payment status
      OR admin-verified bank transfer)
      -> Fully Paid

   Money counted as received:
   - Backend paidAmount / advancePaid
   - Admin-VERIFIED bank transfer (initial + remaining payments)
   - Razorpay / HDFC payment with a successful status

   IMPORTANT:
   payment.id is NOT considered proof of payment.

   ============================================================ */

const PAID_WORDS = [
    'fully paid',
    'full paid',
    'paid',
    'charged',
    'success',
    'successful',
    'completed',
    'captured',
];

const CANCELLED_WORDS = [
    'cancelled',
    'canceled',
    'cancel',
    'aborted',
    'abort',
];

const FAILED_WORDS = [
    'failed',
    'failure',
    'fail',
    'declined',
    'decline',
];


/* ============================================================
   NUMBER HELPER
   ============================================================ */

const toNumber = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
};


/* ============================================================
   VERIFIED BANK-TRANSFER AMOUNT
   Sums: initial bank transfer (if VERIFIED)
       + every remaining payment that is VERIFIED
   ============================================================ */

const isVerifiedStatus = (status) =>
    ['VERIFIED', 'APPROVED'].includes(
        String(status || '').trim().toUpperCase()
    );

export const getVerifiedBankPaid = (order) => {
    let total = 0;

    const bankTransfer = order?.bankTransfer;

    if (bankTransfer && isVerifiedStatus(bankTransfer.verificationStatus)) {
        total += toNumber(
            bankTransfer.amountReceived ?? bankTransfer.amountExpected
        );
    }

    const remaining = Array.isArray(order?.remainingPayments)
        ? order.remainingPayments
        : [];

    remaining.forEach((entry) => {
        const status = entry?.status || entry?.verificationStatus;

        if (isVerifiedStatus(status)) {
            total += toNumber(
                entry?.amountReceived ??
                entry?.amount ??
                entry?.amountExpected
            );
        }
    });

    return total;
};


/* ============================================================
   GATEWAY (RAZORPAY / HDFC) PAID AMOUNT
   ============================================================ */

const isGatewayMethod = (order) => {
    const method = String(
        order?.payment?.method ?? order?.paymentMethod ?? ''
    ).toLowerCase();

    return method.includes('razorpay') || method.includes('hdfc');
};

const statusIsPaid = (status) => {
    const s = String(status || '').trim().toLowerCase();

    // "unpaid" contains "paid", so exclude it explicitly
    if (!s || s.includes('unpaid') || s.includes('not paid')) return false;

    return PAID_WORDS.some((word) => s.includes(word));
};

// Returns the amount the gateway has collected.
//  - partial: uses the amount fields the backend saved (50% case)
//  - full:    if status is paid but no amount was saved, assume grandTotal
export const getGatewayPaid = (order) => {
    if (!isGatewayMethod(order)) return { amount: 0, inferred: false };

    const status = order?.payment?.status ?? order?.paymentStatus;

    if (!statusIsPaid(status)) return { amount: 0, inferred: false };

    const itemPaid = (order?.products || []).reduce(
        (sum, p) =>
            sum +
            toNumber(p?.adPaymentAmount ?? p?.advancePaid ?? p?.paidAmount),
        0
    );

    const saved = Math.max(
        toNumber(order?.paidAmount),
        toNumber(order?.advancePaid),
        itemPaid
    );

    if (saved > 0.01) return { amount: saved, inferred: false };

    return { amount: toNumber(order?.grandTotal), inferred: true };
};


/* ============================================================
   PAYMENT STATE
   ============================================================ */

export const getPaymentState = (order) => {
    const paymentStatus = String(
        order?.payment?.status ??
        order?.paymentStatus ??
        ''
    )
        .trim()
        .toLowerCase();

    const grandTotal = toNumber(order?.grandTotal ?? 0);

    const backendPaid = toNumber(
        order?.paidAmount ??
        order?.advancePaid ??
        0
    );

    // Money the admin has actually verified through bank transfer
    const verifiedPaid = getVerifiedBankPaid(order);
    const viaBank = verifiedPaid > 0.01;

    // Money collected by Razorpay / HDFC
    const gateway = getGatewayPaid(order);

    // max() so we never double count if the backend already updated paidAmount
    const paidAmount = Math.max(backendPaid, verifiedPaid, gateway.amount);

    const hasPendingAmount =
        order?.pendingAmount !== undefined &&
        order?.pendingAmount !== null &&
        order?.pendingAmount !== '';

    // Recalculate whenever we derived the paid amount ourselves
    const pendingAmount =
        !viaBank && !gateway.inferred && hasPendingAmount
            ? Math.max(0, toNumber(order.pendingAmount))
            : Math.max(0, grandTotal - paidAmount);

    const base = {
        paidAmount,
        pendingAmount,
        viaBank: viaBank || gateway.inferred,
    };


    /* ----------------------------------------------------------
       1. CANCELLED (ignored once verified money exists)
       ---------------------------------------------------------- */

    if (
        !viaBank &&
        CANCELLED_WORDS.some((word) => paymentStatus.includes(word))
    ) {
        return { state: 'cancelled', ...base };
    }


    /* ----------------------------------------------------------
       2. FAILED (ignored once verified money exists)
       ---------------------------------------------------------- */

    if (
        !viaBank &&
        FAILED_WORDS.some((word) => paymentStatus.includes(word))
    ) {
        return { state: 'failed', ...base };
    }


    /* ----------------------------------------------------------
       3. NO MONEY RECEIVED
       ---------------------------------------------------------- */

    if (paidAmount <= 0.01) {
        return { state: 'unpaid', ...base };
    }


    /* ----------------------------------------------------------
       4. FULL AMOUNT RECEIVED
       ---------------------------------------------------------- */

    const statusSaysPaid = statusIsPaid(paymentStatus);

    const amountsSayFullyPaid =
        grandTotal > 0 &&
        paidAmount >= grandTotal - 0.01 &&
        pendingAmount <= 0.01;

    // Admin verification is proof of payment, so it replaces the status-word check
    if (amountsSayFullyPaid && (statusSaysPaid || viaBank)) {
        return { state: 'fully_paid', ...base };
    }


    /* ----------------------------------------------------------
       5. PARTIAL PAYMENT
       ---------------------------------------------------------- */

    return { state: 'partial', ...base };
};


/* ============================================================
   MONEY FORMAT
   ============================================================ */

const money = (value) =>
    toNumber(value).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });


/* ============================================================
   PAYMENT METHOD LABEL
   ============================================================ */

export const getPaymentMethodLabel = (order) => {
    const rawMethod = String(
        order?.payment?.method ??
        order?.paymentMethod ??
        ''
    ).trim();

    const method = rawMethod.toLowerCase().replace(/[\s_-]+/g, '');

    if (method.includes('razorpay')) return 'Razorpay';

    if (method.includes('hdfc')) return 'HDFC';

    if (
        method.includes('bank') ||
        method.includes('wire') ||
        method.includes('neft') ||
        method.includes('rtgs') ||
        method.includes('imps')
    ) {
        return 'Bank Transfer';
    }

    // Unknown method string: show it as saved.
    if (rawMethod) return rawMethod;

    // No method saved: fall back to bank-transfer data if it really exists.
    const bankTransfer = order?.bankTransfer;

    if (
        bankTransfer &&
        (bankTransfer.referenceNumber ||
            bankTransfer.receiptUrl ||
            bankTransfer.paymentReceipt ||
            bankTransfer.receipt ||
            bankTransfer.verificationStatus)
    ) {
        return 'Bank Transfer';
    }

    return 'NA';
};


/* ============================================================
   ORDER DETAILS
   ============================================================ */

export const OrderDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const dispatch = useDispatch();

    const {
        ordersDetailsData,
        isRefresh,
    } = useSelector((state) => state.orders);


    /* ============================================================
       FETCH ORDER
       ============================================================ */

    useEffect(() => {
        if (!id) {
            return;
        }

        dispatch(getOrdersDetails(id));
    }, [dispatch, id, isRefresh]);


    /* ============================================================
       STATE
       ============================================================ */

    const [isModalOpen, setIsModalOpen] = useState(false);

    const [
        isEditPriceModalOpen,
        setIsEditPriceModalOpen,
    ] = useState(false);

    const [datas, setData] = useState([]);

    const [copied, setCopied] = useState(false);

    const [copiedPhone, setCopiedPhone] = useState(false);

    const [
        copiedPaymentid,
        setCopiedPaymentId,
    ] = useState(false);

    const [
        copiedShippingId,
        setCopiedShippingId,
    ] = useState(false);


    /* ============================================================
       ORDER
       ============================================================ */

    const order = ordersDetailsData?.data;


    /* ============================================================
       BANK TRANSFER VERIFICATION
       ============================================================ */

    const [bankTransferBusy, setBankTransferBusy] = useState(false);
    const [bankTransferError, setBankTransferError] = useState('');

    // Which remaining payment is currently being updated
    const [remainingBusyId, setRemainingBusyId] = useState('');

    // Reject-reason modal (shared by the main bank transfer and remaining payments)
    const REJECT_REASON_MAX = 500;
    const [rejectModalOpen, setRejectModalOpen] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [rejectReasonError, setRejectReasonError] = useState('');

    // Which remaining payment the reject dialog is for (null = main bank transfer)
    const [remainingRejectEntry, setRemainingRejectEntry] = useState(null);

    const rejectBusy = bankTransferBusy || Boolean(remainingBusyId);

    // Shared API call for verify / reject / pending. Returns true on success.
    const callBankTransferApi = async (endpoint, body = {}) => {
        setBankTransferBusy(true);
        setBankTransferError('');

        try {
            await api.init().patch(
                `/admin/bank-transfer/orders/${order._id}/${endpoint}`,
                body
            );

            await dispatch(getOrdersDetails(id));
            return true;
        } catch (error) {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                'Unable to update bank transfer status.';

            setBankTransferError(message);
            window.alert(message);
            return false;
        } finally {
            setBankTransferBusy(false);
        }
    };

    const closeRejectModal = () => {
        if (rejectBusy) return;
        setRejectModalOpen(false);
        setRejectReason('');
        setRejectReasonError('');
        setRemainingRejectEntry(null);
    };

    const submitBankTransferRejection = async () => {
        const reason = rejectReason.trim();

        if (!reason) {
            setRejectReasonError('A rejection reason is required.');
            return;
        }

        const ok = remainingRejectEntry
            ? await reviewRemaining(remainingRejectEntry, {
                action: 'REJECT',
                note: reason,
            })
            : await callBankTransferApi('reject', { reason });

        if (ok) {
            setRejectModalOpen(false);
            setRejectReason('');
            setRejectReasonError('');
            setRemainingRejectEntry(null);
        }
    };

    const handleBankTransferStatusChange = async (event) => {
        const nextStatus = event.target.value;
        const bankTransfer = order?.bankTransfer;
        const currentStatus =
            bankTransfer?.verificationStatus || 'PENDING_VERIFICATION';

        if (!order?._id || bankTransferBusy || nextStatus === currentStatus) {
            return;
        }

        // Warn when undoing a verified payment, since the paid amount will drop
        if (
            currentStatus === 'VERIFIED' &&
            !window.confirm(
                'This payment is already verified. Changing its status will update the paid amount of this order. Continue?'
            )
        ) {
            return;
        }

        if (nextStatus === 'VERIFIED') {
            const amountExpected = Number(bankTransfer?.amountExpected ?? 0);

            if (!Number.isFinite(amountExpected) || amountExpected <= 0) {
                window.alert('The expected payment amount is invalid. Please check the order.');
                return;
            }

            if (!window.confirm('Confirm that this payment was received and verified?')) {
                return;
            }

            // No manual amount entry: the expected amount is recorded as received.
            await callBankTransferApi('verify', { amountReceived: amountExpected });
        } else if (nextStatus === 'REJECTED') {
            setRemainingRejectEntry(null);
            setRejectReason('');
            setRejectReasonError('');
            setRejectModalOpen(true);
        } else if (nextStatus === 'PENDING_VERIFICATION') {
            if (
                currentStatus !== 'VERIFIED' &&
                !window.confirm('Return this transfer to pending verification?')
            ) {
                return;
            }

            await callBankTransferApi('pending');
        }
    };

    const orderProducts = order?.products || [];

    /* ============================================================
       REMAINING PAYMENTS (bank transfer / wire for the pending amount)
       ============================================================ */

    const remainingPayments = Array.isArray(order?.remainingPayments)
        ? order.remainingPayments
        : [];

    const resolveFileUrl = (raw) => {
        const value =
            typeof raw === 'string'
                ? raw.trim()
                : raw?.url || raw?.location || '';

        if (!value) return '';

        if (/^(https?:|data:|blob:)/i.test(value)) return value;

        return `${(process.env.REACT_APP_BASE_URL || '').replace(/\/+$/, '')}/${value.replace(/^\/+/, '')}`;
    };

    // Calls PATCH /admin/orders/:id/remaining-payments/:paymentId. Returns true on success.
    const reviewRemaining = async (entry, body) => {
        if (!order?._id || !entry?._id) return false;

        setRemainingBusyId(String(entry._id));

        try {
            await api.init().patch(
                `/admin/orders/${order._id}/remaining-payments/${entry._id}`,
                body
            );

            await dispatch(getOrdersDetails(id));
            return true;
        } catch (error) {
            window.alert(
                error?.response?.data?.message ||
                error?.message ||
                'Unable to update remaining payment.'
            );
            return false;
        } finally {
            setRemainingBusyId('');
        }
    };

    const handleRemainingStatusChange = async (entry, nextStatus) => {
        const current =
            entry?.status || entry?.verificationStatus || 'PENDING_VERIFICATION';

        if (!order?._id || !entry?._id || remainingBusyId || nextStatus === current) {
            return;
        }

        // Warn when undoing a verified payment, since the paid amount will drop
        if (
            current === 'VERIFIED' &&
            !window.confirm(
                'This payment is already verified. Changing its status will update the paid amount of this order. Continue?'
            )
        ) {
            return;
        }

        if (nextStatus === 'VERIFIED') {
            if (!window.confirm('Confirm that this payment was received and verified?')) {
                return;
            }

            await reviewRemaining(entry, {
                action: 'APPROVE',
                note: 'Payment verified by admin',
            });
        } else if (nextStatus === 'REJECTED') {
            // Same reason dialog as the main bank transfer
            setRemainingRejectEntry(entry);
            setRejectReason('');
            setRejectReasonError('');
            setRejectModalOpen(true);
        } else if (nextStatus === 'PENDING_VERIFICATION') {
            if (
                current !== 'VERIFIED' &&
                !window.confirm('Return this payment to pending verification?')
            ) {
                return;
            }

            await reviewRemaining(entry, {
                action: 'PENDING',
                note: 'Returned to pending verification by admin',
            });
        }
    };


    /* ============================================================
       ORDER TYPE
       ============================================================ */

    const isMTO =
        orderProducts.length > 0 &&
        orderProducts.every(
            (product) =>
                product?.orderType === 'Made to orders'
        );


    /* ============================================================
       STATUS MENU
       ============================================================ */

    const statusMenuItems = isMTO
        ? MTO_STATUSES.map((status) => (
            <MenuItem
                key={status.value}
                value={status.value}
            >
                {status.label}
            </MenuItem>
        ))
        : [
            <MenuItem
                key="NEW"
                value="NEW"
            >
                New
            </MenuItem>,

            <MenuItem
                key="SHIPPED"
                value="SHIPPED"
            >
                Out for delivery
            </MenuItem>,

            <MenuItem
                key="DELIVERED"
                value="DELIVERED"
            >
                Delivered
            </MenuItem>,
        ];


    /* ============================================================
       PAYMENT STATE
       ============================================================ */

    const paymentInfo = getPaymentState(order);


    /* ============================================================
       PAN IMAGE
       ============================================================ */

    const PAN_BASE_URL =
        process.env.REACT_APP_BASE_URL || '';

    const resolvePanImage = (src) => {
        if (!src || typeof src !== 'string') {
            return '';
        }

        if (/^(https?:|data:|blob:)/i.test(src)) {
            return src;
        }

        if (/^[A-Za-z0-9+/=\s]{100,}$/.test(src)) {
            return `data:image/jpeg;base64,${src}`;
        }

        return `${PAN_BASE_URL}/${src.replace(/^\//, '')}`;
    };


    /* ============================================================
       MODALS
       ============================================================ */

    const openModal = (data) => {
        setData(data);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    const openEditPriceModal = (data) => {
        setData(data);
        setIsEditPriceModalOpen(true);
    };

    const closeEditPriceModal = () => {
        setIsEditPriceModalOpen(false);
    };


    /* ============================================================
       DATE
       ============================================================ */

    const formatDate = (date) => {
        if (!date) {
            return '-';
        }

        const dateFromMongoDB = new Date(date);

        if (
            Number.isNaN(
                dateFromMongoDB.getTime()
            )
        ) {
            return '-';
        }

        const formattedDate =
            dateFromMongoDB.toLocaleDateString(
                'en-US',
                {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                }
            );

        const formattedTime =
            dateFromMongoDB.toLocaleTimeString(
                'en-US',
                {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                }
            );

        return `${formattedDate}, ${formattedTime}`;
    };


    /* ============================================================
       FORMIK
       ============================================================ */

    const {
        setFieldValue,
        values,
        setValues,
    } = useFormik({
        initialValues: {
            status: '',
        },

        onSubmit: async () => {
            // Status is updated directly in handleStatusChange.
        },
    });


    /* ============================================================
       STATUS CHANGE
       ============================================================ */

    const handleStatusChange = (event) => {
        const selectedStatus =
            event.target.value;

        if (selectedStatus) {
            if (
                selectedStatus === 'CANCELLED' &&
                !window.confirm(
                    'Are you sure you want to cancel this order?'
                )
            ) {
                return;
            }

            setFieldValue(
                'status',
                selectedStatus
            );

            dispatch(
                updateStatus({
                    val: {
                        status: selectedStatus,
                    },

                    id,

                    orderType: isMTO
                        ? 'Made to orders'
                        : order?.orderType,
                })
            );
        } else {
            setValues({
                status: selectedStatus,
            });
        }
    };


    /* ============================================================
       SET CURRENT ORDER STATUS
       ============================================================ */

    useEffect(() => {
        if (!ordersDetailsData?.data?.products) {
            return;
        }

        ordersDetailsData.data.products.forEach(
            (item) => {
                const statusArray =
                    item?.status;

                const lastStatus =
                    statusArray?.at(-1);

                if (!lastStatus) {
                    return;
                }

                if (
                    item.orderType ===
                    'Ready to ship orders'
                ) {
                    setFieldValue(
                        'status',
                        lastStatus.name
                    );
                } else if (
                    item.orderType ===
                    'Made to orders'
                ) {
                    setFieldValue(
                        'status',
                        currentStatus(item)
                    );
                }
            }
        );
    }, [
        ordersDetailsData,
        setFieldValue,
    ]);


    /* ============================================================
       COPY
       ============================================================ */

    const copyText = (text, setFlag) => {
        if (!text) {
            return;
        }

        navigator.clipboard
            .writeText(String(text))
            .then(() => {
                setFlag(true);

                setTimeout(
                    () => setFlag(false),
                    2000
                );
            })
            .catch((error) => {
                console.error(
                    'Failed to copy:',
                    error
                );
            });
    };


    const handleCopyEmail = () =>
        copyText(
            order?.userId?.email,
            setCopied
        );


    const handleCopyPhone = () =>
        copyText(
            order?.userId?.phone,
            setCopiedPhone
        );


    /* ============================================================
       PAYMENT DISPLAY ID
       ============================================================ */

    const paymentMethodLabel = getPaymentMethodLabel(order);

    const paymentDisplayId =
        paymentMethodLabel === 'HDFC'
            ? order?.hdfc_order_id
            : paymentMethodLabel === 'Bank Transfer'
                ? order?.payment?.id || order?.bankTransfer?.referenceNumber
                : order?.payment?.id;


    const handleCopyPaymentId = () =>
        copyText(
            paymentDisplayId,
            setCopiedPaymentId
        );


    /* ============================================================
       SHIPPING ID
       ============================================================ */

    const handleCopyShippingId = () =>
        copyText(
            order?.shippingId,
            setCopiedShippingId
        );


    /* ============================================================
       COPIED LABEL
       ============================================================ */

    const copiedLabel = (
        <span
            style={{
                marginLeft: 5,
                color: '#000',
                fontSize: 14,
                fontFamily: 'Poppins',
            }}
        >
            Copied!
        </span>
    );


    /* ============================================================
       CARD HEADER
       ============================================================ */

    const renderCardHeader = (
        icon,
        title
    ) => (
        <>
            <div
                className={
                    orderStyle.generalInfoStyle
                }
            >
                <div
                    className={
                        orderStyle.backgroundStyle
                    }
                >
                    {icon}
                </div>

                <div
                    className={
                        orderStyle.generalInfoTextStyle
                    }
                    style={{
                        paddingLeft: 10,
                    }}
                >
                    {title}
                </div>
            </div>

            <div
                className={
                    orderStyle.lineStyle
                }
                style={{ marginTop: 20 }}
            />
        </>
    );


    /* ============================================================
       LABEL
       ============================================================ */

    const renderLabel = (
        icon,
        label
    ) => (
        <div
            className={
                orderStyle.generalInfoStyle
            }
            style={{
                marginTop: 20,
            }}
        >
            {icon}

            <p
                className={
                    orderStyle.textStyle
                }
                style={{
                    paddingLeft: 10,
                }}
            >
                {label}
            </p>
        </div>
    );


    /* ============================================================
       ADDRESS CARD
       ============================================================ */

    const renderAddressCard = (
        title,
        addr
    ) => (
        <div
            className={
                orderStyle.shipingCardStyle
            }
            style={{
                marginTop: 20,
                padding: 20,
            }}
        >
            {renderCardHeader(
                <LocationIcon />,
                title
            )}

            {renderLabel(
                <HomeIcon />,
                'Address'
            )}

            <div
                className={
                    orderStyle.proNameText
                }
                style={{
                    marginLeft: 30,
                    marginTop: 10,
                }}
            >
                {addr?.firstName}{' '}
                {addr?.lastName},

                <br />

                {addr?.unit},{' '}
                {addr?.streetAddress},{' '}
                {addr?.city}{' '}
                {addr?.state}{' '}
                {addr?.pincode},{' '}
                {addr?.country}
            </div>
        </div>
    );


    /* ============================================================
       PAN / DRIVING LICENCE CARD
       ============================================================ */

    const renderPanCard = () => {
        const getCountry = (value) => {
            if (!value) return '';

            // Supports country values stored as strings or objects.
            if (typeof value === 'object') {
                return String(
                    value.name ||
                    value.country ||
                    value.label ||
                    value.code ||
                    value.isoCode ||
                    ''
                ).trim().toLowerCase();
            }

            return String(value).trim().toLowerCase();
        };

        const countryCandidates = [
            order?.shippingAddress?.country,
            order?.deliveryAddress?.country,
            order?.address?.country,
            order?.billingAddress?.country,
            order?.country,
            order?.user?.country,
            order?.userDetails?.country,
            order?.userId?.country,
        ];

        const country = getCountry(
            countryCandidates.find((value) => {
                const normalized = getCountry(value);
                return normalized !== '';
            })
        );

        const isIndia =
            country === 'in' ||
            country === 'ind' ||
            country === 'india' ||
            country.includes('india');

        const dlImage =
            order?.dlImage ||
            order?.drivingLicenseImage ||
            order?.drivingLicenceImage ||
            '';

        const dlNumber =
            order?.dlNumber ||
            order?.drivingLicenseNumber ||
            order?.drivingLicenceNumber ||
            '';

        /*
         * When country information exists, use it as the source
         * of truth. If it is missing, use the saved DL fields.
         */
        const isInternational = country
            ? !isIndia
            : Boolean(dlImage || dlNumber);

        const documentTitle = isInternational
            ? 'Government ID Details'
            : 'PAN Card Details';

        const documentNumber = isInternational
            ? dlNumber
            : order?.panNumber;

        const documentImage = isInternational
            ? dlImage
            : order?.panImage;

        const resolvedImage = documentImage
            ? resolvePanImage(documentImage)
            : '';

        return (
            <div
                className={orderStyle.viewCardStyle}
                style={{
                    marginTop: 20,
                    padding: 20,
                }}
            >
                {renderCardHeader(
                    <IDIcon />,
                    documentTitle
                )}

                {renderLabel(
                    <IDIcon />,
                    isInternational
                        ? 'Government ID Number'
                        : 'PAN Number'
                )}

                <div
                    className={orderStyle.proNameText}
                    style={{
                        marginLeft: 30,
                        marginTop: 10,
                        textTransform: 'none',
                        wordBreak: 'break-word',
                    }}
                >
                    {documentNumber || 'Not provided'}
                </div>

                {renderLabel(
                    <InfoReviewIcon />,
                    isInternational
                        ? 'Government ID Image'
                        : 'PAN Image'
                )}

                <div
                    style={{
                        marginLeft: 30,
                        marginTop: 10,
                    }}
                >
                    {resolvedImage ? (
                        <img
                            src={resolvedImage}
                            alt={
                                isInternational
                                    ? 'Driving Licence'
                                    : 'PAN Card'
                            }
                            onClick={() => openModal(resolvedImage)}
                            onError={(event) => {
                                event.currentTarget.style.display = 'none';
                            }}
                            style={{
                                width: 220,
                                maxWidth: '100%',
                                maxHeight: 300,
                                objectFit: 'contain',
                                border: '1px solid #E5E7EB',
                                borderRadius: 8,
                                display: 'block',
                                backgroundColor: '#fff',
                                cursor: 'pointer',
                            }}
                        />
                    ) : (
                        <p
                            style={{
                                color: '#858D9D',
                                fontSize: 13,
                            }}
                        >
                            No document uploaded
                        </p>
                    )}
                </div>
            </div>
        );
    };


    /* ============================================================
       BANK TRANSFER RECEIPT CARD
       ============================================================ */

    const renderBankTransferReceipt = () => {
        const bankTransfer = order?.bankTransfer;

        // Show this card only for orders that have bank-transfer data.
        if (!bankTransfer) {
            return null;
        }

        const rawReceiptUrl =
            bankTransfer.receiptUrl ||
            bankTransfer.paymentReceipt ||
            bankTransfer.receipt ||
            '';

        const receiptUrl =
            typeof rawReceiptUrl === 'string'
                ? rawReceiptUrl.trim()
                : typeof rawReceiptUrl === 'object'
                    ? rawReceiptUrl.url ||
                      rawReceiptUrl.location ||
                      ''
                    : '';

        const resolvedReceiptUrl =
            receiptUrl && /^(https?:|data:|blob:)/i.test(receiptUrl)
                ? receiptUrl
                : receiptUrl
                    ? `${(
                        process.env.REACT_APP_BASE_URL || ''
                    ).replace(/\/+$/, '')}/${receiptUrl.replace(/^\/+/, '')}`
                    : '';

        const isPdf =
            /\.pdf(?:$|[?#])/i.test(resolvedReceiptUrl);

        return (
            <div
                className={orderStyle.viewCardStyle}
                style={{
                    marginTop: 20,
                    padding: 20,
                }}
            >
                {renderCardHeader(
                    <PaymentIcon />,
                    'Bank Transfer Receipt'
                )}

                {renderLabel(
                    <PayIcon />,
                    'Reference number'
                )}

                <div
                    className={orderStyle.proNameText}
                    style={{
                        marginLeft: 30,
                        marginTop: 10,
                    }}
                >
                    {bankTransfer.referenceNumber || 'Not provided'}
                </div>

                {renderLabel(
                    <InfoReviewIcon />,
                    'Payment Verification Status'
                )}

                <div
                    style={{
                        marginLeft: 30,
                        marginTop: 10,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                    }}
                >
                    <Select
                        id="bank-transfer-verification-status"
                        size="small"
                        fullWidth
                        value={
                            bankTransfer.verificationStatus ||
                            'PENDING_VERIFICATION'
                        }
                        disabled={bankTransferBusy}
                        onChange={handleBankTransferStatusChange}
                    >
                        <MenuItem value="PENDING_VERIFICATION">
                            Payment Verification in Progress
                        </MenuItem>

                        <MenuItem value="VERIFIED">
                            Payment Verified
                        </MenuItem>

                        <MenuItem value="REJECTED">
                            Payment Verification Failed
                        </MenuItem>
                    </Select>

                    {bankTransferBusy && (
                        <span>Updating payment status...</span>
                    )}

                    {bankTransferError && (
                        <span style={{ color: 'red' }}>
                            {bankTransferError}
                        </span>
                    )}
                </div>

                {bankTransfer.remarks && (
                    <>
                        {renderLabel(
                            <InfoReviewIcon />,
                            'Remarks'
                        )}

                        <div
                            className={orderStyle.proNameText}
                            style={{
                                marginLeft: 30,
                                marginTop: 10,
                                textTransform: 'none',
                                wordBreak: 'break-word',
                            }}
                        >
                            {bankTransfer.remarks}
                        </div>
                    </>
                )}

                {renderLabel(
                    <PaymentIcon />,
                    'Payment Receipt'
                )}

                <div
                    style={{
                        marginLeft: 30,
                        marginTop: 10,
                    }}
                >
                    {!resolvedReceiptUrl ? (
                        <p
                            style={{
                                color: '#858D9D',
                                fontSize: 13,
                            }}
                        >
                            No payment receipt has been uploaded or saved for this order.
                        </p>
                    ) : (
                        <>
                            {!isPdf && (
                                <img
                                    src={resolvedReceiptUrl}
                                    alt="Bank transfer payment receipt"
                                    style={{
                                        width: 220,
                                        maxWidth: '100%',
                                        maxHeight: 300,
                                        objectFit: 'contain',
                                        border: '1px solid #E5E7EB',
                                        borderRadius: 8,
                                        display: 'block',
                                        backgroundColor: '#fff',
                                    }}
                                    onError={(event) => {
                                        event.currentTarget.style.display =
                                            'none';
                                    }}
                                />
                            )}

                            <a
                                href={resolvedReceiptUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                    display: 'inline-block',
                                    marginTop: 12,
                                    padding: '10px 16px',
                                    borderRadius: 6,
                                    backgroundColor: '#E87819',
                                    color: '#fff',
                                    textDecoration: 'none',
                                    fontSize: 13,
                                    fontWeight: 500,
                                }}
                            >
                                View Receipt
                            </a>
                        </>
                    )}
                </div>
            </div>
        );
    };


    /* ============================================================
       REMAINING PAYMENT CARD
       ============================================================ */

    const renderRemainingPayments = () => {
        if (!remainingPayments.length) {
            return null;
        }

        return (
            <div
                className={orderStyle.viewCardStyle}
                style={{
                    marginTop: 20,
                    padding: 20,
                }}
            >
                {renderCardHeader(
                    <PaymentIcon />,
                    'Remaining Payment'
                )}

                {remainingPayments.map((entry, index) => {
                    const status =
                        entry?.status ||
                        entry?.verificationStatus ||
                        'PENDING_VERIFICATION';

                    const rawEntryMethod = String(
                        entry?.method ||
                        entry?.paymentMethod ||
                        'BANK_TRANSFER'
                    );

                    const method =
                        rawEntryMethod === 'BANK_TRANSFER'
                            ? 'Bank Transfer'
                            : rawEntryMethod === 'INTERNATIONAL_WIRE'
                                ? 'International Wire'
                                : rawEntryMethod;

                    const amount = toNumber(
                        entry?.amount ??
                        entry?.amountExpected ??
                        entry?.amountReceived
                    );

                    const receiptUrl = resolveFileUrl(
                        entry?.receiptUrl ||
                        entry?.paymentReceipt ||
                        entry?.receipt
                    );

                    // Razorpay / HDFC payment or order id, when the backend saved one
                    const transactionId =
                        entry?.paymentId ||
                        entry?.transactionId ||
                        entry?.razorpayPaymentId ||
                        entry?.hdfcOrderId ||
                        entry?.hdfc_order_id ||
                        '';

                    const isPdf = /\.pdf(?:$|[?#])/i.test(receiptUrl);
                    const isBusy = remainingBusyId === String(entry?._id);

                    // Gateway payments (Razorpay / HDFC) are verified by the gateway,
                    // so only those stay locked. Bank transfers stay editable.
                    const isGateway =
                        /razorpay|hdfc/i.test(rawEntryMethod) ||
                        (Boolean(transactionId) && !receiptUrl);

                    return (
                        <div
                            key={entry?._id || index}
                            style={{
                                marginTop: index === 0 ? 0 : 24,
                                paddingTop: index === 0 ? 0 : 16,
                                borderTop: index === 0 ? 'none' : '1px solid #E5E7EB',
                            }}
                        >
                            {renderLabel(<PayIcon />, `Payment ${index + 1} · ${method}`)}

                            <div
                                className={orderStyle.proNameText}
                                style={{ marginLeft: 30, marginTop: 10 }}
                            >
                                ₹{money(amount)}
                                {entry?.createdAt && (
                                    <span
                                        style={{
                                            marginLeft: 8,
                                            color: '#858D9D',
                                            fontSize: 12,
                                        }}
                                    >
                                        {formatDate(entry.createdAt)}
                                    </span>
                                )}
                            </div>

                            {(entry?.referenceNumber || entry?.reference) && (
                                <>
                                    {renderLabel(<PayIcon />, 'Reference number')}

                                    <div
                                        className={orderStyle.proNameText}
                                        style={{
                                            marginLeft: 30,
                                            marginTop: 10,
                                            textTransform: 'none',
                                            wordBreak: 'break-word',
                                        }}
                                    >
                                        {entry.referenceNumber || entry.reference}
                                    </div>
                                </>
                            )}

                            {transactionId && (
                                <>
                                    {renderLabel(<IDIcon />, 'Transaction ID')}

                                    <div
                                        className={orderStyle.proNameText}
                                        style={{
                                            marginLeft: 30,
                                            marginTop: 10,
                                            textTransform: 'none',
                                            wordBreak: 'break-word',
                                        }}
                                    >
                                        {transactionId}
                                    </div>
                                </>
                            )}

                            {renderLabel(<InfoReviewIcon />, 'Payment Verification Status')}

                            <div
                                style={{
                                    marginLeft: 30,
                                    marginTop: 10,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 8,
                                }}
                            >
                                <Select
                                    size="small"
                                    fullWidth
                                    value={status}
                                    disabled={isBusy || isGateway}
                                    onChange={(e) =>
                                        handleRemainingStatusChange(entry, e.target.value)
                                    }
                                >
                                    <MenuItem value="PENDING_VERIFICATION">
                                        Payment Verification in Progress
                                    </MenuItem>

                                    <MenuItem value="VERIFIED">
                                        Payment Verified
                                    </MenuItem>

                                    <MenuItem value="REJECTED">
                                        Payment Verification Failed
                                    </MenuItem>
                                </Select>

                                {isBusy && <span>Updating payment status...</span>}
                            </div>

                            {(entry?.remarks || entry?.rejectionReason) && (
                                <>
                                    {renderLabel(<InfoReviewIcon />, 'Remarks')}

                                    <div
                                        className={orderStyle.proNameText}
                                        style={{
                                            marginLeft: 30,
                                            marginTop: 10,
                                            textTransform: 'none',
                                            wordBreak: 'break-word',
                                        }}
                                    >
                                        {entry.remarks || entry.rejectionReason}
                                    </div>
                                </>
                            )}

                            {receiptUrl && (
                                <>
                                    {renderLabel(<PaymentIcon />, 'Payment Receipt')}

                                    <div style={{ marginLeft: 30, marginTop: 10 }}>
                                        {!isPdf && (
                                            <img
                                                src={receiptUrl}
                                                alt="Remaining payment receipt"
                                                onClick={() => openModal(receiptUrl)}
                                                onError={(event) => {
                                                    event.currentTarget.style.display = 'none';
                                                }}
                                                style={{
                                                    width: 220,
                                                    maxWidth: '100%',
                                                    maxHeight: 300,
                                                    objectFit: 'contain',
                                                    border: '1px solid #E5E7EB',
                                                    borderRadius: 8,
                                                    display: 'block',
                                                    backgroundColor: '#fff',
                                                    cursor: 'pointer',
                                                }}
                                            />
                                        )}

                                        <a
                                            href={receiptUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                display: 'inline-block',
                                                marginTop: 12,
                                                padding: '10px 16px',
                                                borderRadius: 6,
                                                backgroundColor: '#E87819',
                                                color: '#fff',
                                                textDecoration: 'none',
                                                fontSize: 13,
                                                fontWeight: 500,
                                            }}
                                        >
                                            View Receipt
                                        </a>
                                    </div>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>
        );
    };

    /* ============================================================
       PAYMENT CARD
       ============================================================ */

    const renderPaymentCard = () => (
        <div
            className={
                orderStyle.viewCardStyle
            }
            style={{
                marginTop: 20,
                padding: 20,
            }}
        >
            {renderCardHeader(
                <PaymentIcon />,
                'Payment'
            )}

            <div
                className={
                    orderStyle.iconStyle
                }
            >
                <div>
                    {renderLabel(
                        <IDIcon />,
                        'ID'
                    )}

                    <div
                        className={
                            orderStyle.proNameText
                        }
                        style={{
                            marginLeft: 30,
                            marginTop: 10,
                        }}
                    >
                        {paymentDisplayId ||
                            'NA'}
                    </div>
                </div>

                <div
                    style={{
                        marginTop: 20,
                        cursor: 'pointer',
                    }}
                    onClick={
                        handleCopyPaymentId
                    }
                >
                    <CopyIcon />

                    {copiedPaymentid &&
                        copiedLabel}
                </div>
            </div>

            {renderLabel(
                <PayIcon />,
                'Payment Method'
            )}

            <div
                className={
                    orderStyle.proNameText
                }
                style={{
                    marginLeft: 30,
                    marginTop: 10,
                }}
            >
                {paymentMethodLabel}
            </div>
        </div>
    );


    /* ============================================================
       SHIPPING CARD
       ============================================================ */

    const renderShippingCard = () => (
        <div
            className={
                orderStyle.viewCardStyle
            }
            style={{
                marginTop: 20,
                padding: 20,
            }}
        >
            {renderCardHeader(
                <ShipingIcon />,
                'Shipping'
            )}

            <div
                className={
                    orderStyle.iconStyle
                }
            >
                <div>
                    {renderLabel(
                        <IDIcon />,
                        'Shipping ID'
                    )}

                    <div
                        className={
                            orderStyle.proNameText
                        }
                        style={{
                            marginLeft: 30,
                            marginTop: 10,
                        }}
                    >
                        {order?.shippingId ||
                            'NA'}
                    </div>
                </div>

                <div
                    style={{
                        marginTop: 20,
                        cursor: 'pointer',
                    }}
                    onClick={
                        handleCopyShippingId
                    }
                >
                    <CopyIcon />

                    {copiedShippingId &&
                        copiedLabel}
                </div>
            </div>

            {renderLabel(
                <ShipMethodIcon />,
                'Shipping Method'
            )}

            <div
                className={
                    orderStyle.proNameText
                }
                style={{
                    marginLeft: 30,
                    marginTop: 10,
                }}
            >
                Regular
            </div>
        </div>
    );


    /* ============================================================
       GENERAL INFORMATION CARD
       ============================================================ */

    const renderGeneralInfoCard = () => (
        <div
            className={
                orderStyle.viewCardStyle
            }
            style={{
                marginTop: 20,
                padding: 20,
            }}
        >
            {renderCardHeader(
                <InfoReviewIcon />,
                'General Information'
            )}

            {renderLabel(
                <Orders />,
                'Order status'
            )}

            <div
                style={{
                    marginLeft: 30,
                    marginTop: 10,
                }}
            >
                <Select
                    labelId="demo-simple-select-label"
                    id="demo-simple-select"
                    sx={{
                        ...formselect,
                        width: '100%',
                        maxWidth: '282px',

                        '& .MuiSelect-select': {
                            fontWeight:
                                values.status
                                    ? '500'
                                    : '400',

                            color:
                                values.status
                                    ? '#081735'
                                    : '#858D9D',
                        },
                    }}
                    IconComponent={(props) => (
                        <ArrowDropDownIcon
                            {...props}
                            style={{
                                fontSize: '18px',
                            }}
                        />
                    )}
                    displayEmpty
                    name="status"
                    value={values.status}
                    onChange={
                        handleStatusChange
                    }
                    MenuProps={{
                        PaperProps: {
                            style: {
                                maxHeight: '60vh',
                            },
                        },
                    }}
                >
                    <MenuItem value="">
                        Select
                    </MenuItem>

                    {statusMenuItems}
                </Select>
            </div>

            {renderLabel(
                <Customer />,
                'Customer'
            )}

            <div
                className={
                    orderStyle.proNameText
                }
                style={{
                    marginLeft: 30,
                    marginTop: 10,
                }}
            >
                {order?.userId?.firstName}{' '}
                {order?.userId?.lastName}
            </div>

            <div
                className={
                    orderStyle.iconStyle
                }
            >
                <div>
                    {renderLabel(
                        <EmailIcon />,
                        'Email'
                    )}

                    <div
                        className={
                            orderStyle.proNameText
                        }
                        style={{
                            marginLeft: 30,
                            marginTop: 10,
                            textTransform:
                                'none',
                        }}
                    >
                        {order?.userId?.email}
                    </div>
                </div>

                <div
                    style={{
                        marginTop: 20,
                        cursor: 'pointer',
                    }}
                    onClick={
                        handleCopyEmail
                    }
                >
                    <CopyIcon />

                    {copied &&
                        copiedLabel}
                </div>
            </div>

            <div
                className={
                    orderStyle.iconStyle
                }
            >
                <div>
                    {renderLabel(
                        <PhoneIcon />,
                        'Phone Number'
                    )}

                    <div
                        className={
                            orderStyle.proNameText
                        }
                        style={{
                            marginLeft: 30,
                            marginTop: 10,
                        }}
                    >
                        {order?.userId?.phone}
                    </div>
                </div>

                <div
                    style={{
                        marginTop: 20,
                        cursor: 'pointer',
                    }}
                    onClick={
                        handleCopyPhone
                    }
                >
                    <CopyIcon />

                    {copiedPhone &&
                        copiedLabel}
                </div>
            </div>
        </div>
    );


    /* ============================================================
       PAYMENT STATUS CELL
       ============================================================ */

    const renderPaymentStatusCell = (item) => {
        const {
            state,
            paidAmount: orderPaidAmount,
            pendingAmount: orderPendingAmount,
            viaBank,
        } = paymentInfo;

        const productTotal = Math.max(0, toNumber(item?.sellingPrice));

        const allProductTotals = orderProducts.reduce(
            (sum, product) => sum + Math.max(0, toNumber(product?.sellingPrice)),
            0
        );

        const productShare = allProductTotals > 0
            ? productTotal / allProductTotals
            : (orderProducts.length === 1 ? 1 : 0);

        // When bank money is verified (or a gateway amount was inferred),
        // split the order totals by product share. Per-item fields from the
        // backend may not be updated yet.
        const hasProductPaidAmount =
            !viaBank &&
            (
                (item?.adPaymentAmount !== undefined &&
                    item?.adPaymentAmount !== null &&
                    item?.adPaymentAmount !== '') ||
                (item?.advancePaid !== undefined &&
                    item?.advancePaid !== null &&
                    item?.advancePaid !== '') ||
                (item?.paidAmount !== undefined &&
                    item?.paidAmount !== null &&
                    item?.paidAmount !== '')
            );

        const hasProductPendingAmount =
            !viaBank &&
            item?.pendingAmount !== undefined &&
            item?.pendingAmount !== null &&
            item?.pendingAmount !== '';

        const productPaidAmount = hasProductPaidAmount
            ? toNumber(
                item?.adPaymentAmount ??
                item?.advancePaid ??
                item?.paidAmount
            )
            : orderPaidAmount * productShare;

        const productPendingAmount = hasProductPendingAmount
            ? Math.max(0, toNumber(item?.pendingAmount))
            : (state === 'fully_paid'
                ? 0
                : orderPendingAmount * productShare);

        if (state === 'cancelled') {
            return (
                <div style={{
                    color: '#E4483D',
                    fontSize: 12,
                    fontWeight: 500,
                }}>
                    Payment Cancelled
                </div>
            );
        }

        if (state === 'failed') {
            return (
                <div style={{
                    color: '#E4483D',
                    fontSize: 12,
                    fontWeight: 500,
                }}>
                    Payment Failed
                </div>
            );
        }

        // Fully paid is checked before Unpaid so a stale per-item
        // paidAmount of 0 cannot hide a fully paid order.
        if (state === 'fully_paid') {
            return (
                <div className={orderStyle.fullyPaid}>
                    Fully Paid
                </div>
            );
        }

        if (state === 'unpaid' || productPaidAmount <= 0.01) {
            return (
                <div style={{
                    color: '#858D9D',
                    fontSize: 12,
                    fontWeight: 500,
                }}>
                    Unpaid
                </div>
            );
        }

        if (
            productTotal > 0 &&
            productPaidAmount >= productTotal - 0.01 &&
            productPendingAmount <= 0.01
        ) {
            return (
                <div className={orderStyle.fullyPaid}>
                    Fully Paid
                </div>
            );
        }

        return (
            <div
                className={orderStyle.pendingAmountStyle}
                style={{ fontSize: 10 }}
            >
                Ad paid: ₹{money(productPaidAmount)}

                <br />

                <div
                    className={orderStyle.pendingAmount}
                    onClick={() => openEditPriceModal(ordersDetailsData)}
                    style={{ cursor: 'pointer' }}
                >
                    Pending: ₹{money(productPendingAmount)}
                    <EditBlackIcon />
                </div>
            </div>
        );
    };

    /* ============================================================
       RENDER
       ============================================================ */

    return (
        <div className={orderStyle.page}>
            <div
                className={`${productStyle.container} ${orderStyle.pageHeader}`}
            >
                <div>
                    <div>
                        <h2
                            className={productStyle.categoryText}
                            style={{ wordBreak: 'break-all' }}
                        >
                            Order {order?._id}
                        </h2>
                    </div>

                    <div
                        className={
                            productStyle.home
                        }
                        style={{
                            marginTop: 10,
                        }}
                    >
                        <CustomSeparator
                            dashboard="Dashboard"
                            type="Orders"
                            subType={`Order #${order?._id}`}
                        />
                    </div>
                </div>

                <div
                    className={`${productStyle.attributeStyle} ${orderStyle.actionRow}`}
                    style={{
                        marginTop: 20,
                    }}
                >
                    <div
                        className={
                            orderStyle.exportStyle
                        }
                        onClick={() =>
                            navigate(
                                `/orders/Orders/CustomerReviews/${order?._id}`
                            )
                        }
                    >
                        Customer reviews
                    </div>

                    <div
                        className={
                            productStyle.buttonStyle
                        }
                        style={{
                            backgroundColor:
                                '#E87819',
                        }}
                        onClick={() =>
                            navigate(
                                '/orders/Orders?tab=0'
                            )
                        }
                    >
                        <span
                            className={
                                productStyle.addcategoryText
                            }
                        >
                            Back To List
                        </span>
                    </div>
                </div>
            </div>


            <div
                style={{
                    marginBottom: 30,
                }}
            >
                {/* =================================================
                    PRODUCT INFORMATION
                    ================================================= */}

                <div
                    className={
                        orderStyle.productStockContainer
                    }
                    style={{
                        marginTop: 20,
                    }}
                >
                    <div
                        className={
                            orderStyle.productStyle
                        }
                        style={{
                            padding: 20,
                        }}
                    >
                        <div
                            className={
                                orderStyle.iconStyle
                            }
                        >
                            <div
                                className={
                                    orderStyle.textStyle
                                }
                                style={{
                                    fontSize: 16,
                                    color: '#000',
                                    fontWeight: '600',
                                }}
                            >
                                Products
                            </div>

                            <div
                                style={{
                                    marginLeft: 10,
                                    width: 30,
                                    height: 28,
                                    borderRadius: 8,
                                    backgroundColor:
                                        '#E9FAF7',
                                    textAlign:
                                        'center',
                                }}
                            >
                                <span
                                    style={{
                                        color:
                                            '#1A9882',
                                        fontSize: 14,
                                        fontWeight:
                                            '600',
                                    }}
                                >
                                    {
                                        order?.products
                                            ?.length
                                    }
                                </span>
                            </div>
                        </div>

                        <div
                            className={
                                orderStyle.iconStyle
                            }
                            style={{
                                gap: 10,
                                alignItems:
                                    'flex-start',
                            }}
                        >
                            <div
                                className={
                                    orderStyle.dateStyle
                                }
                                style={{
                                    gap: 8,
                                }}
                            >
                                <DatePickerIcon />

                                <div
                                    className={
                                        orderStyle.filterTextStyle
                                    }
                                >
                                    {formatDate(
                                        order?.updatedAt
                                    )}
                                </div>
                            </div>

                            <div
                                className={
                                    orderStyle.goldRateStyle
                                }
                            >
                                Gold rate 18k:

                                <span>
                                    ₹
                                    {
                                        order?.goldRate18k
                                    }
                                    /g
                                </span>

                                <br />

                                Gold rate 22k:

                                <span>
                                    ₹
                                    {
                                        order?.goldRate22k
                                    }
                                    /g
                                </span>
                            </div>
                        </div>
                    </div>


                    <div className={orderStyle.tableSplit}>
                        {/* =================================================
                            PRODUCTS TABLE
                            ================================================= */}

                        <div className={orderStyle.tableLeft}>
                            <div
                                className={
                                    orderStyle.scrollContainer
                                }
                            >
                                <div
                                    className={
                                        orderStyle.header
                                    }
                                >
                                    <div className={orderStyle.productTextStyle}>
                                        Product
                                    </div>

                                    <div className={orderStyle.goldTypeText}>
                                        Gold Type
                                    </div>

                                    <div className={orderStyle.goldWeightText}>
                                        Gold Weight
                                    </div>

                                    <div className={orderStyle.goldRateText}>
                                        Gold Rate
                                    </div>

                                    <div className={orderStyle.makingChargesText}>
                                        Making Charges
                                    </div>

                                    <div className={orderStyle.stoneChargesText}>
                                        Stone Charges
                                    </div>

                                    <div className={orderStyle.diamondCaratText}>
                                        Diamond Carat
                                    </div>

                                    <div className={orderStyle.diamondPerCaratText}>
                                        Diamond Per Carat
                                    </div>

                                    <div className={orderStyle.diamondCostText}>
                                        Diamond Cost
                                    </div>

                                    <div className={orderStyle.polkiCarateText}>
                                        Polki Carat
                                    </div>

                                    <div className={orderStyle.polkiPerCaratText}>
                                        Polki Per Carat
                                    </div>

                                    <div className={orderStyle.polkiCostText}>
                                        Polki Cost
                                    </div>

                                    <div className={orderStyle.gstText}>
                                        Gst
                                    </div>

                                    <div className={orderStyle.finalPriceText}>
                                        Final Sale Price
                                    </div>
                                </div>


                                <div>
                                    {order?.products?.map(
                                        (item, index) => (
                                            <React.Fragment key={index}>
                                                <div className={orderStyle.info}>
                                                    <div className={orderStyle.productTextStyle}>
                                                        <div>
                                                            <img
                                                                src={item?.productId?.featurerdImage}
                                                                width={40}
                                                                height={40}
                                                                style={{
                                                                    borderRadius: 5,
                                                                    objectFit: 'cover',
                                                                }}
                                                                alt=""
                                                            />
                                                        </div>

                                                        <div
                                                            style={{
                                                                marginLeft: 5,
                                                            }}
                                                        >
                                                            <div className={orderStyle.orderTypeStyle}>
                                                                {item?.orderType ===
                                                                'Made to orders'
                                                                    ? 'Made to order'
                                                                    : 'Ready to ship'}
                                                            </div>

                                                            <p className={orderStyle.proNameText}>
                                                                {item?.productId?.productName?.length > 25
                                                                    ? `${item?.productId?.productName?.substring(
                                                                        0,
                                                                        25
                                                                    )}...`
                                                                    : item?.productId?.productName}
                                                            </p>
                                                        </div>
                                                    </div>


                                                    <div className={orderStyle.goldTypeText}>
                                                        {item?.productId?.gold?.type === 'k18'
                                                            ? '18k'
                                                            : '22k'}
                                                    </div>


                                                    <div
                                                        className={orderStyle.goldWeightText}
                                                        style={{
                                                            letterSpacing: '-0.5px',
                                                            textTransform: 'lowercase',
                                                        }}
                                                    >
                                                        {item?.productId?.pricing?.goldWeight?.value ||
                                                            '-'}
                                                        g

                                                        {order?.extraWeight > 0 && (
                                                            <p className={orderStyle.exWeighttyle}>
                                                                Ex:
                                                                {order?.extraWeight}
                                                                g
                                                            </p>
                                                        )}
                                                    </div>


                                                    <div className={orderStyle.goldRateText}>
                                                        ₹
                                                        {item?.productId?.pricing?.goldRate?.value?.toLocaleString(
                                                            'en-IN'
                                                        ) || '-'}
                                                    </div>


                                                    <div className={orderStyle.makingChargesText}>
                                                        {item?.productId?.pricing?.makingCharges?.value ||
                                                            '-'}
                                                        %
                                                    </div>


                                                    <div className={orderStyle.stoneChargesText}>
                                                        ₹
                                                        {item?.productId?.pricing?.stoneCharges?.value?.toLocaleString(
                                                            'en-IN'
                                                        ) || '-'}
                                                    </div>


                                                    <div className={orderStyle.diamondCaratText}>
                                                        {item?.productId?.pricing?.diamondCarat?.value ||
                                                            '-'}
                                                    </div>


                                                    <div className={orderStyle.diamondPerCaratText}>
                                                        ₹
                                                        {item?.productId?.pricing?.diamondPerCarat?.value?.toLocaleString(
                                                            'en-IN'
                                                        ) || '-'}
                                                    </div>


                                                    <div className={orderStyle.diamondCostText}>
                                                        ₹
                                                        {item?.productId?.pricing?.diamondCost?.value?.toLocaleString(
                                                            'en-IN'
                                                        ) || '-'}
                                                    </div>


                                                    <div className={orderStyle.polkiCarateText}>
                                                        {item?.productId?.pricing?.polkiCarat?.value ||
                                                            '-'}
                                                    </div>


                                                    <div className={orderStyle.polkiPerCaratText}>
                                                        ₹
                                                        {item?.productId?.pricing?.polkiPerCarat?.value?.toLocaleString(
                                                            'en-IN'
                                                        ) || '-'}
                                                    </div>


                                                    <div className={orderStyle.polkiCostText}>
                                                        ₹
                                                        {item?.productId?.pricing?.polkiCost?.value?.toLocaleString(
                                                            'en-IN'
                                                        ) || '-'}
                                                    </div>


                                                    <div className={orderStyle.gstText}>
                                                        {item?.productId?.pricing?.gst?.value || '-'}
                                                        %
                                                    </div>


                                                    <div className={orderStyle.finalPriceText}>
                                                        ₹
                                                        {item?.sellingPrice?.toLocaleString(
                                                            'en-IN',
                                                            {
                                                                minimumFractionDigits: 2,
                                                                maximumFractionDigits: 2,
                                                            }
                                                        )}
                                                    </div>
                                                </div>


                                                <div className={orderStyle.bottomLineStyle} />
                                            </React.Fragment>
                                        )
                                    )}
                                </div>
                            </div>

                            <div
                                className={
                                    orderStyle.bottomLineStyle
                                }
                            />
                        </div>


                        {/* =================================================
                            STATUS + PAYMENT
                            ================================================= */}

                        <div className={orderStyle.tableRight}>
                            <div
                                className={
                                    orderStyle.scrollContainer
                                }
                            >
                                <div
                                    className={
                                        orderStyle.header
                                    }
                                >
                                    <div className={orderStyle.qytText}>
                                        Status
                                    </div>

                                    <div
                                        className={
                                            orderStyle.pendingAmountStyle
                                        }
                                        style={{
                                            fontSize: 14,
                                        }}
                                    >
                                        Payment
                                    </div>

                                    <div className={orderStyle.priceStyle}>
                                        Total
                                    </div>
                                </div>


                                <div>
                                    {order?.products?.map(
                                        (item, index) => {
                                            const arr = item?.status;

                                            const lastValue = arr?.at(-1);

                                            const isMTOItem =
                                                item?.orderType ===
                                                'Made to orders';

                                            const meta = getStatusMeta(
                                                currentStatus(item)
                                            );

                                            return (
                                                <React.Fragment key={index}>
                                                    <div className={orderStyle.info}>
                                                        {/* ORDER STATUS */}

                                                        <div
                                                            style={{
                                                                width: '35%',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                            }}
                                                        >
                                                            <div
                                                                style={{
                                                                    backgroundColor:
                                                                        isMTOItem
                                                                            ? meta.bg
                                                                            : lastValue?.name === 'NEW'
                                                                                ? '#FFFFFF'
                                                                                : lastValue?.name === 'PROCESSING'
                                                                                    ? '#F439391A'
                                                                                    : lastValue?.name === 'DELIVERED'
                                                                                        ? '#EAF8FF'
                                                                                        : '#3250FF1A',

                                                                    width: '80%',
                                                                    height: '30px',
                                                                    minHeight: '30px',
                                                                    maxHeight: '30px',
                                                                    borderRadius: 10,
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    paddingLeft: 7,
                                                                    paddingRight: 7,
                                                                    boxSizing: 'border-box',
                                                                    flexShrink: 0,
                                                                }}
                                                            >
                                                                <span
                                                                    style={{
                                                                        fontFamily: 'DM Sans',
                                                                        fontSize: 11,
                                                                        fontWeight: '400',
                                                                        lineHeight: 18.23,
                                                                        letterSpacing: 0.1,
                                                                        textAlign: 'center',
                                                                        color:
                                                                            isMTOItem
                                                                                ? meta.color
                                                                                : lastValue?.name === 'NEW'
                                                                                    ? '#4A4C56'
                                                                                    : lastValue?.name === 'PROCESSING'
                                                                                        ? '#F86624'
                                                                                        : lastValue?.name === 'DELIVERED'
                                                                                            ? '#2BB2FE'
                                                                                            : '#3250FF',
                                                                    }}
                                                                >
                                                                    {isMTOItem
                                                                        ? meta.label
                                                                        : lastValue?.name === 'NEW'
                                                                            ? 'New'
                                                                            : lastValue?.name === 'PROCESSING'
                                                                                ? 'Processing'
                                                                                : lastValue?.name === 'DELIVERED'
                                                                                    ? 'Delivered'
                                                                                    : 'Out for delivery'}
                                                                </span>
                                                            </div>
                                                        </div>


                                                        {/* PAYMENT */}

                                                        <div
                                                            style={{
                                                                width: '35%',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                            }}
                                                        >
                                                            {renderPaymentStatusCell(item)}
                                                        </div>


                                                        {/* TOTAL */}

                                                        <div className={orderStyle.priceStyle}>
                                                            ₹
                                                            {toNumber(
                                                                order?.total
                                                            ).toLocaleString(
                                                                'en-IN',
                                                                {
                                                                    minimumFractionDigits: 2,
                                                                    maximumFractionDigits: 2,
                                                                }
                                                            )}
                                                        </div>
                                                    </div>


                                                    <div className={orderStyle.bottomLineStyle} />
                                                </React.Fragment>
                                            );
                                        }
                                    )}
                                </div>


                                <div
                                    className={
                                        orderStyle.bottomLineStyle
                                    }
                                />


                                {/* SHIPPING RATE */}

                                <div className={orderStyle.info}>
                                    <div className={orderStyle.pendingAmountStyle}>
                                        Shipping Rate
                                    </div>

                                    <div className={orderStyle.totalAmountStyle}>
                                        ₹{' '}
                                        {order?.shippingRate}
                                    </div>
                                </div>


                                <div
                                    className={
                                        orderStyle.bottomLineStyle
                                    }
                                />


                                {/* GRAND TOTAL */}

                                <div className={orderStyle.info}>
                                    <div
                                        className={
                                            orderStyle.pendingAmountStyle
                                        }
                                        style={{
                                            fontWeight: 500,
                                        }}
                                    >
                                        Grand Total
                                    </div>

                                    <div
                                        className={
                                            orderStyle.totalAmountStyle
                                        }
                                        style={{
                                            fontWeight: 500,
                                        }}
                                    >
                                        ₹{' '}
                                        {toNumber(
                                            order?.grandTotal
                                        ).toLocaleString(
                                            'en-IN',
                                            {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            }
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                {/* =========================================================
                    DESKTOP CARDS
                    ========================================================= */}

                <div
                    className={
                        orderStyle.cardWrap
                    }
                >
                    <div>
                        {renderAddressCard(
                            'Shipping Address',
                            order?.shippingAddress
                        )}

                        {renderPanCard()}

                        {renderBankTransferReceipt()}
                    </div>

                    <div>
                        {renderAddressCard(
                            'Billing Address',
                            order?.billingAddress
                        )}

                        {renderPaymentCard()}

                        {renderRemainingPayments()}
                    </div>

                    {renderGeneralInfoCard()}
                </div>


                {/* =========================================================
                    TAB VIEW
                    ========================================================= */}

                <div
                    className={
                        orderStyle.tabViewCard
                    }
                >
                    <div>
                        {renderGeneralInfoCard()}

                        {renderAddressCard(
                            'Shipping Address',
                            order?.shippingAddress
                        )}

                        {renderPanCard()}

                        {renderBankTransferReceipt()}
                    </div>

                    <div>
                        {renderAddressCard(
                            'Billing Address',
                            order?.billingAddress
                        )}

                        {renderPaymentCard()}

                        {renderRemainingPayments()}

                        {renderShippingCard()}
                    </div>
                </div>
            </div>


            {/* =========================================================
                MODALS
                ========================================================= */}

            <PreviewModal
                onClose={closeModal}
                open={isModalOpen}
                data={datas}
            />

            <EditPriceModal
                onClose={closeEditPriceModal}
                open={isEditPriceModalOpen}
                data={datas}
            />


            {/* =========================================================
                REJECT PAYMENT REASON DIALOG
                (shared by the main bank transfer and remaining payments)
                ========================================================= */}

            <Dialog
                open={rejectModalOpen}
                onClose={closeRejectModal}
                fullWidth
                maxWidth="xs"
                PaperProps={{
                    sx: {
                        borderRadius: '16px',
                        padding: '8px',
                    },
                }}
            >
                <DialogTitle
                    sx={{
                        fontFamily: 'Poppins, sans-serif',
                        fontWeight: 600,
                        fontSize: 18,
                        color: '#081735',
                        pb: 0.5,
                    }}
                >
                    Reject payment verification
                </DialogTitle>

                <DialogContent>
                    <p
                        style={{
                            margin: '0 0 16px',
                            fontFamily: 'Poppins, sans-serif',
                            fontSize: 13,
                            color: '#858D9D',
                            lineHeight: 1.5,
                        }}
                    >
                        Tell us why this payment could not be verified.
                        This reason will be saved with the order.
                    </p>

                    <TextField
                        autoFocus
                        fullWidth
                        multiline
                        minRows={4}
                        maxRows={8}
                        placeholder="e.g. Amount not received, reference number does not match, receipt is unclear..."
                        value={rejectReason}
                        disabled={rejectBusy}
                        onChange={(e) => {
                            setRejectReason(
                                e.target.value.slice(0, REJECT_REASON_MAX)
                            );
                            if (rejectReasonError) setRejectReasonError('');
                        }}
                        error={Boolean(rejectReasonError)}
                        helperText={
                            rejectReasonError ||
                            `${rejectReason.length}/${REJECT_REASON_MAX}`
                        }
                        FormHelperTextProps={{
                            sx: {
                                textAlign: rejectReasonError ? 'left' : 'right',
                                mx: 0,
                            },
                        }}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                borderRadius: '10px',
                                fontFamily: 'Poppins, sans-serif',
                                fontSize: 14,
                                '&.Mui-focused fieldset': {
                                    borderColor: '#E87819',
                                },
                            },
                        }}
                    />
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
                    <Button
                        onClick={closeRejectModal}
                        disabled={rejectBusy}
                        sx={{
                            textTransform: 'none',
                            fontFamily: 'Poppins, sans-serif',
                            color: '#4A4C56',
                            border: '1px solid #E5E7EB',
                            borderRadius: '8px',
                            px: 2.5,
                        }}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        onClick={submitBankTransferRejection}
                        disabled={rejectBusy || !rejectReason.trim()}
                        sx={{
                            textTransform: 'none',
                            fontFamily: 'Poppins, sans-serif',
                            backgroundColor: '#E4483D',
                            borderRadius: '8px',
                            boxShadow: 'none',
                            px: 2.5,
                            '&:hover': {
                                backgroundColor: '#c93a30',
                                boxShadow: 'none',
                            },
                        }}
                    >
                        {rejectBusy ? 'Rejecting...' : 'Reject Payment'}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};