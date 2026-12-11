import { getClasses } from '../api/classApi.js';
import ListPage from '../components/ListPage.jsx';

const COLUMNS = [
  { key: 'index', header: '#', render: (row, index) => index + 1 },
  { key: 'level', header: 'Class Level' },
  { key: 'name', header: 'Class Name' },
  { key: 'formTeacher', header: 'Form Teacher', render: (row) => row.formTeacher.name },
];

export default function ClassListPage() {
  return (
    <ListPage
      title="Classes"
      fetcher={getClasses}
      columns={COLUMNS}
      getRowKey={(row) => `${row.level}-${row.name}`}
      emptyMessage="There are no existing classes yet."
      addLabel="Add Class"
      addTo="/classes/new"
    />
  );
}
