import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../services/api";
import { toast } from "sonner";
import { Loader2, X } from "lucide-react";

function EditDriver({ driver, onClose }) {
  const queryClient = useQueryClient();

  // Initialize form with existing driver data
  const formatDateForInput = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toISOString().split('T')[0];
  };

  const [formData, setFormData] = useState({
    first_name: driver.first_name || "",
    last_name: driver.last_name || "",
    email: driver.email || "",
    phone: driver.phone || "",
    license_number: driver.license_number || "",
    date_of_birth: formatDateForInput(driver.date_of_birth),
    license_expiry: formatDateForInput(driver.license_expiry),
    residential_address: driver.residential_address || "",
  });

  // State for file uploads
  const [files, setFiles] = useState({
    license_img: null,
    nin_img: null
  });

  // Preview URLs for new uploads
  const [previews, setPreviews] = useState({
    license_img: driver.lincense_img_url || null,
    nin_img: driver.nin_img_url || null
  });

  // Mutation to update driver
  const updateMutation = useMutation({
    mutationFn: async (submitData) => {
      // Create FormData object to handle both text and files
      const data = new FormData();
      
      // Append all text fields
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== undefined) {
          data.append(key, formData[key]);
        }
      });

      // Append files if they exist
      if (files.license_img) {
        data.append('license_img', files.license_img);
      }
      if (files.nin_img) {
        data.append('nin_img', files.nin_img);
      }

      const response = await api.put(`/v1/admin/driver/${driver.id}/update`, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["drivers"]);
      queryClient.invalidateQueries(["driver", driver.id]);
      toast.success("Driver information updated successfully");
      onClose();
    },
    onError: (err) => {
      console.error("Update failed", err);
      toast.error(err.response?.data?.message || "Failed to update driver");
    },
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      setFiles(prev => ({ ...prev, [type]: file }));
      // Create local preview URL
      const objectUrl = URL.createObjectURL(file);
      setPreviews(prev => ({ ...prev, [type]: objectUrl }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate();
  };

  return (
    <div 
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-[700px] bg-white rounded-lg shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b shrink-0">
          <h1 className="font-bold text-[20px]">Edit Driver Information</h1>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body - Scrollable */}
        <div className="p-6 overflow-y-auto flex-1">
          <form id="edit-driver-form" onSubmit={handleSubmit} className="flex flex-col gap-y-6">
            
            {/* Personal Details Section */}
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Personal Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">First Name</label>
                  <input
                    type="text"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    className="rounded-[5px] border border-gray-300 outline-none p-2 focus:border-blue-500 transition"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">Last Name</label>
                  <input
                    type="text"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    className="rounded-[5px] border border-gray-300 outline-none p-2 focus:border-blue-500 transition"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="rounded-[5px] border border-gray-300 outline-none p-2 focus:border-blue-500 transition"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">Phone</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="rounded-[5px] border border-gray-300 outline-none p-2 focus:border-blue-500 transition"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">Date of Birth</label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={formData.date_of_birth}
                    onChange={handleChange}
                    className="rounded-[5px] border border-gray-300 outline-none p-2 focus:border-blue-500 transition"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">Residential Address</label>
                  <input
                    type="text"
                    name="residential_address"
                    value={formData.residential_address}
                    onChange={handleChange}
                    placeholder="Enter full address"
                    className="rounded-[5px] border border-gray-300 outline-none p-2 focus:border-blue-500 transition"
                  />
                </div>
              </div>
            </div>

            <hr className="border-gray-100" />

            {/* Professional Details Section */}
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Professional & Documents</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">License Number</label>
                  <input
                    type="text"
                    name="license_number"
                    value={formData.license_number}
                    onChange={handleChange}
                    className="rounded-[5px] border border-gray-300 outline-none p-2 focus:border-blue-500 transition"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">License Expiry</label>
                  <input
                    type="date"
                    name="license_expiry"
                    value={formData.license_expiry}
                    onChange={handleChange}
                    className="rounded-[5px] border border-gray-300 outline-none p-2 focus:border-blue-500 transition"
                  />
                </div>
              </div>

              {/* Document Uploads */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-4">
                {/* License Upload */}
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-gray-700">Driver's License Document</label>
                  <div className="border border-gray-300 rounded-lg p-3 bg-gray-50 relative group">
                    {previews.license_img ? (
                      <div className="relative h-32 w-full rounded overflow-hidden">
                        <img src={previews.license_img} alt="License Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-white text-sm font-medium">Click to change</span>
                        </div>
                      </div>
                    ) : (
                      <div className="h-32 w-full border-2 border-dashed border-gray-300 rounded flex flex-col items-center justify-center text-gray-400 bg-white group-hover:border-blue-400 group-hover:text-blue-500 transition-colors">
                        <svg className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        <span className="text-sm">Upload License</span>
                      </div>
                    )}
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => handleFileChange(e, 'license_img')}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      title="Upload Driver's License"
                    />
                  </div>
                </div>

                {/* NIN Upload */}
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-gray-700">National ID (NIN) Document</label>
                  <div className="border border-gray-300 rounded-lg p-3 bg-gray-50 relative group">
                    {previews.nin_img ? (
                      <div className="relative h-32 w-full rounded overflow-hidden">
                        <img src={previews.nin_img} alt="NIN Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-white text-sm font-medium">Click to change</span>
                        </div>
                      </div>
                    ) : (
                      <div className="h-32 w-full border-2 border-dashed border-gray-300 rounded flex flex-col items-center justify-center text-gray-400 bg-white group-hover:border-blue-400 group-hover:text-blue-500 transition-colors">
                        <svg className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        <span className="text-sm">Upload NIN</span>
                      </div>
                    )}
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => handleFileChange(e, 'nin_img')}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      title="Upload NIN Document"
                    />
                  </div>
                </div>
              </div>
            </div>
            
          </form>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t bg-gray-50 flex gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 font-medium transition-colors bg-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="edit-driver-form"
            disabled={updateMutation.isPending}
            className="flex-1 py-2.5 bg-[#004AAD] text-white rounded-lg hover:bg-[#003d91] font-medium flex justify-center items-center gap-2 disabled:opacity-70 shadow-sm transition-all"
          >
            {updateMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            {updateMutation.isPending ? "Saving changes..." : "Save Changes"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default EditDriver;