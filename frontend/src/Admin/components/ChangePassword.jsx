import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { CiLock } from "react-icons/ci";

const MIN_PASSWORD_LENGTH = 8;
const EMPTY_FORM = { currentPassword: "", newPassword: "", confirmPassword: "" };

// Lets the signed-in admin change their own password (POST /api/admin/change-password).
export default function ChangePassword() {
  const navigate = useNavigate();
  const email = localStorage.getItem("adminEmail");
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.newPassword.length < MIN_PASSWORD_LENGTH) {
      setStatus({
        type: "error",
        message: `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      });
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setStatus({ type: "error", message: "New passwords do not match." });
      return;
    }

    setSaving(true);
    setStatus({ type: "", message: "" });
    try {
      await axios.post(
        "/api/admin/change-password",
        {
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
          },
        }
      );
      setForm(EMPTY_FORM);
      setStatus({ type: "success", message: "Password updated successfully." });
    } catch (error) {
      const message =
        error.response?.data?.error || error.response?.data?.message;
      // A 401 without an error body means the login token itself was rejected.
      if (error.response?.status === 401 && !error.response?.data?.error) {
        localStorage.removeItem("adminToken");
        navigate("/admin/login");
        return;
      }
      setStatus({
        type: "error",
        message: message || "Could not update the password. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full py-2 px-2 border focus:outline-none";

  return (
    <div className="w-full max-w-4xl my-5 mx-5">
      <form
        onSubmit={handleSubmit}
        className="relative flex flex-col items-center p-8 bg-white rounded-xl shadow-lg"
      >
        <CiLock className="w-12 h-12 mb-5" />
        <p className="text-base">Update your password for</p>
        <p className="text-lg font-semibold">{email}</p>

        <div className="mt-8 w-60 md:w-72 lg:w-96">
          <label className="block mb-2 text-sm" htmlFor="currentPassword">
            Current Password
          </label>
          <input
            id="currentPassword"
            type="password"
            name="currentPassword"
            autoComplete="current-password"
            value={form.currentPassword}
            onChange={handleChange}
            className={inputClass}
            required
          />

          <label className="block mt-3 mb-2 text-sm" htmlFor="newPassword">
            New Password
          </label>
          <input
            id="newPassword"
            type="password"
            name="newPassword"
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            value={form.newPassword}
            onChange={handleChange}
            className={inputClass}
            required
          />

          <label className="block mt-3 mb-2 text-sm" htmlFor="confirmPassword">
            Confirm New Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>

        {status.message && (
          <p
            className={`mt-5 text-sm ${
              status.type === "error" ? "text-red-600" : "text-green-600"
            }`}
            role="status"
          >
            {status.message}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 mt-8 text-sm text-white bg-black rounded-lg hover:bg-gray-800 disabled:opacity-60"
        >
          {saving ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
