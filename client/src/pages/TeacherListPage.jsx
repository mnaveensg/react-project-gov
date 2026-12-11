import { getTeachers } from '../api/teacherApi.js';
import ListPage from '../components/ListPage.jsx';
import { formatContactNumber } from '../utils/validators.js';

const COLUMNS = [
  { key: 'index', header: '#', render: (teacher, index) => index + 1 },
  { key: 'name', header: 'Name' },
  { key: 'subject', header: 'Subject' },
  { key: 'email', header: 'Email' },
  {
    key: 'contactNumber',
    header: 'Work Contact',
    render: (teacher) => formatContactNumber(teacher.contactNumber),
  },
];

export default function TeacherListPage() {
  return (
    <ListPage
      title="Teachers"
      fetcher={getTeachers}
      columns={COLUMNS}
      getRowKey={(teacher) => teacher.email}
      emptyMessage="There are no existing teachers yet."
      addLabel="Add Teacher"
      addTo="/teachers/new"
    />
  );
}
