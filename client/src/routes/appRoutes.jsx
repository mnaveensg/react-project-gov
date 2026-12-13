import { lazy } from 'react';

export const Layout = lazy(() => import('../components/Layout.jsx'));

export const APP_ROUTES = [
  { index: true, redirectTo: '/classes' },
  {
    path: '/teachers',
    element: lazy(() => import('../pages/TeacherListPage.jsx')),
  },
  {
    path: '/teachers/new',
    element: lazy(() => import('../pages/AddTeacherPage.jsx')),
  },
  {
    path: '/classes',
    element: lazy(() => import('../pages/ClassListPage.jsx')),
  },
  {
    path: '/classes/new',
    element: lazy(() => import('../pages/AddClassPage.jsx')),
  },
  { path: '*', redirectTo: '/classes' },
];
