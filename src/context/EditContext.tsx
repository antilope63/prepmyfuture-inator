import { createContext, useContext, useState, ReactNode } from "react";

interface EditContextType {
  currentlyEditing: string | null;
  setCurrentlyEditing: (section: string | null) => void;
}

const EditContext = createContext<EditContextType | undefined>(undefined);

export function EditProvider({ children }: { children: ReactNode }) {
  const [currentlyEditing, setCurrentlyEditing] = useState<string | null>(null);

  return (
    <EditContext.Provider value={{ currentlyEditing, setCurrentlyEditing }}>
      {children}
    </EditContext.Provider>
  );
}

export function useEdit() {
  const context = useContext(EditContext);
  if (context === undefined) {
    throw new Error("useEdit must be used within an EditProvider");
  }
  return context;
}
