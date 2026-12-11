import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import TeacherListPage from './pages/TeacherListPage.jsx';
import AddTeacherPage from './pages/AddTeacherPage.jsx';
import ClassListPage from './pages/ClassListPage.jsx';
import AddClassPage from './pages/AddClassPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/classes" replace />} />
        <Route path="/teachers" element={<TeacherListPage />} />
        <Route path="/teachers/new" element={<AddTeacherPage />} />
        <Route path="/classes" element={<ClassListPage />} />
        <Route path="/classes/new" element={<AddClassPage />} />
        <Route path="*" element={<Navigate to="/classes" replace />} />
      </Route>
    </Routes>
  );
}
