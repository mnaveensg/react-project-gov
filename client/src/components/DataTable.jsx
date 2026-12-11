// Generic table used by both the teacher and class lists.
//   columns = [{ key: 'name', header: 'Name', render?: (row, index) => node }]
// On phones the CSS turns each row into a card and uses data-label to show the column name.
export default function DataTable({ columns, rows, getRowKey }) {
  return (
    <div className="card table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col">
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={getRowKey(row)}>
              {columns.map((column) => (
                <td key={column.key} data-label={column.header}>
                  {column.render ? column.render(row, index) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
