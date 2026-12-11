// Same rules as the server (server/src/validators). This is only for quick feedback,
// the server still validates everything because the browser can't be trusted.

export const LIMITS = {
  name: 100,
  email: 255,
  className: 50,
  contactNumber: 20,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTACT_NUMBER_PATTERN = /^\+?\d{8,15}$/;

function checkText(value, requiredMessage, maxLength) {
  const trimmed = value.trim();
  if (!trimmed) return requiredMessage;
  if (trimmed.length > maxLength) return `This field must be at most ${maxLength} characters.`;
  return undefined;
}

function checkPattern(value, pattern, invalidMessage) {
  return pattern.test(value.trim()) ? undefined : invalidMessage;
}

// Removes the keys that have no error so callers can just check Object.keys(...).length
function withoutEmpty(errors) {
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
}

export function validateTeacherForm(values) {
  const emailError =
    checkText(values.email, 'Email address is required.', LIMITS.email) ??
    checkPattern(values.email, EMAIL_PATTERN, 'This email address is invalid.');

  const contactError =
    checkText(values.contactNumber, 'Work contact number is required.', LIMITS.contactNumber) ??
    checkPattern(values.contactNumber, CONTACT_NUMBER_PATTERN, 'This work contact number is invalid.');

  return withoutEmpty({
    name: checkText(values.name, 'Name is required.', LIMITS.name),
    subject: values.subject ? undefined : 'Please select a subject.',
    email: emailError,
    contactNumber: contactError,
  });
}

export function validateClassForm(values) {
  return withoutEmpty({
    level: values.level ? undefined : 'Please select a class level.',
    name: checkText(values.name, 'Class name is required.', LIMITS.className),
    teacherEmail: values.teacherEmail ? undefined : 'Please assign a form teacher.',
  });
}

// 8 digit numbers are shown as "6738 5990" like in the design, anything else is shown as it is
export function formatContactNumber(contactNumber) {
  return /^\d{8}$/.test(contactNumber)
    ? `${contactNumber.slice(0, 4)} ${contactNumber.slice(4)}`
    : contactNumber;
}
