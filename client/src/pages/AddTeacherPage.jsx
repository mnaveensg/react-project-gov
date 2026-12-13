import { useNavigate } from 'react-router-dom';
import { createTeacher } from '../api/teacherApi.js';
import useForm from '../hooks/useForm.js';
import { SUBJECTS, toSelectOptions } from '../constants/schoolOptions.js';
import { LIMITS, validateTeacherForm } from '../utils/validators.js';
import PageHeader from '../components/PageHeader.jsx';
import TextField from '../components/TextField.jsx';
import SelectField from '../components/SelectField.jsx';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';

const INITIAL_VALUES = { name: '', subject: '', email: '', contactNumber: '' };
const SUBJECT_OPTIONS = toSelectOptions(SUBJECTS);

export default function AddTeacherPage() {
  const navigate = useNavigate();

  const { values, errors, submitError, isSubmitting, handleChange, handleSubmit } = useForm({
    initialValues: INITIAL_VALUES,
    validate: validateTeacherForm,
    onSubmit: async (formValues) => {
      const teacher = await createTeacher(formValues);
      navigate('/teachers', { state: { flash: `${teacher.name} was added successfully.` } });
    },
  });

  return (
    <section className="stack">
      <PageHeader title="Add Teacher" />

      <form className="stack" onSubmit={handleSubmit} noValidate>
        <div className="card form">
          {submitError && <Alert type="error">{submitError}</Alert>}
          <p className="form__required-note">
            <span aria-hidden="true">*</span> All fields are mandatory.
          </p>

          <TextField
            label="Name"
            name="name"
            placeholder="Name"
            value={values.name}
            onChange={handleChange}
            error={errors.name}
            maxLength={LIMITS.name}
            autoComplete="off"
            required
          />
          <SelectField
            label="Subject"
            name="subject"
            placeholder="Select a subject"
            options={SUBJECT_OPTIONS}
            value={values.subject}
            onChange={handleChange}
            error={errors.subject}
            required
          />
          <TextField
            label="Email Address"
            name="email"
            type="email"
            placeholder="Email address"
            value={values.email}
            onChange={handleChange}
            error={errors.email}
            maxLength={LIMITS.email}
            autoComplete="off"
            required
          />
          <TextField
            label="Work Contact Number"
            name="contactNumber"
            type="tel"
            inputMode="tel"
            placeholder="Work contact number"
            value={values.contactNumber}
            onChange={handleChange}
            error={errors.contactNumber}
            maxLength={LIMITS.contactNumber}
            autoComplete="off"
            required
          />
        </div>

        <div className="form__actions">
          <Button to="/teachers" variant="secondary">
            ← Back
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Add Teacher'}
          </Button>
        </div>
      </form>
    </section>
  );
}
