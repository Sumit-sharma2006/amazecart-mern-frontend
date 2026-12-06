import { useState } from "react";
import { MapPin, X, Check } from "lucide-react";
import { useStore } from "../context/StoreContext";

const PRESET_CITIES = [
  { city: "Greater Noida", pincode: "203201" },
  { city: "New Delhi", pincode: "110001" },
  { city: "Mumbai", pincode: "400001" },
  { city: "Bengaluru", pincode: "560001" },
  { city: "Hyderabad", pincode: "500001" },
];

export default function LocationModal() {
  const {
    locationModalOpen,
    setLocationModalOpen,
    deliveryLocation,
    setDeliveryLocation,
    showToast,
  } = useStore();

  const [city, setCity] = useState(deliveryLocation.city || "Greater Noida");
  const [pincode, setPincode] = useState(deliveryLocation.pincode || "203201");
  const [error, setError] = useState("");

  if (!locationModalOpen) return null;

  const handleApply = (e) => {
    e.preventDefault();
    if (!city.trim() || !/^\d{6}$/.test(pincode)) {
      setError("Enter a valid city name and 6-digit Indian pincode");
      return;
    }
    setDeliveryLocation({ city: city.trim(), pincode });
    setLocationModalOpen(false);
    showToast(`Delivery location updated to ${city.trim()} (${pincode})`);
  };

  const pickPreset = (p) => {
    setDeliveryLocation(p);
    setCity(p.city);
    setPincode(p.pincode);
    setLocationModalOpen(false);
    showToast(`Delivery location updated to ${p.city} (${p.pincode})`);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={() => setLocationModalOpen(false)}
    >
      <div className="otp-modal" onClick={(e) => e.stopPropagation()}>
        <button
          className="modal-close"
          onClick={() => setLocationModalOpen(false)}
          aria-label="Close location picker"
        >
          <X size={20} />
        </button>

        <div className="loc-modal-head">
          <MapPin size={20} color="#0284c7" />
          <h2>Choose your delivery location</h2>
        </div>
        <p className="otp-desc">
          Select a city or enter an Indian pincode to check fast Prime delivery availability.
        </p>

        <div className="chip-row" style={{ marginBottom: 14 }}>
          {PRESET_CITIES.map((p) => {
            const active =
              deliveryLocation.city === p.city &&
              deliveryLocation.pincode === p.pincode;
            return (
              <button
                key={p.pincode}
                type="button"
                className={active ? "pay-chip active" : "pay-chip"}
                onClick={() => pickPreset(p)}
              >
                {active && <Check size={12} style={{ display: "inline", marginRight: 3 }} />}
                {p.city} ({p.pincode})
              </button>
            );
          })}
        </div>

        <form onSubmit={handleApply}>
          <label>City</label>
          <input
            type="text"
            required
            placeholder="e.g. Greater Noida"
            value={city}
            onChange={(e) => {
              setError("");
              setCity(e.target.value);
            }}
          />

          <label>6-Digit Pincode</label>
          <input
            type="text"
            required
            maxLength={6}
            placeholder="e.g. 203201"
            value={pincode}
            onChange={(e) => {
              setError("");
              setPincode(e.target.value.replace(/\D/g, ""));
            }}
          />

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn-amazon-primary full">
            Apply Pincode
          </button>
        </form>
      </div>
    </div>
  );
}
