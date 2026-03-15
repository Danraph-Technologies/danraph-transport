// DriversProfile.jsx
import { Star, Loader2, RefreshCw } from "lucide-react";
import React, { useState, useEffect } from "react";
import EditDriver from "./Editdriver";

function DriversProfile({ driver, onClose, onToggleStatus, isUpdating, onRefresh, isRefreshing }) {
  const [zoomedImage, setZoomedImage] = useState(null); 
  const [isEditOpen, setIsEditOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = zoomedImage ? "hidden" : "unset";
    return () => { document.body.style.overflow = "unset"; };
  }, [zoomedImage]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        if (zoomedImage) setZoomedImage(null);
        else if (isEditOpen) setIsEditOpen(false);
        else onClose();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [zoomedImage, onClose, isEditOpen]);

  const openImage = (type) => setZoomedImage(type);
  const closeImage = () => setZoomedImage(null);

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
      });
    } catch {
      return "N/A";
    }
  };

  if (!driver) return null;

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white sm:max-h-[90vh] max-h-[100vh] overflow-y-auto rounded-2xl relative shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-gray-900">Driver Profile</h2>
            <button
              onClick={() => setIsEditOpen(true)}
              className="px-3 py-1 text-sm font-medium text-blue-600 bg-blue-50 rounded-full hover:bg-blue-100 transition-colors"
            >
              Edit
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className={`p-2 rounded-full transition-colors ${
                isRefreshing
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
              }`}
              title="Refresh Data"
            >
              <RefreshCw className={`w-5 h-5 ${isRefreshing ? "animate-spin" : ""}`} />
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

        <div className="p-6 text-left">
          {/* Top Profile Section */}
          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between mb-8 p-6 bg-gradient-to-r from-gray-50 to-white border border-gray-100 rounded-2xl">
            <div className="flex items-center gap-5">
              <div className="relative">
                <img 
                  src={driver.profile_img_url || "/userprofile.jpg"} 
                  alt="Profile" 
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-4 border-white shadow-md"
                />
                <div className={`absolute bottom-0 right-0 w-5 h-5 border-2 border-white rounded-full ${!driver.suspend ? 'bg-green-500' : 'bg-amber-400'}`}></div>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{driver.first_name} {driver.last_name}</h3>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 mt-2 cursor-pointer">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold w-fit ${!driver.suspend ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                    {!driver.suspend ? 'Active Driver' : 'Suspended'}
                  </span>
                  <div className="flex items-center gap-1 bg-yellow-50 px-2.5 py-0.5 rounded-full w-fit">
                    <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium text-yellow-700">4.8</span>
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={onToggleStatus}
              disabled={isUpdating}
              className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all ${
                !driver.suspend 
                  ? "bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200" 
                  : "bg-green-50 text-green-600 hover:bg-green-100 border border-green-200"
              } ${isUpdating ? "opacity-70 cursor-not-allowed" : ""}`}
            >
              {isUpdating && <Loader2 className="w-4 h-4 animate-spin" />}
              {isUpdating 
                ? "Processing..." 
                : !driver.suspend ? "Suspend Driver" : "Reactivate Driver"
              }
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Details */}
            <div className="lg:col-span-2">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Driver Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Email Address</p>
                  <p className="font-medium text-gray-900 truncate">{driver.email || 'N/A'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Phone Number</p>
                  <p className="font-medium text-gray-900">{driver.phone || 'N/A'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Date of Birth</p>
                  <p className="font-medium text-gray-900">{formatDate(driver.date_of_birth)}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg sm:col-span-2">
                  <p className="text-xs text-gray-500 mb-1">Address</p>
                  <p className="font-medium text-gray-900">{driver.residential_address || 'No address provided'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Location</p>
                  <p className="font-medium text-gray-900 truncate">{[driver.city, driver.lga, driver.state].filter(Boolean).join(', ') || 'N/A'}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Joined Date</p>
                  <p className="font-medium text-gray-900">{formatDate(driver.created_at)}</p>
                </div>

                <div className="col-span-1 sm:col-span-2 mt-2">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Professional Details</h3>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">License Number</p>
                  <p className="font-medium text-gray-900">{driver.license_number || "N/A"}</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">License Expiry</p>
                  <p className="font-medium text-gray-900">{formatDate(driver.license_expiry)}</p>
                </div>
                <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-lg">
                  <p className="text-xs text-blue-500 mb-1 flex justify-between items-center">
                    Assigned Vehicle
                    <span className="text-[10px] font-semibold text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded cursor-pointer hover:bg-blue-200">Re-assign</span>
                  </p>
                  <p className="font-medium text-gray-900">
                    {driver.vehicle_details ? (
                      <span className="flex items-center gap-2">
                        <span className="bg-white px-2 py-0.5 rounded border shadow-sm text-sm font-mono">{driver.vehicle_details.plate_number}</span>
                        <span className="truncate">{driver.vehicle_details.model}</span>
                      </span>
                    ) : "No vehicle assigned"}
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Current Availability</p>
                  <p className="font-medium text-gray-900 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${driver.is_available ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                    {driver.is_available ? "Available for rides" : "Currently offline"}
                  </p>
                </div>
                
                {/* Wallet Balance Card (Small) */}
                <div className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl text-white shadow-md sm:col-span-2 mt-2">
                  <p className="text-blue-100 text-sm mb-1 font-medium">Wallet Balance</p>
                  <p className="text-2xl font-bold">₦{driver.balance?.toLocaleString() || "0"}</p>
                </div>
              </div>
            </div>

            {/* Right Column: Documents */}
            <div>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Documents</h3>
              <div className="flex flex-col gap-4">
                <div className="border border-gray-100 bg-gray-50 rounded-xl p-4 transition-all hover:shadow-md">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-medium text-sm text-gray-700">Driver's License</span>
                    {driver.lincense_img_url && (
                      <button onClick={() => openImage("license")} className="text-xs text-blue-600 font-medium hover:underline">View Full</button>
                    )}
                  </div>
                  {driver.lincense_img_url ? (
                    <div 
                      className="w-full h-32 rounded-lg overflow-hidden cursor-zoom-in border border-gray-200 group relative"
                      onClick={() => openImage("license")}
                    >
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors z-10 flex items-center justify-center">
                        <svg className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                        </svg>
                      </div>
                      <img src={driver.lincense_img_url} alt="Driver License" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    </div>
                  ) : (
                    <div className="w-full h-32 bg-white border border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400">
                      <svg className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span className="text-xs">No document uploaded</span>
                    </div>
                  )}
                </div>

                <div className="border border-gray-100 bg-gray-50 rounded-xl p-4 transition-all hover:shadow-md">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-medium text-sm text-gray-700">National ID (NIN)</span>
                    {driver.nin_img_url && (
                      <button onClick={() => openImage("nin")} className="text-xs text-blue-600 font-medium hover:underline">View Full</button>
                    )}
                  </div>
                  {driver.nin_img_url ? (
                    <div 
                      className="w-full h-32 rounded-lg overflow-hidden cursor-zoom-in border border-gray-200 group relative"
                      onClick={() => openImage("nin")}
                    >
                       <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors z-10 flex items-center justify-center">
                        <svg className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                        </svg>
                      </div>
                      <img src={driver.nin_img_url} alt="NIN" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    </div>
                  ) : (
                    <div className="w-full h-32 bg-white border border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400">
                      <svg className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                      </svg>
                      <span className="text-xs">No document uploaded</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Ride History */}
          <div className="mt-10">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              Recent Trips <span className="bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">0</span>
            </h3>
            <div className="border border-gray-100 bg-gray-50/50 rounded-2xl p-8 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-3">
                <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <p className="text-gray-500 font-medium">No trip history available</p>
              <p className="text-sm text-gray-400 mt-1">When this driver completes trips, they will appear here.</p>
            </div>
          </div>
        </div>
      </div>

      {/* ===== ZOOM MODAL OVERLAY ===== */}
      {zoomedImage && (
        <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm transition-opacity" onClick={closeImage}>
          <div className="relative flex flex-col items-center gap-4 max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <div className="w-full flex justify-between items-center">
              <h3 className="text-white font-medium">{zoomedImage === "license" ? "Driver's License" : "National ID (NIN)"}</h3>
              <button onClick={closeImage} className="text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <img src={zoomedImage === "license" ? driver.lincense_img_url : driver.nin_img_url} alt={zoomedImage} className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl" />
          </div>
        </div>
      )}

      {/* ===== EDIT DRIVER OVERLAY ===== */}
      {isEditOpen && (
        <EditDriver 
            driver={driver} 
            onClose={() => setIsEditOpen(false)} 
        />
      )}
    </div>
  );
}

export default DriversProfile;