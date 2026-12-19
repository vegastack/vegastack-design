import { getPhoneWidgets } from "@/lib/contracts";

/**
 * The phone's `lib/ds` map (Phone › Widgets): each web part and its phone twin, read from
 * `component-contracts.json` at build time. Empty until the first twin is recorded.
 */
export function PhoneWidgetMap() {
  const rows = getPhoneWidgets();
  if (rows.length === 0) {
    return <p>No phone twins are recorded in the contract yet.</p>;
  }
  return (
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
          <tr key={row.name}>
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
  );
}
