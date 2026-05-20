"use client";

import { ChangeEvent, FormEvent, useState } from "react";

type FormErrors = {
  name?: string;
  phone?: string;
  city?: string;
  serviceType?: string;
  description?: string;
};

export default function RequestServicePage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});

  function validateName(value: string) {
    if (!value.trim()) {
      return "Name is required";
    }

    if (/\d/.test(value)) {
      return "Name cannot contain numbers";
    }

    if (value.length > 50) {
      return "Name cannot exceed 50 characters";
    }

    return "";
  }

  function validateCity(value: string) {
    if (!value.trim()) {
      return "City is required";
    }

    if (/\d/.test(value)) {
      return "City cannot contain numbers";
    }

    return "";
  }

  function validatePhone(value: string) {
    if (!value.trim()) {
      return "Phone number is required";
    }

    if (!/^\d{10}$/.test(value)) {
      return "Phone number must be exactly 10 digits";
    }

    return "";
  }

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;

    setName(value);

    setErrors((prev) => ({
      ...prev,
      name: validateName(value),
    }));
  }

  function handleCityChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;

    setCity(value);

    setErrors((prev) => ({
      ...prev,
      city: validateCity(value),
    }));
  }

  function handlePhoneChange(event: ChangeEvent<HTMLInputElement>) {
    let value = event.target.value;

    value = value.replace(/\D/g, "").slice(0, 10);

    setPhone(value);

    setErrors((prev) => ({
      ...prev,
      phone: validatePhone(value),
    }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      city: city.trim(),
      serviceType: Number(formData.get("serviceType")),
      description: String(formData.get("description") || "").trim(),
    };

    const validationErrors: FormErrors = {
      name: validateName(payload.name),
      city: validateCity(payload.city),
      phone: validatePhone(payload.phone),
    };

    if (payload.description.length > 500) {
      validationErrors.description = "Description cannot exceed 500 characters";
    }

    if (!payload.serviceType || ![1, 2, 3].includes(payload.serviceType)) {
      validationErrors.serviceType = "Please select a valid service";
    }

    const hasErrors = Object.values(validationErrors).some(Boolean);

    if (hasErrors) {
      setErrors(validationErrors);
      setIsError(true);
      setMessage("Please fix the highlighted fields.");
      return;
    }

    setErrors({});
    setLoading(true);
    setMessage(null);
    setIsError(false);

    const response = await fetch("/api/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    setLoading(false);

    if (!response.ok) {
      setIsError(true);
      setMessage(data.message || data.error || "Failed to submit lead");
      return;
    }

    form.reset();

    setName("");
    setPhone("");
    setCity("");

    const providerNames = data.lead?.assignments
      ?.map((x: any) => x.provider.name)
      .join(", ");

    setMessage(`Lead submitted and assigned to: ${providerNames}`);
  }

  return (
    <div className="card">
      <h1>Request Service</h1>

      <p className="small">
        Same phone number cannot submit the same service twice.
      </p>

      <form className="form" onSubmit={onSubmit}>
        <label>
          Name
          <input
            name="name"
            type="text"
            required
            value={name}
            onChange={handleNameChange}
            maxLength={50}
          />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>

        <label>
          Phone Number
          <input
            name="phone"
            type="number"
            required
            value={phone}
            onChange={handlePhoneChange}
          />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </label>

        <label>
          City
          <input
            name="city"
            type="text"
            required
            value={city}
            onChange={handleCityChange}
          />
          {errors.city && <span className="field-error">{errors.city}</span>}
        </label>

        <label>
          Service Type
          <select name="serviceType" required defaultValue="1">
            <option value="1">Service 1</option>
            <option value="2">Service 2</option>
            <option value="3">Service 3</option>
          </select>
          {errors.serviceType && (
            <span className="field-error">{errors.serviceType}</span>
          )}
        </label>

        <label>
          Description
          <textarea name="description" rows={4} maxLength={500} />
          {errors.description && (
            <span className="field-error">{errors.description}</span>
          )}
        </label>

        <button disabled={loading}>
          {loading ? "Submitting..." : "Submit Lead"}
        </button>
      </form>

      {message && (
        <div className={`status ${isError ? "error" : ""}`}>{message}</div>
      )}
    </div>
  );
}
