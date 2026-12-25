"use client";

import {
  createContext,
  useContext,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

type PatientPortalSearchContextValue = {
  searchQuery: string;
  setSearchQuery: Dispatch<SetStateAction<string>>;
};

const PatientPortalSearchContext =
  createContext<PatientPortalSearchContextValue | null>(null);

type PatientPortalSearchProviderProps = {
  searchQuery: string;
  setSearchQuery: Dispatch<SetStateAction<string>>;
  children: ReactNode;
};

export function PatientPortalSearchProvider({
  searchQuery,
  setSearchQuery,
  children,
}: PatientPortalSearchProviderProps) {
  return (
    <PatientPortalSearchContext.Provider
      value={{ searchQuery, setSearchQuery }}
    >
      {children}
    </PatientPortalSearchContext.Provider>
  );
}

export function usePatientPortalSearch() {
  const context = useContext(PatientPortalSearchContext);
  if (!context) {
    throw new Error(
      "usePatientPortalSearch must be used within PatientPortalSearchProvider.",
    );
  }
  return context;
}
