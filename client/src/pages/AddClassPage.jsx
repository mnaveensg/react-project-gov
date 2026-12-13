import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getTeachers } from '../api/teacherApi.js';
import { createClass } from '../api/classApi.js';
import useFetch from '../hooks/useFetch.js';
import useForm from '../hooks/useForm.js';
import { CLASS_LEVELS, toSelectOptions } from '../constants/schoolOptions.js';
import { LIMITS, validateClassForm } from '../utils/validators.js';
import PageHeader from '../components/PageHeader.jsx';
import TextField from '../components/TextField.jsx';
import SelectField from '../components/SelectField.jsx';
import Button from '../components/Button.jsx';
import Alert from '../components/Alert.jsx';
import AsyncContent from '../components/AsyncContent.jsx';

const INITIAL_VALUES = { level: '', name: '', teacherEmail: '' };
const LEVEL_OPTIONS = toSelectOptions(CLASS_LEVELS);

export default function AddClassPage() {
  const navigate = useNavigate();
  const { data: teachers, isLoading, error, reload } = useFetch(getTeachers);

  // the API identifies a teacher by email, so that's the option value
  const teacherOptions = useMemo(
    () => (teachers ?? []).map((teacher) => ({ value: teacher.email, label: teacher.name })),
    [teachers],
  );

  const { values, errors, submitError, isSubmitting, handleChange, handleSubmit } = useForm({
    initialValues: INITIAL_VALUES,
    validate: validateClassForm,
    onSubmit: async (formValues) => {
      const createdClass = await createClass(formValues);
      navigate('/classes', { state: { flash: `${createdClass.name} was added successfully.` } });
    },
  });

  const noTeachersHint = teacherOptions.length === 0 && (
    <>
      No existing teachers. <Link to="/teachers/new">Add a teacher</Link>
    </>
  );

  return (
    <section className="stack">
      <PageHeader title="Add Class" />

      <AsyncContent isLoading={isLoading} error={error} onRetry={reload}>
        <form className="stack" onSubmit={handleSubmit} noValidate>
          <div className="card form">
            {submitError && <Alert type="error">{submitError}</Alert>}
            <p className="form__required-note">
              <span aria-hidden="true">*</span> All fields are mandatory.
            </p>

            <SelectField
              label="Class Level"
              name="level"
              placeholder="Select a level"
              options={LEVEL_OPTIONS}
              value={values.level}
              onChange={handleChange}
              error={errors.level}
              required
            />
            <TextField
              label="Class Name"
              name="name"
              placeholder="Class name"
              value={values.name}
              onChange={handleChange}
              error={errors.name}
              maxLength={LIMITS.className}
              autoComplete="off"
              required
            />
            <SelectField
              label="Form Teacher"
              name="teacherEmail"
              placeholder="Assign a form teacher"
              options={teacherOptions}
              value={values.teacherEmail}
              onChange={handleChange}
              error={errors.teacherEmail}
              hint={noTeachersHint}
              required
            />
          </div>

          <div className="form__actions">
            <Button to="/classes" variant="secondary">
              ← Back
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Add Class'}
            </Button>
          </div>
        </form>
      </AsyncContent>
    </section>
  );
}
