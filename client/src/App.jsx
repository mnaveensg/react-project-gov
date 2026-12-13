import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Loader from './components/Loader.jsx';
import { APP_ROUTES, Layout } from './routes/appRoutes.jsx';

export default function App() {
  return (
    <Suspense fallback={<div className="page"><Loader label="Loading page..." /></div>}>
      <Routes>
        <Route element={<Layout />}>
          {APP_ROUTES.map((route) => {
            const RouteElement = route.element;

            const element = route.redirectTo ? (
              <Navigate to={route.redirectTo} replace />
            ) : (
              <RouteElement />
            );

            return route.index ? (
              <Route key="index" index element={element} />
            ) : (
              <Route key={route.path} path={route.path} element={element} />
            );
          })}
        </Route>
      </Routes>
    </Suspense>
  );
}
