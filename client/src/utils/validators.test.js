import { describe, expect, it } from 'vitest';
import { formatContactNumber, validateClassForm, validateTeacherForm } from './validators.js';

const validTeacher = {
  name: 'Mary',
  subject: 'Mathematics',
  email: 'teachermary@gmail.com',
  contactNumber: '68129414',
};

describe('validateTeacherForm', () => {
  it('returns no errors for a valid teacher', () => {
    expect(validateTeacherForm(validTeacher)).toEqual({});
  });

  it('flags every empty field', () => {
    const errors = validateTeacherForm({ name: ' ', subject: '', email: '', contactNumber: '' });
    expect(Object.keys(errors)).toEqual(['name', 'subject', 'email', 'contactNumber']);
  });

  it('uses the messages from the design for a bad email and contact number', () => {
    const errors = validateTeacherForm({ ...validTeacher, email: 'nope', contactNumber: '12ab' });
    expect(errors.email).toBe('This email address is invalid.');
    expect(errors.contactNumber).toBe('This work contact number is invalid.');
  });

  it('does not accept spaces inside the contact number', () => {
    const errors = validateTeacherForm({ ...validTeacher, contactNumber: '9283 8999' });
    expect(errors.contactNumber).toBe('This work contact number is invalid.');
  });
});

describe('validateClassForm', () => {
  it('returns no errors for a valid class', () => {
    const values = { level: 'Primary 1', name: 'Class 1A', teacherEmail: 'a@b.com' };
    expect(validateClassForm(values)).toEqual({});
  });

  it('asks for level and form teacher when they are not picked', () => {
    const errors = validateClassForm({ level: '', name: 'Class 1A', teacherEmail: '' });
    expect(errors).toEqual({
      level: 'Please select a class level.',
      teacherEmail: 'Please assign a form teacher.',
    });
  });
});

describe('formatContactNumber', () => {
  it('splits 8 digit numbers like the design', () => {
    expect(formatContactNumber('68129414')).toBe('6812 9414');
  });

  it('leaves other formats alone', () => {
    expect(formatContactNumber('+6568129414')).toBe('+6568129414');
  });
});
