import { useLocation } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import PageHeader from './PageHeader.jsx';
import Button from './Button.jsx';
import Alert from './Alert.jsx';
import AsyncContent from './AsyncContent.jsx';
import DataTable from './DataTable.jsx';
import EmptyState from './EmptyState.jsx';

// Whole "list screen" in one place (Teachers and Classes both use it):
//  - loads rows with `fetcher`, shows loader / error + retry
//  - no rows -> big empty card with an add button
//  - rows -> header with "+ Add" button and the table
//  - shows the success message passed through router state after an add
export default function ListPage({ title, fetcher, columns, getRowKey, emptyMessage, addLabel, addTo }) {
  const { data: rows, isLoading, error, reload } = useFetch(fetcher);
  const flashMessage = useLocation().state?.flash;
  const hasRows = rows?.length > 0;

  return (
    <section className="stack">
      <PageHeader title={title} action={hasRows && <Button to={addTo}>+ {addLabel}</Button>} />
      {flashMessage && <Alert type="success">{flashMessage}</Alert>}

      <AsyncContent isLoading={isLoading} error={error} onRetry={reload}>
        {hasRows ? (
          <DataTable columns={columns} rows={rows} getRowKey={getRowKey} />
        ) : (
          <EmptyState message={emptyMessage} actionLabel={addLabel} actionTo={addTo} />
        )}
      </AsyncContent>
    </section>
  );
}
