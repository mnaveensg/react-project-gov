import { useState } from 'react';

// Handles the boring parts of a form: values, validation errors, submit state.
//  - validate(values) must return an object like { fieldName: 'message' } ({} = all good)
//  - onSubmit(values) does the real work (API call), if it throws we show the message
export default function useForm({ initialValues, validate, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    // clear the error of the field being edited so the user gets instant feedback
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return; // ignore double clicks

    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      await onSubmit(values);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return { values, errors, submitError, isSubmitting, handleChange, handleSubmit };
}
