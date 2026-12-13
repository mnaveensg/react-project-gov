# 04 - Frontend

React 19 + Vite + React Router. Plain CSS (one file), no UI library, so there's very little to learn before touching it.

## Files

```text
client/src/
├── main.jsx                 mounts <App /> inside BrowserRouter
├── App.jsx                  renders layout and loops through route configuration
├── routes/appRoutes.jsx     paths, redirects and lazy page imports
├── api/
│   ├── httpClient.js        the only place that calls fetch()
│   ├── teacherApi.js        getTeachers, createTeacher
│   └── classApi.js          getClasses, createClass
├── hooks/
│   ├── useFetch.js          load data on mount (loading / error / reload)
│   └── useForm.js           form values, validation, submit state
├── components/              reusable UI pieces (below)
├── pages/                   one file per screen
├── constants/schoolOptions.js  subject and class level dropdown values (from the design doc)
├── utils/validators.js      form rules (same as the server) + phone number formatting
└── styles/index.css         all styles + responsive rules
```

The UI follows the Figma screens: "School Portal" top bar with Classes / Teachers tabs, an empty state card with an add button, a filled table with a `#` column, and add forms with a Back button and error messages under the fields.

## Screens

| Route            | Page              | What it does                               |
| ---------------- | ----------------- | ------------------------------------------ |
| `/classes`       | ClassListPage     | Empty state, or table: #, Class Level, Class Name, Form Teacher |
| `/classes/new`   | AddClassPage      | Class Level dropdown (Primary 1-6), Class Name, Form Teacher dropdown. If there are no teachers the dropdown is disabled and shows "No existing teachers. Add a teacher" |
| `/teachers`      | TeacherListPage   | Empty state, or table: #, Name, Subject, Email, Work Contact |
| `/teachers/new`  | AddTeacherPage    | Name, Subject dropdown, Email Address, Work Contact Number |

`/` and unknown URLs redirect to `/classes`.

The subject and level dropdowns are limited in the UI only. The API accepts any text for them, since the assignment spec doesn't restrict the values.

## Reusable components

| Component      | Use it for                                                       |
| -------------- | ---------------------------------------------------------------- |
| `Layout`       | Top bar + navigation + page area                                 |
| `PageHeader`   | Page title with an optional action button                        |
| `Button`       | `variant="primary" \| "secondary"`, `isLoading`, or `to="/path"` to act as a link |
| `TextField`    | Label + input + error message (accessible ids wired automatically) |
| `SelectField`  | Same as TextField but a dropdown, takes `options=[{value,label}]`, optional `hint` (disabled when no options) |
| `DataTable`    | Table from `columns` + `rows`, turns into cards on phones        |
| `EmptyState`   | Big empty card with a message and an add button                  |
| `ListPage`     | Whole list screen: loading, error, empty state, header + table. Teachers and Classes pages are just config for this |
| `Alert`        | `type="error" \| "success" \| "info"`                            |
| `Loader`       | Spinner with text                                                |
| `AsyncContent` | Wraps content: spinner while loading, error + retry, else children |

Example, adding a new list page is only config:

```jsx
const COLUMNS = [{ key: 'name', header: 'Name' }];

<ListPage
  title="Subjects"
  fetcher={getSubjects}
  columns={COLUMNS}
  getRowKey={(row) => row.id}
  emptyMessage="There are no existing subjects yet."
  addLabel="Add Subject"
  addTo="/subjects/new"
/>
```

## Hooks

**`useFetch(fetcher)`** returns `{ data, isLoading, error, reload }`. It cancels the request when the page is left, so no "setState on unmounted component" or stale responses. `fetcher` has to be a stable function (defined outside the component), that's why the api functions are module level.

**`useForm({ initialValues, validate, onSubmit })`** returns `values, errors, submitError, isSubmitting, handleChange, handleSubmit`.

- clears a field's error as soon as the user edits it
- blocks double submits
- shows the server's error message (e.g. "This teacher is already the form teacher of another class") on top of the form

## Responsive design

- Mobile first sizes: inputs and buttons are at least 44px tall (easy to tap), input text is 16px so iOS doesn't zoom.
- Layout is a centered container (max 1100px) that shrinks with the screen. Nav and page header wrap on narrow screens.
- Under 640px the table turns into stacked cards (each cell shows its column name from `data-label`), and form buttons become full width.
- Long emails wrap instead of pushing the page sideways.

## Accessibility bits

- Every input has a real `<label>`; errors are linked with `aria-describedby` and `aria-invalid`.
- Error alerts use `role="alert"`, loaders and info use `role="status"`.
- Visible focus outline for keyboard users.

## Config

`client/.env.dev` -> `VITE_API_BASE_URL`. Leave empty in dev (Vite proxy sends `/api` to port 4000, see `vite.config.js`). For a deployed build put the full API url, and set the server's `CORS_ORIGIN` to the website url.

## Build and test

```bash
npm run build   # output in client/dist
npm test        # validators
```

## Routing and lazy loading

`routes/appRoutes.jsx` stores route paths, redirect paths and `React.lazy()` page imports. `App.jsx` maps that configuration into reusable `<Route>` entries inside the shared layout. This keeps route definitions in one place and loads page bundles only when the route is visited. `<Suspense>` displays the shared `Loader` while a layout or page chunk loads.
