// /app/admin/change-password/page.tsx
"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Input, Button } from "antd";
import { EyeInvisibleOutlined, EyeTwoTone, LockOutlined } from "@ant-design/icons";

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/admin/login");
    }
  }, [router]);

  const handleSubmit = async () => {
    setError("");
    setSuccess(false);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters long");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from current password");
      return;
    }

    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setTimeout(() => {
          setSuccess(false);
        }, 5000);
      } else {
        setError(data.error || "Error changing password");
      }
    } catch (e: any) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8 flex items-center gap-4">
        <Image
          src="/logos/freshwave-high-resolution-logo-transparent.png"
          alt="FreshWave"
          width={60}
          height={60}
          className="object-contain"
        />
        <div>
          <h1 className="text-3xl font-bold text-[#0a1653]">Change Password</h1>
          <p className="text-gray-600">Update your admin account password</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-8 space-y-6">
        {/* Current Password */}
        <div>
          <label className="block text-sm font-medium text-[#0a1653] mb-2">
            Current Password <span className="text-red-500">*</span>
          </label>
          <Input.Password
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter your current password"
            size="large"
            prefix={<LockOutlined />}
            iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
            className="w-full"
          />
        </div>

        {/* New Password */}
        <div>
          <label className="block text-sm font-medium text-[#0a1653] mb-2">
            New Password <span className="text-red-500">*</span>
          </label>
          <Input.Password
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter your new password (min. 6 characters)"
            size="large"
            prefix={<LockOutlined />}
            iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
            className="w-full"
          />
        </div>

        {/* Confirm New Password */}
        <div>
          <label className="block text-sm font-medium text-[#0a1653] mb-2">
            Confirm New Password <span className="text-red-500">*</span>
          </label>
          <Input.Password
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your new password"
            size="large"
            prefix={<LockOutlined />}
            iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
            className="w-full"
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-600">
              ✅ Password updated successfully!
            </p>
          </div>
        )}

        {/* Submit Button */}
        <Button
          type="primary"
          onClick={handleSubmit}
          loading={loading}
          size="large"
          className="w-full"
          style={{ backgroundColor: "#4e75ff", borderColor: "#4e75ff" }}
        >
          Change Password
        </Button>
      </div>
    </div>
  );
}

