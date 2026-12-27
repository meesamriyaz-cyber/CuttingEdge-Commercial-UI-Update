import { useState, useEffect } from "react";
import { MapPin, Phone, Plus, CheckCircle2 } from "lucide-react";
import {
  fetchAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "../api/addresses";

function AddressForm({ address, onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    label: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    phone: "",
    isDefault: false,
  });

  useEffect(() => {
    if (address) {
      setFormData({
        label: address.label || "",
        street: address.street || "",
        city: address.city || "",
        state: address.state || "",
        pincode: address.pincode || "",
        phone: address.phone || "",
        isDefault: address.isDefault || false,
      });
    }
  }, [address]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-[#f4f6f8] p-5 ring-1 ring-slate-900/10 dark:bg-[#081521] dark:ring-white/10">
      <h4 className="font-display text-base font-bold text-slate-950 dark:text-white">
        {address ? "Edit Address" : "Add New Address"}
      </h4>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
          Label (e.g., Home, Office)
        </label>
        <input
          type="text"
          name="label"
          value={formData.label}
          onChange={handleChange}
          required
          className="theme-input"
          placeholder="Office"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
          Street Address
        </label>
        <textarea
          name="street"
          value={formData.street}
          onChange={handleChange}
          required
          rows="2"
          className="theme-input"
          placeholder="Residency Road, Suite 4B"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
            City
          </label>
          <input
            type="text"
            name="city"
            value={formData.city}
            onChange={handleChange}
            required
            className="theme-input"
            placeholder="Srinagar"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
            State
          </label>
          <input
            type="text"
            name="state"
            value={formData.state}
            onChange={handleChange}
            required
            className="theme-input"
            placeholder="Jammu & Kashmir"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
            Pincode
          </label>
          <input
            type="text"
            name="pincode"
            value={formData.pincode}
            onChange={handleChange}
            required
            className="theme-input tabular-nums-mono"
            placeholder="190001"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
            Phone Number
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            required
            className="theme-input tabular-nums-mono"
            placeholder="9876543210"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          name="isDefault"
          id="isDefault"
          checked={formData.isDefault}
          onChange={handleChange}
          className="h-4 w-4 rounded border-slate-300 accent-slate-950 dark:accent-amber-500"
        />
        <label htmlFor="isDefault" className="text-sm text-slate-700 dark:text-slate-300">
          Set as default address
        </label>
      </div>

      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <button
          type="submit"
          disabled={loading}
          className="btn-spatial-primary flex-1 px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Saving..." : address ? "Update Address" : "Add Address"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="btn-spatial-secondary flex-1 px-4 py-2.5 text-sm disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function AddressCard({
  address,
  onEdit,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
  isConfirmingDelete,
  onSetDefault,
  loading,
}) {
  return (
    <div
      className={`rounded-2xl p-5 transition ${
        address.isDefault
          ? "bg-[#f4f6f8] ring-2 ring-slate-950 dark:bg-white/[0.06] dark:ring-amber-500"
          : "bg-white ring-1 ring-slate-900/8 hover:ring-slate-900/20 dark:bg-[#0c1d2c] dark:ring-white/10"
      }`}
    >
      <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="font-display break-words font-bold text-slate-950 dark:text-white">
            {address.label}
          </span>
          {address.isDefault && (
            <span className="tabular-nums-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-400">
              Default
            </span>
          )}
        </div>
        <div className="relative z-10 flex shrink-0 items-center gap-3">
          {isConfirmingDelete ? (
            <>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Delete?
              </span>
              <button
                type="button"
                onClick={() => onConfirmDelete(address._id)}
                disabled={loading}
                className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50 dark:text-red-400"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={onCancelDelete}
                disabled={loading}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onEdit(address)}
                disabled={loading}
                className="text-xs font-semibold text-amber-700 hover:underline disabled:opacity-50 dark:text-amber-400"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onRequestDelete(address._id)}
                disabled={loading}
                className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50 dark:text-red-400"
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      <div className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
        <p>{address.street}</p>
        <p className="tabular-nums-mono">
          {address.city}, {address.state} - {address.pincode}
        </p>
        <p className="tabular-nums-mono flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
          <Phone className="h-3.5 w-3.5" />
          {address.phone}
        </p>
      </div>

      {!address.isDefault && (
        <button
          type="button"
          onClick={() => onSetDefault(address._id)}
          disabled={loading}
          className="relative z-10 mt-3 text-xs font-semibold text-amber-700 hover:underline disabled:opacity-50 dark:text-amber-400"
        >
          Set as Default
        </button>
      )}
    </div>
  );
}

export default function AddressManager({
  onSelectAddress,
  selectedAddressId,
  showSelector = false,
}) {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchAddresses();
      setAddresses(data.addresses || []);
    } catch (err) {
      setError(err.message || "Failed to load addresses");
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = async (formData) => {
    setLoading(true);
    setError("");
    try {
      await addAddress(formData);
      await loadAddresses();
      setShowForm(false);
    } catch (err) {
      setError(err.message || "Failed to add address");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAddress = async (formData) => {
    setLoading(true);
    setError("");
    try {
      await updateAddress(editingAddress._id, formData);
      await loadAddresses();
      setEditingAddress(null);
      setShowForm(false);
    } catch (err) {
      setError(err.message || "Failed to update address");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    setLoading(true);
    setError("");
    try {
      await deleteAddress(id);
      setConfirmDeleteId(null);
      await loadAddresses();
    } catch (err) {
      setError(err.message || "Failed to delete address");
    } finally {
      setLoading(false);
    }
  };

  const handleSetDefault = async (id) => {
    setLoading(true);
    setError("");
    try {
      await setDefaultAddress(id);
      await loadAddresses();
    } catch (err) {
      setError(err.message || "Failed to set default address");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (address) => {
    setEditingAddress(address);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingAddress(null);
  };

  const handleSelect = (address) => {
    if (onSelectAddress) {
      onSelectAddress(address);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-950/30 dark:text-red-300 dark:ring-red-900/50">
          {error}
        </div>
      )}

      {!showForm && (
        <>
          {addresses.length === 0 ? (
            <div className="rounded-2xl bg-[#f4f6f8] py-10 text-center dark:bg-[#081521]">
              <MapPin className="mx-auto mb-3 h-9 w-9 text-slate-400" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No addresses saved yet
              </p>
            </div>
          ) : (
            <div className="grid gap-3">
              {addresses.map((address) => (
                <div key={address._id} className="relative">
                  {showSelector && (
                    <div
                      onClick={() => handleSelect(address)}
                      className={`absolute inset-0 cursor-pointer rounded-2xl transition ${
                        selectedAddressId === address._id
                          ? "ring-2 ring-slate-950 bg-slate-950/[0.03] dark:ring-amber-500 dark:bg-amber-500/5"
                          : "hover:ring-2 hover:ring-slate-900/20 dark:hover:ring-white/25"
                      }`}
                    />
                  )}
                  <AddressCard
                    address={address}
                    onEdit={handleEdit}
                    onRequestDelete={(id) => setConfirmDeleteId(id)}
                    onConfirmDelete={handleDeleteAddress}
                    onCancelDelete={() => setConfirmDeleteId(null)}
                    isConfirmingDelete={confirmDeleteId === address._id}
                    onSetDefault={handleSetDefault}
                    loading={loading}
                  />
                  {showSelector && selectedAddressId === address._id && (
                    <div className="pointer-events-none absolute right-3 top-3">
                      <CheckCircle2 className="h-5 w-5 text-slate-950 dark:text-amber-400" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowForm(true)}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-dashed border-slate-300 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-950 hover:text-slate-950 dark:border-white/20 dark:text-slate-300 dark:hover:border-amber-400 dark:hover:text-amber-400"
          >
            <Plus className="h-4 w-4" />
            Add New Address
          </button>
        </>
      )}

      {showForm && (
        <AddressForm
          address={editingAddress}
          onSubmit={editingAddress ? handleUpdateAddress : handleAddAddress}
          onCancel={handleCancelForm}
          loading={loading}
        />
      )}
    </div>
  );
}
