import React, { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../../services/api";
import { RefreshCw, Loader2 } from "lucide-react";
import { toast } from "sonner";
// Import the new component
import EditUser from "./edituser";

// CONFIG: Cache this modal for 5 minutes
const CACHE_DURATION = 5 * 60 * 1000;

// Loading spinner component using RefreshCw for consistency
const ModalSpinner = () => (
  <div className="flex justify-center items-center h-64">
    <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
  </div>
);

function Viewdetailsmodal({ userId, onClose, isClosing }) {
  const queryClient = useQueryClient();

  // State to control the Edit Modal Overlay
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        // If edit is open, close edit only. Otherwise close details.
        if (isEditOpen) setIsEditOpen(false);
        else onClose();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose, isEditOpen]);

  // 1. Fetch user data
  const {
    data: userData,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ["user", userId],
    queryFn: async () => {
      const response = await api.get(`/v1/admin/users/${userId}`);
      return response.data;
    },
    enabled: !!userId,
    staleTime: CACHE_DURATION,
    cacheTime: CACHE_DURATION,
  });

  // 2. Mutation to Suspend/Activate User
  const statusMutation = useMutation({
    mutationFn: async (newStatus) => {
      const response = await api.patch(`/v1/admin/users/${userId}/status`, {
        is_active: newStatus,
      });
      return response.data;
    },
    onSuccess: (data, newStatus) => {
      queryClient.invalidateQueries(["user", userId]);
      queryClient.invalidateQueries(["users"]);
      const action = newStatus ? "activated" : "suspended";
      toast.success(`User has been ${action} successfully`);
    },
    onError: (err) => {
      console.error("Failed to update status", err);
      toast.error(err.response?.data?.message || "Failed to update status.");
    },
  });

  // Get user data or use empty object as fallback
  const user = userData || {};

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // 3. MANUAL REFRESH
  const handleManualRefresh = async (e) => {
    e.stopPropagation();
    const toastId = toast.loading("Refreshing details...");
    try {
      await refetch();
      toast.success("User details updated", { id: toastId });
    } catch (err) {
      toast.error("Failed to refresh details", { id: toastId });
    }
  };

  // Helper to handle status toggle click
  const handleToggleStatus = () => {
    statusMutation.mutate(!user.is_active);
  };

  return (
    <div
      className={`fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 sm:p-6 overflow-y-auto transition-all duration-300 ${
        isClosing ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      onClick={onClose}
    >
      <div
        className={`max-w-3xl w-full bg-white max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl relative mx-auto transition-transform duration-300 ${
          isClosing ? "opacity-0 scale-95" : "opacity-100 scale-100"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-gray-900">User Profile</h2>
            <button
              onClick={() => setIsEditOpen(true)}
              className="px-3 py-1 text-sm font-medium text-blue-600 bg-blue-50 rounded-full hover:bg-blue-100 transition-colors"
            >
              Edit
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleManualRefresh}
              disabled={isRefetching}
              className={`p-2 rounded-full transition-colors ${
                isRefetching
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              }`}
              title="Refresh Data"
            >
              <RefreshCw className={`w-5 h-5 ${isRefetching ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 rounded-full transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {isLoading && <ModalSpinner />}

        {isError && (
          <div className="p-12 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mb-4">
              <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">Error Loading Profile</h3>
            <p className="text-gray-500">{error.message}</p>
          </div>
        )}

        {!isLoading && !isError && userData && (
          <div className="p-6">
            {/* Top Profile Section */}
            <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between mb-8 p-6 bg-gradient-to-r from-gray-50 to-white border border-gray-100 rounded-2xl">
              <div className="flex items-center gap-5">
                <div className="relative">
                  <img
                    src={user.profile_picture || "/userprofile.jpg"}
                    alt={`${user.first_name} ${user.last_name}`}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-4 border-white shadow-md"
                  />
                  <div className={`absolute bottom-0 right-0 w-5 h-5 border-2 border-white rounded-full ${user.is_active ? 'bg-green-500' : 'bg-red-500'}`}></div>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">{user.first_name} {user.last_name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {user.is_active ? 'Active Account' : 'Suspended'}
                    </span>
                    <span className="text-sm text-gray-500">{user.user_type || 'User'}</span>
                  </div>
                </div>
              </div>

              <button
                className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all ${
                  user.is_active
                    ? "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
                    : "bg-green-50 text-green-600 hover:bg-green-100 border border-green-200"
                } ${statusMutation.isPending ? "opacity-70 cursor-not-allowed" : ""}`}
                onClick={handleToggleStatus}
                disabled={statusMutation.isPending}
              >
                {statusMutation.isPending && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                {statusMutation.isPending
                  ? "Processing..."
                  : user.is_active
                  ? "Suspend Account"
                  : "Reactivate Account"}
              </button>
            </div>

            {/* Details Grid */}
            <div className="mb-8">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Personal Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Email Address</p>
                  <p className="font-medium text-gray-900 truncate">{user.email || 'N/A'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Phone Number</p>
                  <p className="font-medium text-gray-900">{user.phone || 'N/A'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg sm:col-span-2">
                  <p className="text-xs text-gray-500 mb-1">Address</p>
                  <p className="font-medium text-gray-900">{user.address || 'No address provided'}</p>
                </div>
                {user.faculty && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 mb-1">Faculty</p>
                    <p className="font-medium text-gray-900">{user.faculty}</p>
                  </div>
                )}
                {user.user_id && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 mb-1">Student ID</p>
                    <p className="font-medium text-gray-900">{user.user_id}</p>
                  </div>
                )}
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Member Since</p>
                  <p className="font-medium text-gray-900">{formatDate(user.created_at)}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Last Active</p>
                  <p className="font-medium text-gray-900">{formatDate(user.last_login)}</p>
                </div>
              </div>
            </div>

            {/* Wallet Section */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Financial Overview</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-5 text-white shadow-blue-500/20 shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <p className="text-blue-100 font-medium font-sm">Main Wallet</p>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        refetch();
                      }}
                      className="text-white/70 hover:text-white transition-colors"
                      disabled={isRefetching}
                      title="Refresh balance"
                    >
                      <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                  <p className="text-3xl font-bold relative z-10">
                    <span className="text-blue-200 mr-1">₦</span>
                    {user.balance?.toLocaleString() || "0"}
                  </p>
                </div>
                
                <div className="bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 rounded-2xl p-5 text-indigo-950 shadow-sm relative overflow-hidden">
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <p className="text-indigo-600 font-medium font-sm">Ride Balance</p>
                    <div className="p-1.5 bg-indigo-100 text-indigo-500 rounded-lg">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-3xl font-bold relative z-10">
                    <span className="text-indigo-300 mr-1">₦</span>
                    {user.ride_balance?.toLocaleString() || "0"}
                  </p>
                </div>
              </div>
            </div>

            {/* Ride History */}
            <div>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Recent Rides</h3>
              <div className="border border-gray-100 bg-gray-50/50 rounded-2xl p-8 text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-3">
                  <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-gray-500 font-medium">No ride history available</p>
                <p className="text-sm text-gray-400 mt-1">When this user takes a ride, it will appear here.</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Render Edit User Overlay if open */}
      {isEditOpen && (
        <EditUser
          user={user}
          userId={userId}
          onClose={() => setIsEditOpen(false)}
        />
      )}
    </div>
  );
}

export default Viewdetailsmodal;
