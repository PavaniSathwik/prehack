// Validation functions

export const validateAtmNumber = (atmNumber) => {
  const trimmed = atmNumber.trim();
  if (!/^\d{10}$/.test(trimmed)) {
    return { valid: false, error: 'ATM Number must be exactly 10 digits' };
  }
  return { valid: true };
};

export const validatePin = (pin) => {
  const trimmed = pin.trim();
  if (!/^\d{4}$/.test(trimmed)) {
    return { valid: false, error: 'PIN must be exactly 4 digits' };
  }
  return { valid: true };
};

export const validateEmail = (email) => {
  const trimmed = email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, error: 'Invalid email format' };
  }
  return { valid: true };
};

export const validateName = (name) => {
  const trimmed = name.trim();
  if (trimmed.length < 2) {
    return { valid: false, error: 'Name must be at least 2 characters' };
  }
  return { valid: true };
};

export const validateAmount = (amount) => {
  const num = parseFloat(amount);
  if (isNaN(num) || num <= 0) {
    return { valid: false, error: 'Amount must be a positive number' };
  }
  return { valid: true };
};
