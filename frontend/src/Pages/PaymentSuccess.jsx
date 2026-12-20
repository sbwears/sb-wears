import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import axios from "axios";
import swal from "sweetalert";

const REDIRECT_DELAY = 2500;
const PENDING_RETRY_DELAY = 3000;
const MAX_CHECKS = 20;

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const transactionId = searchParams.get("transactionId");

  const [paymentStatus, setPaymentStatus] = useState(null);
  const [paymentDetails, setPaymentDetails] = useState(null);

  useEffect(() => {
    if (!transactionId) {
      navigate("/");
      return undefined;
    }

    let timer;
    let cancelled = false;

    const showProblem = (title, text) =>
      swal({ title, text, icon: "warning", button: "OK" });

    const checkPaymentStatus = async (attempt) => {
      try {
        const response = await axios.get(`/api/user/checkPayment/${transactionId}`);
        if (cancelled) return;

        const payment = response.data.success;
        setPaymentDetails(payment);

        if (payment.status === "COMPLETED") {
          setPaymentStatus("COMPLETED");
          window.dispatchEvent(new Event("cartUpdated"));
          timer = setTimeout(() => navigate("/account"), REDIRECT_DELAY);
        } else if (payment.status === "FAILED") {
          setPaymentStatus("FAILED");
          timer = setTimeout(() => navigate("/checkout"), REDIRECT_DELAY);
        } else if (attempt < MAX_CHECKS) {
          timer = setTimeout(() => checkPaymentStatus(attempt + 1), PENDING_RETRY_DELAY);
        } else {
          showProblem(
            "Payment still processing",
            "Please don't pay again. Reload this page in a few minutes to see the result."
          );
        }
      } catch (error) {
        if (cancelled) return;
        console.error("Error checking payment status:", error);
        showProblem(
          "Unable to verify payment",
          "Please don't pay again. Reload this page to check the status."
        );
      }
    };

    checkPaymentStatus(1);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [navigate, transactionId]);

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-r from-blue-100 via-indigo-100 to-purple-100 px-4">
      {paymentStatus === "COMPLETED" ? (
        <div className="bg-white shadow-2xl rounded-2xl p-10 text-center w-full max-w-lg border-t-8 border-green-500 animate-fadeIn transform transition duration-500 hover:scale-105">
          <FaCheckCircle className="text-green-500 mx-auto mb-5 drop-shadow-lg" size={80} />
          <h2 className="text-3xl font-bold text-green-600">Payment Successful 🎉</h2>
          <p className="mt-3 text-gray-600 text-lg">
            Thank you, <span className="font-semibold">{paymentDetails?.username}</span>! 
          </p>
          <p className="mt-2 text-xl font-bold text-gray-800">
            Amount Paid: <span className="text-green-600">₹{paymentDetails?.amount}</span>
          </p>
          <p className="mt-2 text-gray-500 text-sm">Redirecting you shortly...</p>
        </div>
      ) : paymentStatus === "FAILED" ? (
        <div className="bg-white shadow-2xl rounded-2xl p-10 text-center w-full max-w-lg border-t-8 border-red-500 animate-fadeIn transform transition duration-500 hover:scale-105">
          <FaTimesCircle className="text-red-500 mx-auto mb-5 drop-shadow-lg" size={80} />
          <h2 className="text-3xl font-bold text-red-600">Payment Failed ❌</h2>
          <p className="mt-3 text-gray-600 text-lg">
            We could not process your payment. Please try again.
          </p>
          <p className="mt-2 text-gray-500 text-sm">Redirecting you shortly...</p>
        </div>
      ) : (
        <div className="bg-white shadow-2xl rounded-2xl p-10 text-center w-full max-w-lg border-t-8 border-blue-500 animate-fadeIn transform transition duration-500 hover:scale-105">
          <div className="flex justify-center mb-5">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <h2 className="text-xl font-semibold text-blue-600">Verifying Payment...</h2>
          <p className="mt-2 text-gray-500 text-sm">Please wait while we check your transaction.</p>
        </div>
      )}
    </div>
  );
};

export default PaymentSuccess;
