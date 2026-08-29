import axios from "axios";

const API_URL = "http://localhost:8080";

export const createRazorpayOrder = async (
    companyId,
    invoiceId,
    token
) => {

    try {

        if (!token) {
            throw new Error(
                "Authentication token is missing"
            );
        }

        console.log(
            "========== CREATE RAZORPAY ORDER =========="
        );

        console.log(
            "Company ID:",
            companyId
        );

        console.log(
            "Invoice ID:",
            invoiceId
        );

        console.log(
            "Token exists:",
            !!token
        );

        const response = await axios.post(
            `${API_URL}/api/companies/${companyId}/razorpay/invoices/${invoiceId}/order`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        console.log(
            "Razorpay order response:",
            response.data
        );

        console.log(
            "==========================================="
        );

        return response.data;

    } catch (error) {

        console.error(
            "========== CREATE ORDER ERROR =========="
        );

        console.error(
            "Error:",
            error
        );

        console.error(
            "Status:",
            error.response?.status
        );

        console.error(
            "Response:",
            error.response?.data
        );

        console.error(
            "========================================"
        );

        throw error;
    }
};


export const verifyRazorpayPayment = async (
    companyId,
    invoiceId,
    paymentData,
    token
) => {

    try {

        if (!token) {
            throw new Error(
                "Authentication token is missing"
            );
        }

        console.log(
            "========== VERIFY RAZORPAY PAYMENT =========="
        );

        console.log(
            "Company ID:",
            companyId
        );

        console.log(
            "Invoice ID:",
            invoiceId
        );

        console.log(
            "Razorpay Order ID:",
            paymentData.razorpay_order_id
        );

        console.log(
            "Razorpay Payment ID:",
            paymentData.razorpay_payment_id
        );

        console.log(
            "Signature exists:",
            !!paymentData.razorpay_signature
        );

        const response = await axios.post(
            `${API_URL}/api/companies/${companyId}/razorpay/invoices/${invoiceId}/verify`,
            {
                invoiceId: invoiceId,

                razorpayOrderId:
                    paymentData.razorpay_order_id,

                razorpayPaymentId:
                    paymentData.razorpay_payment_id,

                razorpaySignature:
                    paymentData.razorpay_signature
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        console.log(
            "Payment verification response:",
            response.data
        );

        console.log(
            "============================================="
        );

        return response.data;

    } catch (error) {

        console.error(
            "========== VERIFY PAYMENT ERROR =========="
        );

        console.error(
            "Error:",
            error
        );

        console.error(
            "Status:",
            error.response?.status
        );

        console.error(
            "Response:",
            error.response?.data
        );

        console.error(
            "=========================================="
        );

        throw error;
    }
};