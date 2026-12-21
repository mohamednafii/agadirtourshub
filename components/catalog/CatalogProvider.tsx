"use client";

import { createContext, useContext, type ReactNode } from "react";
import { staticCatalog, type Catalog } from "@/lib/catalog";

const CatalogContext = createContext<Catalog>(staticCatalog);

/** Gives client components (menus, search, booking dialog) the catalogue loaded on the server. */
export function CatalogProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): Catalog {
  return useContext(CatalogContext);
}
