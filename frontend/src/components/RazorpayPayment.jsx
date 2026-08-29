import React, { useState } from "react";

import {
    createRazorpayOrder,
    verifyRazorpayPayment
} from "../services/razorpayService";


const RAZORPAY_KEY_ID =
    "rzp_test_TR8raUwv4L8n3E";


const RazorpayPayment = ({
    companyId,
    invoice,
    token
}) => {

    const [loading, setLoading] = useState(false);


    const handlePayment = async () => {

        /*
         * Prevent multiple clicks.
         */
        if (loading) {
            return;
        }


        try {

            setLoading(true);


            console.log(
                "========================================"
            );

            console.log(
                "        BIZPILOT PAYMENT START"
            );

            console.log(
                "========================================"
            );


            /*
             * Always get the latest token from localStorage.
             *
             * Login.jsx stores it as:
             *
             * localStorage.setItem("token", ...)
             */
            const currentToken =
                localStorage.getItem("token");


            console.log(
                "Authentication token exists:",
                !!currentToken
            );


            if (!currentToken) {

                throw new Error(
                    "Authentication token not found. Please login again."
                );
            }


            /*
             * Basic invoice validation.
             */
            if (!invoice) {

                throw new Error(
                    "Invoice information is missing."
                );
            }


            if (!invoice.id) {

                throw new Error(
                    "Invoice ID is missing."
                );
            }


            console.log(
                "Company ID:",
                companyId
            );

            console.log(
                "Invoice ID:",
                invoice.id
            );

            console.log(
                "Invoice Number:",
                invoice.invoiceNumber
            );

            console.log(
                "Invoice Grand Total:",
                invoice.grandTotal
            );


            /*
             * =====================================
             * STEP 1
             * Create order on backend
             * =====================================
             */

            console.log(
                "Creating Razorpay order..."
            );


            const order =
                await createRazorpayOrder(
                    companyId,
                    invoice.id,
                    currentToken
                );


            console.log(
                "========== ORDER CREATED =========="
            );

            console.log(
                "Invoice ID:",
                order.invoiceId
            );

            console.log(
                "Invoice Number:",
                order.invoiceNumber
            );

            console.log(
                "Razorpay Order ID:",
                order.razorpayOrderId
            );

            console.log(
                "Amount:",
                order.amount
            );

            console.log(
                "Currency:",
                order.currency
            );

            console.log(
                "Receipt:",
                order.receipt
            );

            console.log(
                "==================================="
            );


            /*
             * =====================================
             * STEP 2
             * Validate order response
             * =====================================
             */

            if (!order.razorpayOrderId) {

                throw new Error(
                    "Razorpay Order ID was not returned by backend."
                );
            }


            if (!order.amount) {

                throw new Error(
                    "Razorpay order amount is missing."
                );
            }


            if (!order.currency) {

                throw new Error(
                    "Razorpay order currency is missing."
                );
            }


            /*
             * =====================================
             * STEP 3
             * Check Razorpay script
             * =====================================
             */

            console.log(
                "Razorpay loaded:",
                !!window.Razorpay
            );


            if (!window.Razorpay) {

                throw new Error(
                    "Razorpay Checkout script is not loaded."
                );
            }


            /*
             * =====================================
             * STEP 4
             * Create Checkout options
             * =====================================
             */

            const options = {

                /*
                 * This MUST be the Razorpay TEST
                 * Key ID corresponding to the backend
                 * credentials.
                 */
                key: RAZORPAY_KEY_ID,


                /*
                 * Backend returns amount in paise.
                 *
                 * ₹59,000
                 *
                 * becomes
                 *
                 * 5,900,000 paise.
                 */
                amount:
                    Number(order.amount),


                currency:
                    order.currency,


                name:
                    "BizPilot",


                description:
                    `Payment for ${order.invoiceNumber}`,


                /*
                 * VERY IMPORTANT:
                 *
                 * This must be the exact order ID
                 * generated by Razorpay backend.
                 */
                order_id:
                    order.razorpayOrderId,


                /*
                 * =================================
                 * PAYMENT SUCCESS
                 * =================================
                 */

                handler:
                    async function (response) {

                        console.log(
                            "========================================"
                        );

                        console.log(
                            "       RAZORPAY PAYMENT SUCCESS"
                        );

                        console.log(
                            "========================================"
                        );


                        console.log(
                            "Razorpay Payment ID:",
                            response.razorpay_payment_id
                        );

                        console.log(
                            "Razorpay Order ID:",
                            response.razorpay_order_id
                        );

                        console.log(
                            "Signature received:",
                            !!response.razorpay_signature
                        );


                        try {

                            /*
                             * Use the same current token
                             * for verification.
                             */
                            const verifyToken =
                                localStorage.getItem(
                                    "token"
                                );


                            if (!verifyToken) {

                                throw new Error(
                                    "Authentication token missing during verification."
                                );
                            }


                            /*
                             * Send Razorpay response
                             * to backend.
                             */
                            const result =
                                await verifyRazorpayPayment(
                                    companyId,
                                    invoice.id,
                                    response,
                                    verifyToken
                                );


                            console.log(
                                "========== PAYMENT VERIFIED =========="
                            );

                            console.log(
                                result
                            );

                            console.log(
                                "======================================"
                            );


                            alert(
                                "Payment successful!"
                            );


                            /*
                             * Refresh invoice so that
                             * outstanding amount/payment
                             * status updates.
                             */
                            window.location.reload();

                        } catch (error) {

                            console.error(
                                "========== PAYMENT VERIFICATION FAILED =========="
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
                                "==============================================="
                            );


                            alert(
                                error.response?.data?.message ||
                                "Payment verification failed"
                            );
                        }
                    },


                /*
                 * =================================
                 * CUSTOMER PREFILL
                 * =================================
                 */

                prefill: {

                    name:
                        invoice.customerName || "",

                    email:
                        invoice.customerEmail || "",

                    contact:
                        invoice.customerPhone || ""
                },


                /*
                 * =================================
                 * THEME
                 * =================================
                 */

                theme: {

                    color:
                        "#3399cc"
                },


                /*
                 * =================================
                 * MODAL
                 * =================================
                 */

                modal: {

                    ondismiss:
                        function () {

                            console.log(
                                "Razorpay Checkout closed."
                            );
                        }
                }
            };


            /*
             * =====================================
             * STEP 5
             * CHECKOUT DEBUG
             * =====================================
             */

            console.log(
                "========== CHECKOUT DEBUG =========="
            );

            console.log(
                "Key:",
                options.key
            );

            console.log(
                "Order ID:",
                options.order_id
            );

            console.log(
                "Amount:",
                options.amount
            );

            console.log(
                "Currency:",
                options.currency
            );

            console.log(
                "Razorpay loaded:",
                !!window.Razorpay
            );

            console.log(
                "===================================="
            );


            /*
             * =====================================
             * STEP 6
             * Create Razorpay instance
             * =====================================
             */

            const razorpay =
                new window.Razorpay(
                    options
                );


            /*
             * =====================================
             * PAYMENT FAILED
             * =====================================
             *
             * This is extremely important.
             *
             * Instead of only seeing:
             *
             * "Oops! Something went wrong"
             *
             * we will see Razorpay's actual
             * error details in the browser console.
             */

            razorpay.on(
                "payment.failed",
                function (response) {

                    console.error(
                        "========================================"
                    );

                    console.error(
                        "       RAZORPAY PAYMENT FAILED"
                    );

                    console.error(
                        "========================================"
                    );


                    console.error(
                        "Code:",
                        response.error?.code
                    );

                    console.error(
                        "Description:",
                        response.error?.description
                    );

                    console.error(
                        "Source:",
                        response.error?.source
                    );

                    console.error(
                        "Step:",
                        response.error?.step
                    );

                    console.error(
                        "Reason:",
                        response.error?.reason
                    );

                    console.error(
                        "Metadata:",
                        response.error?.metadata
                    );


                    console.error(
                        "========================================"
                    );


                    alert(
                        "Payment failed: " +
                        (
                            response.error?.description ||
                            response.error?.reason ||
                            "Unknown Razorpay error"
                        )
                    );
                }
            );


            /*
             * =====================================
             * STEP 7
             * OPEN RAZORPAY CHECKOUT
             * =====================================
             */

            console.log(
                "Opening Razorpay Checkout..."
            );


            razorpay.open();


        } catch (error) {

            console.error(
                "========================================"
            );

            console.error(
                "        PAYMENT START FAILED"
            );

            console.error(
                "========================================"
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
                "Message:",
                error.message
            );

            console.error(
                "========================================"
            );


            alert(
                error.response?.data?.message ||
                error.message ||
                "Unable to start payment"
            );

        } finally {

            setLoading(false);
        }
    };


    return (

        <button
            type="button"
            disabled={loading}
            onClick={handlePayment}
            className="
                rounded-lg
                bg-blue-600
                px-5
                py-3
                font-semibold
                text-white
                hover:bg-blue-700
                disabled:cursor-not-allowed
                disabled:opacity-50
            "
        >

            {loading
                ? "Processing..."
                : `Pay ₹${invoice.grandTotal}`
            }

        </button>
    );
};


export default RazorpayPayment;