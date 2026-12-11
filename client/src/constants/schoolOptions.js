// Dropdown values from the design doc. Kept in one file so the forms and
// any future filters use the same lists.

export const SUBJECTS = [
  'English Language',
  'Mother Tongue Language',
  'Mathematics',
  'Science',
  'Art',
  'Music',
  'Physical Education',
  'Social Studies',
  'Character and Citizenship Education',
];

export const CLASS_LEVELS = [
  'Primary 1',
  'Primary 2',
  'Primary 3',
  'Primary 4',
  'Primary 5',
  'Primary 6',
];

// SelectField wants [{ value, label }], most of our lists are plain strings
export function toSelectOptions(values) {
  return values.map((value) => ({ value, label: value }));
}
