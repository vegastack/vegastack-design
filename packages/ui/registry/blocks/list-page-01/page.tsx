// @vegastack list-page-01@0.205.10 sha256-kb8USdWE7iBNz031yQ/x/PHr8M3eCGza9NguTY7Ozs4=

import { Plus } from "lucide-react";

import { CompanyList } from "./components/company-list";
import { ShellPage } from "@/components/ui/shell";
import { buttonVariants } from "@/components/ui/button";

/**
 * `list-page-01` — the list page reference: `CompanyList` — a `PageHeader` h1 with its create link,
 * the Mine | My reports tabs under the title — over a list whose toolbar holds the search, the Filters toggle and the Grid | List switch, and that filters, pages and switches between a table and a grid of the same records.
 *
 * Server-safe: the interactive half is the client leaf it imports. Replace the sample companies
 * with your API, and each href with your routes.
 *
 * @example
 * // app/companies/page.tsx, straight after `shadcn add @vegastack/list-page-01`
 * export { default } from "./page";
 */
export default function Page() {
  return (
    <ShellPage>
      <CompanyList
        actions={
          <a href="/companies/new" className={buttonVariants()}>
            <Plus />
            New company
          </a>
        }
      />
    </ShellPage>
  );
}
