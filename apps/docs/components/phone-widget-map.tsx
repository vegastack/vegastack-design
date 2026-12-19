import { getPhoneWidgets } from "@/lib/contracts";

/**
 * The phone's `lib/ds` map (Phone › Widgets): each web part and its phone widgets, then the parts
 * whose twin is planned, read from `component-contracts.json` at build time.
 */
export function PhoneWidgetMap() {
  const { rows, planned } = getPhoneWidgets();
  return (
    <>
      {rows.length === 0 ? (
        <p>No phone twins are built yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Web part</th>
              <th>Phone widget</th>
              <th>File</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.name}:${row.widget}`}>
                <td>
                  <a href={row.docsSlug}>{row.title}</a>
                </td>
                <td>
                  <code>{row.widget}</code>
                </td>
                <td>
                  <code>{row.file}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {planned.length > 0 ? (
        <p>
          Planned, not built yet ({planned.length}): {planned.join(", ")}.
        </p>
      ) : null}
    </>
  );
}
