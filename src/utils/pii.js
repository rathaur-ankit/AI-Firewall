const isValidLuhn = (number) => {
  let sum = 0;
  let isEven = false;
  for (let i = number.length - 1; i >= 0; i--) {
    let digit = parseInt(number.charAt(i), 10);
    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    isEven = !isEven;
  }
  return sum % 10 === 0;
};

const checkPII = async (prompt) => {
  const findings = [];

  // 1. Social Security Number (SSN)
  const ssnRegex = /\b\d{3}[-.\s]?\d{2}[-.\s]?\d{4}\b/g;
  if (ssnRegex.test(prompt)) findings.push("SSN");

  // 2. Email Addresses
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
  if (emailRegex.test(prompt)) findings.push("Email Address");

  // 3. Credit Cards (with Luhn Validation)
  const ccRegex =
    /\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|6(?:011|5[0-9][0-9])[0-9]{12})\b/g;
  const ccMatches = prompt.match(ccRegex) || [];
  for (const match of ccMatches) {
    if (isValidLuhn(match)) {
      findings.push("Credit Card Number");
      break;
    }
  }

  return {
    flagged: findings.length > 0,
    reason: findings.length > 0 ? `PII detected: ${findings.join(", ")}` : null,
  };
};

module.exports = { checkPII };
