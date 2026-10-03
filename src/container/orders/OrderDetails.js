import React, { useEffect, useState } from 'react';
import orderStyle from './orderDetails.module.css';
import productStyle from '../../container/product/product.module.css'
import { CopyIcon, Customer, DatePickerIcon, DownloadIcon, EditBlackIcon, EmailIcon, ForwardIcon, HomeIcon, IDIcon, InfoReviewIcon, InvoiceIcon, LocationIcon, Orders, PayIcon, PaymentIcon, PhoneIcon, ShipingIcon, ShipMethodIcon } from '../../svg';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getOrdersDetails, getCustomerReviews, updateStatus } from '../../redux/ordersSlice';
import PreviewModal from '../../component/PreviewModal';
import EditPriceModal from './EditPriceModal';
import { formselect } from '../../MaterialsUI';
import { MenuItem, Select } from '@mui/material';
import { useFormik } from 'formik';
import { ArrowDropDownIcon } from '@mui/x-date-pickers';
import CustomSeparator from '../../component/CustomizedBreadcrumb';
import { MTO_STATUSES, currentStatus, getStatusMeta } from '../../helper/madeToOrderStatus';

/* ============================================================
   PAYMENT STATE
   "Fully Paid" is shown ONLY when real money was received.
   cancelled / failed  -> red label
   nothing received    -> "Unpaid"
   money + balance due -> "Ad paid / Pending"
   money + no balance  -> "Fully Paid"
============================================================ */

const PAID_WORDS = ['fully paid', 'full paid', 'paid', 'charged', 'success'];

export const getPaymentState = (order) => {
    const status = String(
        order?.payment?.status ?? order?.paymentStatus ?? ''
    ).trim().toLowerCase();

    const method = order?.payment?.method;

    const paidAmount = Number(order?.paidAmount ?? order?.advancePaid ?? 0) || 0;
    const pendingAmount = Number(order?.pendingAmount ?? 0) || 0;
    const grandTotal = Number(order?.grandTotal ?? 0) || 0;

    // cancelled / failed always wins over everything else
    const isCancelled = /cancel|abort/.test(status);
    const isFailed = /fail|declin/.test(status);

    // money must actually have been received
    // (non-HDFC orders such as Razorpay also count a stored payment id)
    const hasMoneyReceived =
        paidAmount > 0.01 ||
        (method !== 'HDFC' && Boolean(order?.payment?.id));

    const statusSaysPaid = PAID_WORDS.includes(status);
    const amountsSayPaid = grandTotal > 0 && paidAmount >= grandTotal - 0.01;

    let state = 'partial';

    if (isCancelled) {
        state = 'cancelled';
    } else if (isFailed) {
        state = 'failed';
    } else if (!hasMoneyReceived) {
        state = 'unpaid';
    } else if (pendingAmount <= 0.01 && (statusSaysPaid || amountsSayPaid)) {
        state = 'fully_paid';
    }

    return { state, paidAmount, pendingAmount };
};

const money = (n) =>
    Number(n || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });


