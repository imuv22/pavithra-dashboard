
import React, { useEffect, useState } from "react";
import catStyle from "../category/category.module.css";
import notificationStyle from "./notification.module.css";
import { useDispatch, useSelector } from "react-redux";
import { getNotification, markAsRead } from "../../redux/notificationSlice";
import CustomSeparator from "../../component/CustomizedBreadcrumb";
import { UnreadIcon } from "../../svg";
import { useNavigate } from "react-router-dom";
import { Button } from "@mui/material";
import { delet, markAsRead as markAsReadButton } from "../../MaterialsUI";
import Toastify from "../../helper/Toastify";
import Api from "../../helper/Api";

const Notifications = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const {
        incomingNotification,
        pagination,
        isLoading
    } = useSelector((state) => state.notification);

    const [isMarking, setIsMarking] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [page, setPage] = useState(1);

    const limit = 5;
    const [sortBy, setSortBy] = useState("createdAt");
    const [order, setOrder] = useState("desc");

    const params = { page, limit, sortBy, order };

    useEffect(() => {
        dispatch(getNotification(params));
    }, [dispatch, page, sortBy, order]);

    // Reset to page one when sorting or order changes
    useEffect(() => {
        setPage(1);
    }, [sortBy, order]);

    // Format notification date
    const formatDate = (dateString) => {
        if (!dateString) return "Invalid Date";

        const date = new Date(dateString);
        if (isNaN(date)) return "Invalid Date";

        return date.toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    // Load more notifications
    const handleViewMore = () => {
        if (pagination?.hasNext && !isLoading) {
            setPage((prevPage) => prevPage + 1);
        }
    };

    // Mark individual notification as read
    const handleReadNotification = async (id) => {
        try {
            await dispatch(markAsRead(id));
        } catch (error) {
            console.error("Failed to mark notification as read:", error);
        }
    };

    // Get navigation path based on notification type
    const getNotificationPath = (notification) => {
        const userId = notification?.userId;
        const orderId = notification?.orderId;

        // New customer notification
        if (notification?.title === "New user registered") {
            return userId
                ? `/customer/Customers/CustomersDetails/${userId}`
                : null;
        }

        // Order-related notifications
        const orderNotificationTitles = [
            "Order created",
            "Pending Amount paid",
            "Remaining payment receipt submitted"
        ];

        if (orderNotificationTitles.includes(notification?.title)) {
            if (!orderId) {
                console.error(
                    "Notification is missing orderId:",
                    notification
                );
                return null;
            }

            if (notification?.isMutlipleOrder === false) {
                return `/orders/Orders/OrderDetails/${orderId}`;
            }

            if (notification?.isMutlipleOrder === true) {
                return `/orders/Orders/MultiProductOrderDetails/${orderId}`;
            }

            console.error(
                "Notification is missing isMutlipleOrder:",
                notification
            );

            return null;
        }

        return null;
    };

    // Handle View button
    const handleViewNotification = async (notification) => {
        console.log("Notification data:", notification);

        const path = getNotificationPath(notification);

        if (!path) {
            Toastify.error(
                "Unable to open notification",
                "Order or customer details are missing."
            );
            return;
        }

        // Navigate to the relevant details page
        navigate(path);

        // Mark notification as read
        if (notification?.isRead === false) {
            await handleReadNotification(notification._id);
        }
    };

    // Mark all notifications as read
    const handleMarkAllRead = async () => {
        if (isMarking) return;

        setIsMarking(true);

        try {
            const res = await Api.markAllNotificationsAsRead();

            if (res?.status === 200) {
                Toastify.success(
                    "All notifications have been marked as read."
                );

                dispatch(getNotification(params));
            } else {
                throw new Error(
                    res?.data?.message || "Unknown error!"
                );
            }
        } catch (err) {
            Toastify.error(
                "Error",
                err?.response?.data?.message ||
                err?.message ||
                "Failed to mark notifications as read!"
            );
        } finally {
            setIsMarking(false);
        }
    };

    // Delete all read notifications
    const handleDeleteRead = async () => {
        if (isDeleting) return;

        setIsDeleting(true);

        try {
            const res = await Api.deleteAllReadNotifications();

            if (res?.status === 200) {
                Toastify.success(
                    "All read notifications have been deleted."
                );

                dispatch(getNotification(params));
            } else {
                throw new Error(
                    res?.data?.message || "Unknown error!"
                );
            }
        } catch (err) {
            Toastify.error(
                "Error",
                err?.response?.data?.message ||
                err?.message ||
                "Failed to delete read notifications!"
            );
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div style={{ padding: 20, marginTop: 60 }}>

            <div className={notificationStyle.container}>
                <div>
                    <h2 className={catStyle.categoryText}>
                        Notifications
                    </h2>

                    <CustomSeparator
                        dashboard="Dashboard"
                        type="Notifications"
                    />
                </div>

                <div>
                    <Button
                        sx={markAsReadButton}
                        variant="contained"
                        disableElevation
                        onClick={handleMarkAllRead}
                        disabled={isMarking}
                    >
                        {isMarking ? "Marking..." : "Mark All as Read"}
                    </Button>

                    <Button
                        sx={delet}
                        variant="contained"
                        disableElevation
                        onClick={handleDeleteRead}
                        disabled={isDeleting}
                    >
                        {isDeleting ? "Deleting..." : "Delete All Read"}
                    </Button>
                </div>
            </div>

            <div className={notificationStyle.cardContainer}>

                <div className={notificationStyle.headingStyle}>
                    <h3 className={notificationStyle.h3Style}>
                        Notifications
                    </h3>
                </div>

                <div>

                    {/* No notifications received */}
                    {incomingNotification &&
                        incomingNotification.length === 0 && (
                            <div
                                style={{
                                    width: "100%",
                                    display: "flex",
                                    justifyContent: "center",
                                    marginTop: 50
                                }}
                            >
                                <p>You have no new notifications</p>
                            </div>
                        )}

                    <div className={notificationStyle.notificationList}>

                        {incomingNotification &&
                            incomingNotification.map((notification) => (
                                <div
                                    key={notification._id}
                                    className={notificationStyle.notificationItem}
                                >

                                    {notification?.isRead === false && (
                                        <div className={notificationStyle.icon}>
                                            <UnreadIcon />
                                        </div>
                                    )}

                                    <div
                                        className={
                                            notificationStyle.notificationContent
                                        }
                                    >

                                        <h4
                                            className={
                                                notificationStyle.notificationTitle
                                            }
                                        >
                                            {notification.title}
                                        </h4>

                                        <p
                                            className={
                                                notificationStyle.notificationDescription
                                            }
                                        >
                                            {notification.message}
                                        </p>

                                        <div
                                            className={notificationStyle.viewStyle}
                                            onClick={() =>
                                                handleViewNotification(notification)
                                            }
                                        >
                                            View
                                        </div>

                                        <span
                                            className={
                                                notificationStyle.notificationTimestamp
                                            }
                                            style={{ paddingBottom: 20 }}
                                        >
                                            {formatDate(notification.createdAt)}
                                        </span>

                                    </div>
                                </div>
                            ))}

                    </div>

                    {pagination?.hasNext && (
                        <div
                            className={notificationStyle.viewAllStyle}
                            onClick={handleViewMore}
                        >
                            <span>
                                {isLoading ? "Loading..." : "View More"}
                            </span>
                        </div>
                    )}

                </div>
            </div>

        </div>
    );
};

export default Notifications;
