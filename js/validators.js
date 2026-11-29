// Checkout form validation. Returns an object of { fieldName: errorMessage }.
// An empty object means the form is valid.
function validateCheckout(data) {
  const errors = {};
  const get = (key) => String(data[key] || "").trim();

  if (get("name").length < 3) errors.name = "Enter your full name (at least 3 characters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(get("email"))) errors.email = "Enter a valid email address.";
  if (!/^[6-9]\d{9}$/.test(get("phone"))) errors.phone = "Enter a valid 10-digit mobile number.";
  if (get("address").length < 10) errors.address = "Enter your full address (at least 10 characters).";
  if (get("city").length < 2) errors.city = "Enter your city.";
  if (!/^[1-9]\d{5}$/.test(get("pincode"))) errors.pincode = "Enter a valid 6-digit pincode.";

  return errors;
}

if (typeof module !== "undefined") module.exports = { validateCheckout };