export const OrderDetails = () => {
    const navigate = useNavigate()
    const { id } = useParams();

    const dispatch = useDispatch();
    const { ordersDetailsData, isRefresh } = useSelector((state) => state.orders);

    useEffect(() => {
        dispatch(getOrdersDetails(id))
    }, [dispatch, id, isRefresh])


    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditPriceModalOpen, setIsEditPriceModalOpen] = useState(false);
    const [datas, setData] = useState([]);
    const [copied, setCopied] = useState(false);
    const [copiedPhone, setCopiedPhone] = useState(false);
    const [copiedPaymentid, setCopiedPaymentId] = useState(false);
    const [copiedShippingId, setCopiedShippingId] = useState(false);

    const order = ordersDetailsData?.data;

    // Order is "made to order" only when every product in it is made to order
    const orderProducts = order?.products || [];
    const isMTO = orderProducts.length > 0 && orderProducts.every((p) => p?.orderType === 'Made to orders');

    // Dropdown options (shared by the desktop card and the tab-view card)
    const statusMenuItems = isMTO
        ? MTO_STATUSES.map((s) => (
            <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
        ))
        : [
            <MenuItem key="NEW" value="NEW">New</MenuItem>,
            <MenuItem key="PROCESSING" value="PROCESSING">Processing</MenuItem>,
            <MenuItem key="SHIPPED" value="SHIPPED">Out for delivery</MenuItem>,
            <MenuItem key="DELIVERED" value="DELIVERED">Delivered</MenuItem>,
        ];

    // Payment state (order level)
    const paymentInfo = getPaymentState(order);


    // Makes the PAN image URL loadable whether it came from web (full URL) or the app (relative path / raw base64)
    const PAN_BASE_URL = process.env.REACT_APP_BASE_URL || '';
    const resolvePanImage = (src) => {
        if (!src || typeof src !== 'string') return '';
        if (/^(https?:|data:|blob:)/i.test(src)) return src;
        if (/^[A-Za-z0-9+/=\s]{100,}$/.test(src)) return `data:image/jpeg;base64,${src}`;
        return `${PAN_BASE_URL}/${src.replace(/^\//, '')}`;
    };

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

    const formatDate = (date) => {
        const dateFromMongoDB = new Date(date);

        const formattedDate = dateFromMongoDB.toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });

        const formattedTime = dateFromMongoDB.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        });

        return `${formattedDate}, ${formattedTime}`;
    };

    const {
        setFieldValue,
        values,
        setValues
    } = useFormik({
        initialValues: {
            status: "",
        },
        onSubmit: async (values) => {
            // dispatch(updateStatus({ values, id }));
        }
    });


    const handleStatusChange = (event) => {
        const selectedStatus = event.target.value;

        if (selectedStatus) {
            if (
                selectedStatus === 'CANCELLED' &&
                !window.confirm('Are you sure you want to cancel this order?')
            ) {
                return;
            }

            setFieldValue("status", selectedStatus);

            dispatch(updateStatus({
                val: {
                    status: selectedStatus
                },
                id: id,
                orderType: isMTO
                    ? 'Made to orders'
                    : order?.orderType
            }));
        } else {
            setValues({
                status: selectedStatus
            })
        }
    };


    useEffect(() => {
        if (ordersDetailsData?.data?.products) {
            ordersDetailsData.data.products.forEach((item) => {
                const statusArray = item?.status;
                const lastStatus = statusArray?.at(-1);

                if (lastStatus) {
                    if (item.orderType === 'Ready to ship orders') {
                        setFieldValue("status", lastStatus.name);
                    } else if (item.orderType === 'Made to orders') {
                        setFieldValue("status", currentStatus(item));
                    }
                }
            });
        }
    }, [ordersDetailsData, setFieldValue]);


    const copyText = (text, setFlag) => {
        if (text) {
            navigator.clipboard.writeText(text)
                .then(() => {
                    setFlag(true);
                    setTimeout(() => setFlag(false), 2000);
                })
                .catch(err => console.error("Failed to copy:", err));
        }
    };

    const handleCopyEmail = () => copyText(order?.userId?.email, setCopied);

    const handleCopyPhone = () => copyText(order?.userId?.phone, setCopiedPhone);

    const handleCopyPaymentId = () => copyText(order?.payment?.id, setCopiedPaymentId);

    const handleCopyShippingId = () => copyText(order?.payment?.id, setCopiedShippingId);


    /* ============================================================
       SMALL RENDER HELPERS (used by both desktop and tab layouts)
    ============================================================ */

    const copiedLabel = (
        <span
            style={{
                marginLeft: 5,
                color: '#000',
                fontSize: 14,
                fontFamily: 'Poppins'
            }}
        >
            Copied!
        </span>
    );

    const renderCardHeader = (icon, title, lineWidth) => (
        <>
            <div className={orderStyle.generalInfoStyle}>
                <div className={orderStyle.backgroundStyle}>
                    {icon}
                </div>

                <div
                    className={orderStyle.generalInfoTextStyle}
                    style={{ paddingLeft: 10 }}
                >
                    {title}
                </div>
            </div>

            <div
                className={orderStyle.lineStyle}
                style={lineWidth ? { marginTop: 20, width: lineWidth } : { marginTop: 20 }}
            />
        </>
    );

    const renderLabel = (icon, label) => (
        <div
            className={orderStyle.generalInfoStyle}
            style={{ marginTop: 20 }}
        >
            {icon}

            <p
                className={orderStyle.textStyle}
                style={{ paddingLeft: 10 }}
            >
                {label}
            </p>
        </div>
    );

    const renderAddressCard = (title, addr) => (
        <div
            className={orderStyle.shipingCardStyle}
            style={{ marginTop: 20, padding: 20 }}
        >
            {renderCardHeader(<LocationIcon />, title, 290)}

            {renderLabel(<HomeIcon />, 'Address')}

            <div
                className={orderStyle.proNameText}
                style={{ marginLeft: 30, marginTop: 10 }}
            >
                {addr?.firstName}{' '}
                {addr?.lastName},
                <br />

                {addr?.unit}{', '}
                {addr?.streetAddress}{', '}
                {addr?.city}

                {' '}
                {addr?.state}{' '}
                {addr?.pincode}{','}
                {addr?.country}
            </div>
        </div>
    );

    const renderPanCard = () => (
        <div
            className={orderStyle.viewCardStyle}
            style={{ marginTop: 20, padding: 20 }}
        >
            {renderCardHeader(<PaymentIcon />, 'Pancard details')}

            <div className={orderStyle.iconStyle}>

                <div>
                    {renderLabel(<PayIcon />, 'Pan no')}

                    <div
                        className={orderStyle.proNameText}
                        style={{ marginLeft: 30, marginTop: 10 }}
                    >
                        {order?.panNumber}
                    </div>
                </div>

                <div
                    style={{
                        marginTop: 20,
                        display: 'flex',
                        justifyContent: 'flex-start',
                        alignItems: 'flex-start',
                        gap: 20
                    }}
                    onClick={() => openModal(resolvePanImage(order?.panImage))}
                >
                    <DownloadIcon />

                    <div>
                        <img
                            src={resolvePanImage(order?.panImage)}
                            alt='pancard'
                            style={{
                                width: 50,
                                height: 50,
                                objectFit: 'cover',
                                borderRadius: 5
                            }}
                        />
                    </div>
                </div>

            </div>
        </div>
    );

    const renderPaymentCard = () => (
        <div
            className={orderStyle.viewCardStyle}
            style={{ marginTop: 20, padding: 20 }}
        >
            {renderCardHeader(<PaymentIcon />, 'Payment')}

            <div className={orderStyle.iconStyle}>

                <div>
                    {renderLabel(<IDIcon />, 'ID')}

                    <div
                        className={orderStyle.proNameText}
                        style={{ marginLeft: 30, marginTop: 10 }}
                    >
                        {order?.payment?.method === 'HDFC'
                            ? order?.hdfc_order_id
                            : order?.payment?.id}
                    </div>
                </div>

                <div
                    style={{ marginTop: 20, cursor: 'pointer' }}
                    onClick={handleCopyPaymentId}
                >
                    <CopyIcon />

                    {copiedPaymentid && copiedLabel}
                </div>

            </div>

            {renderLabel(<PayIcon />, 'Payment Method')}

            <div
                className={orderStyle.proNameText}
                style={{ marginLeft: 30, marginTop: 10 }}
            >
                {order?.payment?.method === 'HDFC' ? 'HDFC' : 'Razorpay'}
            </div>
        </div>
    );

    const renderShippingCard = () => (
        <div
            className={orderStyle.viewCardStyle}
            style={{ marginTop: 20, padding: 20 }}
        >
            {renderCardHeader(<ShipingIcon />, 'Shipping')}

            <div className={orderStyle.iconStyle}>

                <div>
                    {renderLabel(<IDIcon />, 'Shipping ID')}

                    <div
                        className={orderStyle.proNameText}
                        style={{ marginLeft: 30, marginTop: 10 }}
                    >
                        NA
                    </div>
                </div>

                <div
                    style={{ marginTop: 20 }}
                    onClick={handleCopyShippingId}
                >
                    <CopyIcon />

                    {copiedShippingId && copiedLabel}
                </div>

            </div>

            {renderLabel(<ShipMethodIcon />, 'Shipping Method')}

            <div
                className={orderStyle.proNameText}
                style={{ marginLeft: 30, marginTop: 10 }}
            >
                Regular
            </div>
        </div>
    );

    const renderGeneralInfoCard = () => (
        <div
            className={orderStyle.viewCardStyle}
            style={{ marginTop: 20, padding: 20 }}
        >
            {renderCardHeader(<InfoReviewIcon />, 'General Information')}

            {renderLabel(<Orders />, 'Order status')}

            <div style={{ marginLeft: 30, marginTop: 10 }}>

                <Select
                    labelId="demo-simple-select-label"
                    id="demo-simple-select"
                    sx={{
                        ...formselect,
                        "& .MuiSelect-select": {
                            fontWeight: values.status ? "500" : "400",
                            color: values.status ? "#081735" : "#858D9D",
                        },
                    }}
                    IconComponent={(props) => (
                        <ArrowDropDownIcon
                            {...props}
                            style={{ fontSize: "18px" }}
                        />
                    )}
                    displayEmpty
                    defaultValue=""
                    name="status"
                    value={values.status}
                    onChange={handleStatusChange}
                    MenuProps={{
                        PaperProps: {
                            style: {
                                maxHeight: '60vh'
                            }
                        }
                    }}
                >
                    <MenuItem value="">
                        Select
                    </MenuItem>

                    {statusMenuItems}
                </Select>

            </div>

            {renderLabel(<Customer />, 'Customer')}

            <div
                className={orderStyle.proNameText}
                style={{ marginLeft: 30, marginTop: 10 }}
            >
                {order?.userId?.firstName}{' '}
                {order?.userId?.lastName}
            </div>

            <div className={orderStyle.iconStyle}>

                <div>
                    {renderLabel(<EmailIcon />, 'Email')}

                    <div
                        className={orderStyle.proNameText}
                        style={{
                            marginLeft: 30,
                            marginTop: 10,
                            textTransform: 'none'
                        }}
                    >
                        {order?.userId?.email}
                    </div>
                </div>

                <div
                    style={{ marginTop: 20, cursor: 'pointer' }}
                    onClick={handleCopyEmail}
                >
                    <CopyIcon />

                    {copied && copiedLabel}
                </div>

            </div>

            <div className={orderStyle.iconStyle}>

                <div>
                    {renderLabel(<PhoneIcon />, 'Phone Number')}

                    <div
                        className={orderStyle.proNameText}
                        style={{ marginLeft: 30, marginTop: 10 }}
                    >
                        {order?.userId?.phone}
                    </div>
                </div>

                <div
                    style={{ marginTop: 20, cursor: 'pointer' }}
                    onClick={handleCopyPhone}
                >
                    <CopyIcon />

                    {copiedPhone && copiedLabel}
                </div>

            </div>
        </div>
    );

    // Payment cell shown in the "Payment" column
    const renderPaymentStatusCell = () => {
        const { state, paidAmount, pendingAmount } = paymentInfo;

        if (state === 'cancelled') {
            return (
                <div style={{ color: '#E4483D', fontSize: 12, fontWeight: 500 }}>
                    Payment Cancelled
                </div>
            );
        }

        if (state === 'failed') {
            return (
                <div style={{ color: '#E4483D', fontSize: 12, fontWeight: 500 }}>
                    Payment Failed
                </div>
            );
        }

        if (state === 'unpaid') {
            return (
                <div style={{ color: '#858D9D', fontSize: 12, fontWeight: 500 }}>
                    Unpaid
                </div>
            );
        }

        if (state === 'fully_paid') {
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
                Ad paid: ₹{money(paidAmount)}

                <br />

                <p
                    className={orderStyle.pendingAmount}
                    onClick={() => openEditPriceModal(ordersDetailsData)}
                >
                    Pending: ₹{money(pendingAmount)}

                    <EditBlackIcon />
                </p>
            </div>
        );
    };


    return (
        <div style={{ padding: 20, marginTop: 60 }}>

            <div className={productStyle.container}>

                <div>
                    <div>
                        <h2 className={productStyle.categoryText}>
                            Order {order?._id}
                        </h2>
                    </div>

                    <div
                        className={productStyle.home}
                        style={{ marginTop: 10 }}
                    >
                        <CustomSeparator
                            dashboard="Dashboard"
                            type="Orders"
                            subType={`Order #${order?._id}`}
                        />
                    </div>
                </div>

                <div
                    className={productStyle.attributeStyle}
                    style={{ marginTop: 20 }}
                >

                    <div
                        className={orderStyle.exportStyle}
                        onClick={() =>
                            navigate(`/orders/Orders/CustomerReviews/${order?._id}`)
                        }
                    >
                        Customer reviews
                    </div>

                    <div
                        className={productStyle.buttonStyle}
                        style={{ backgroundColor: '#E87819' }}
                        onClick={() => navigate('/orders/Orders?tab=0')}
                    >
                        <span className={productStyle.addcategoryText}>
                            Back To List
                        </span>
                    </div>

                </div>
            </div>


            <div style={{ marginBottom: 30 }}>

                {/* PRODUCT INFORMATION */}

                <div
                    className={orderStyle.productStockContainer}
                    style={{ marginTop: 20 }}
                >

                    <div
                        className={orderStyle.productStyle}
                        style={{ padding: 20 }}
                    >

                        <div className={orderStyle.iconStyle}>

                            <div
                                className={orderStyle.textStyle}
                                style={{
                                    fontSize: 16,
                                    color: '#000',
                                    fontWeight: '600'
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
                                    backgroundColor: '#E9FAF7',
                                    textAlign: 'center'
                                }}
                            >
                                <span
                                    style={{
                                        color: '#1A9882',
                                        fontSize: 14,
                                        fontWeight: '600'
                                    }}
                                >
                                    {order?.products?.length}
                                </span>
                            </div>

                        </div>


                        <div
                            className={orderStyle.iconStyle}
                            style={{
                                gap: 10,
                                alignItems: 'flex-start'
                            }}
                        >

                            <div
                                className={orderStyle.dateStyle}
                                style={{ gap: 8 }}
                            >
                                <DatePickerIcon />

                                <div className={orderStyle.filterTextStyle}>
                                    {formatDate(order?.updatedAt)}
                                </div>
                            </div>


                            <div className={orderStyle.goldRateStyle}>
                                Gold rate 18k:
                                <span>
                                    ₹{order?.goldRate18k}/g
                                </span>

                                <br />

                                Gold rate 22k:
                                <span>
                                    ₹{order?.goldRate22k}/g
                                </span>
                            </div>

                        </div>

                    </div>


                    <div style={{ display: "flex", width: '100%' }}>

                        {/* PRODUCTS TABLE */}

                        <div
                            style={{
                                width: "60%",
                                overflowX: "scroll"
                            }}
                        >

                            <div className={orderStyle.scrollContainer}>

                                <div className={orderStyle.header}>

                                    <div className={orderStyle.productTextStyle}>Product</div>
                                    <div className={orderStyle.goldTypeText}>Gold Type</div>
                                    <div className={orderStyle.goldWeightText}>Gold Weight</div>
                                    <div className={orderStyle.goldRateText}>Gold Rate</div>
                                    <div className={orderStyle.makingChargesText}>Making Charges</div>
                                    <div className={orderStyle.stoneChargesText}>Stone Charges</div>
                                    <div className={orderStyle.diamondCaratText}>Diamond Carat</div>
                                    <div className={orderStyle.diamondPerCaratText}>Diamond Per Carat</div>
                                    <div className={orderStyle.diamondCostText}>Diamond Cost</div>
                                    <div className={orderStyle.polkiCarateText}>Polki Carat</div>
                                    <div className={orderStyle.polkiPerCaratText}>Polki Per Carat</div>
                                    <div className={orderStyle.polkiCostText}>Polki Cost</div>
                                    <div className={orderStyle.gstText}>Gst</div>
                                    <div className={orderStyle.finalPriceText}>Final Sale Price</div>

                                </div>


                                <div>

                                    {order?.products?.map((item, index) => {

                                        return (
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
                                                                    objectFit: 'cover'
                                                                }}
                                                                alt=""
                                                            />
                                                        </div>

                                                        <div style={{ marginLeft: 5 }}>

                                                            <div className={orderStyle.orderTypeStyle}>
                                                                {item?.orderType === 'Made to orders'
                                                                    ? 'Made to order'
                                                                    : 'Ready to ship'}
                                                            </div>

                                                            <p className={orderStyle.proNameText}>
                                                                {item?.productId?.productName &&
                                                                    item?.productId?.productName?.length > 25
                                                                    ? `${item?.productId?.productName?.substring(0, 25)}...`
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
                                                            textTransform: 'lowercase'
                                                        }}
                                                    >
                                                        {item?.productId?.pricing?.goldWeight?.value || '-'}g

                                                        <br />

                                                        {order?.extraWeight > 0 ? (
                                                            <p className={orderStyle.exWeighttyle}>
                                                                Ex:{order?.extraWeight}g
                                                            </p>
                                                        ) : null}

                                                    </div>


                                                    <div className={orderStyle.goldRateText}>
                                                        ₹{item?.productId?.pricing?.goldRate?.value?.toLocaleString("en-IN") || '-'}
                                                    </div>


                                                    <div className={orderStyle.makingChargesText}>
                                                        {item?.productId?.pricing?.makingCharges?.value || '-'}%
                                                    </div>


                                                    <div className={orderStyle.stoneChargesText}>
                                                        ₹{item?.productId?.pricing?.stoneCharges?.value?.toLocaleString("en-IN") || '-'}
                                                    </div>


                                                    <div className={orderStyle.diamondCaratText}>
                                                        {item?.productId?.pricing?.diamondCarat?.value || '-'}
                                                    </div>


                                                    <div className={orderStyle.diamondPerCaratText}>
                                                        ₹{item?.productId?.pricing?.diamondPerCarat?.value?.toLocaleString("en-IN") || '-'}
                                                    </div>


                                                    <div className={orderStyle.diamondCostText}>
                                                        ₹{item?.productId?.pricing?.diamondCost?.value?.toLocaleString("en-IN") || '-'}
                                                    </div>


                                                    <div className={orderStyle.polkiCarateText}>
                                                        {item?.productId?.pricing?.polkiCarat?.value || '-'}
                                                    </div>


                                                    <div className={orderStyle.polkiPerCaratText}>
                                                        ₹{item?.productId?.pricing?.polkiPerCarat?.value?.toLocaleString("en-IN") || '-'}
                                                    </div>


                                                    <div className={orderStyle.polkiCostText}>
                                                        ₹{item?.productId?.pricing?.polkiCost?.value?.toLocaleString("en-IN") || '-'}
                                                    </div>


                                                    <div className={orderStyle.gstText}>
                                                        {item?.productId?.pricing?.gst?.value}%
                                                    </div>


                                                    <div className={orderStyle.finalPriceText}>
                                                        ₹{item?.sellingPrice?.toLocaleString(
                                                            "en-IN",
                                                            {
                                                                minimumFractionDigits: 2,
                                                                maximumFractionDigits: 2
                                                            }
                                                        )}
                                                    </div>

                                                </div>

                                                <div className={orderStyle.bottomLineStyle} />

                                            </React.Fragment>
                                        )
                                    })}

                                </div>

                            </div>

                            <div className={orderStyle.bottomLineStyle} />

                        </div>


                        {/* STATUS + PAYMENT */}

                        <div
                            style={{
                                width: "40%",
                                borderLeft: "6px solid #EEEEEE",
                                overflowX: 'scroll'
                            }}
                        >

                            <div className={orderStyle.scrollContainer}>

                                <div className={orderStyle.header}>

                                    <div className={orderStyle.qytText}>
                                        Status
                                    </div>

                                    <div
                                        className={orderStyle.pendingAmountStyle}
                                        style={{ fontSize: 14 }}
                                    >
                                        Payment
                                    </div>

                                    <div className={orderStyle.priceStyle}>
                                        Total
                                    </div>

                                </div>


                                <div>

                                    {order?.products?.map((item, index) => {

                                        const arr = item?.status;
                                        const lastValue = arr?.at(-1);

                                        const isMTOItem = item?.orderType === 'Made to orders';

                                        const meta = getStatusMeta(currentStatus(item));

                                        return (
                                            <React.Fragment key={index}>

                                                <div className={orderStyle.info}>

                                                    {/* ORDER / FULFILLMENT STATUS */}

                                                    <div
                                                        style={{
                                                            width: '35%',
                                                            display: 'flex',
                                                            alignItems: 'center'
                                                        }}
                                                    >

                                                        <div
                                                            style={{
                                                                backgroundColor:
                                                                    isMTOItem
                                                                        ? meta.bg
                                                                        : (
                                                                            lastValue?.name === 'NEW'
                                                                                ? '#FFFFFF'
                                                                                : lastValue?.name === 'PROCESSING'
                                                                                    ? '#F439391A'
                                                                                    : lastValue?.name === 'DELIVERED'
                                                                                        ? '#EAF8FF'
                                                                                        : '#3250FF1A'
                                                                        ),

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
                                                                flexShrink: 0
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
                                                                            : (
                                                                                lastValue?.name === 'NEW'
                                                                                    ? "#4A4C56"
                                                                                    : lastValue?.name === 'PROCESSING'
                                                                                        ? '#F86624'
                                                                                        : lastValue?.name === 'DELIVERED'
                                                                                            ? '#2BB2FE'
                                                                                            : '#3250FF'
                                                                            )
                                                                }}
                                                            >

                                                                {isMTOItem
                                                                    ? meta.label
                                                                    : (
                                                                        lastValue?.name === 'NEW'
                                                                            ? "New"
                                                                            : lastValue?.name === 'PROCESSING'
                                                                                ? 'Processing'
                                                                                : lastValue?.name === 'DELIVERED'
                                                                                    ? 'Delivered'
                                                                                    : 'Out for delivery'
                                                                    )
                                                                }

                                                            </span>

                                                        </div>

                                                    </div>


                                                    {/* PAYMENT STATUS */}

                                                    {renderPaymentStatusCell()}


                                                    {/* TOTAL */}

                                                    <div className={orderStyle.priceStyle}>

                                                        ₹ {order?.total?.toLocaleString(
                                                            "en-IN",
                                                            {
                                                                minimumFractionDigits: 2,
                                                                maximumFractionDigits: 2
                                                            }
                                                        )}

                                                    </div>

                                                </div>


                                                <div className={orderStyle.bottomLineStyle} />

                                            </React.Fragment>
                                        )
                                    })}

                                </div>


                                <div className={orderStyle.bottomLineStyle} />


                                <div className={orderStyle.info}>

                                    <div className={orderStyle.pendingAmountStyle}>
                                        Shipping Rate
                                    </div>

                                    <div className={orderStyle.totalAmountStyle}>
                                        ₹ {order?.shippingRate}
                                    </div>

                                </div>


                                <div className={orderStyle.bottomLineStyle} />


                                <div className={orderStyle.info}>

                                    <div
                                        className={orderStyle.pendingAmountStyle}
                                        style={{ fontWeight: 500 }}
                                    >
                                        Grand Total
                                    </div>

                                    <div
                                        className={orderStyle.totalAmountStyle}
                                        style={{ fontWeight: 500 }}
                                    >
                                        ₹ {order?.grandTotal?.toLocaleString(
                                            "en-IN",
                                            {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2
                                            }
                                        )}
                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>


                {/* DESKTOP CARDS */}

                <div className={orderStyle.cardWrap}>

                    <div>
                        {renderAddressCard('Shipping Address', order?.shippingAddress)}
                        {renderPanCard()}
                    </div>

                    <div>
                        {renderAddressCard('Billing Address', order?.billingAddress)}
                        {renderPaymentCard()}
                    </div>

                    {renderGeneralInfoCard()}

                </div>


                {/* TAB VIEW */}

                <div className={orderStyle.tabViewCard}>

                    <div>
                        {renderGeneralInfoCard()}
                        {renderAddressCard('Shipping Address', order?.shippingAddress)}
                        {renderPanCard()}
                    </div>

                    <div>
                        {renderAddressCard('Billing Address', order?.billingAddress)}
                        {renderPaymentCard()}
                        {renderShippingCard()}
                    </div>

                </div>

            </div>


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

        </div>
    )
}