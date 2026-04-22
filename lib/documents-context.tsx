import React, { createContext, useContext, useReducer, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { INITIAL_DOCUMENTS, CATEGORIES, type Document, type CategoryId } from "./documents-data";

const STORAGE_KEY = "document_classifications";

interface DocumentsState {
  documents: Document[];
  isLoaded: boolean;
}

type Action =
  | { type: "SET_DOCUMENTS"; payload: Document[] }
  | { type: "CLASSIFY_DOCUMENT"; payload: { id: string; category: string | null } }
  | { type: "LOADED" };

function documentsReducer(state: DocumentsState, action: Action): DocumentsState {
  switch (action.type) {
    case "SET_DOCUMENTS":
      return { ...state, documents: action.payload };
    case "CLASSIFY_DOCUMENT":
      return {
        ...state,
        documents: state.documents.map((doc) =>
          doc.id === action.payload.id
            ? { ...doc, category: action.payload.category }
            : doc
        ),
      };
    case "LOADED":
      return { ...state, isLoaded: true };
    default:
      return state;
  }
}

interface DocumentsContextType {
  documents: Document[];
  isLoaded: boolean;
  classifyDocument: (id: string, category: string | null) => void;
  getDocumentsByCategory: (categoryId: string | null) => Document[];
  getStats: () => {
    total: number;
    classified: number;
    unclassified: number;
    byCategory: Record<string, number>;
  };
}

const DocumentsContext = createContext<DocumentsContextType | undefined>(undefined);

export function DocumentsProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(documentsReducer, {
    documents: INITIAL_DOCUMENTS,
    isLoaded: false,
  });

  // Load saved classifications from AsyncStorage
  useEffect(() => {
    const loadClassifications = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const classifications: Record<string, string | null> = JSON.parse(saved);
          const updatedDocs = INITIAL_DOCUMENTS.map((doc) => ({
            ...doc,
            category: classifications[doc.id] !== undefined ? classifications[doc.id] : doc.category,
          }));
          dispatch({ type: "SET_DOCUMENTS", payload: updatedDocs });
        }
      } catch (error) {
        console.error("Failed to load classifications:", error);
      }
      dispatch({ type: "LOADED" });
    };
    loadClassifications();
  }, []);

  // Save classifications whenever documents change
  useEffect(() => {
    if (!state.isLoaded) return;
    const classifications: Record<string, string | null> = {};
    state.documents.forEach((doc) => {
      classifications[doc.id] = doc.category;
    });
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(classifications)).catch(console.error);
  }, [state.documents, state.isLoaded]);

  const classifyDocument = useCallback((id: string, category: string | null) => {
    dispatch({ type: "CLASSIFY_DOCUMENT", payload: { id, category } });
  }, []);

  const getDocumentsByCategory = useCallback(
    (categoryId: string | null) => {
      if (categoryId === null) {
        return state.documents.filter((doc) => doc.category === null);
      }
      if (categoryId === "all") {
        return state.documents;
      }
      return state.documents.filter((doc) => doc.category === categoryId);
    },
    [state.documents]
  );

  const getStats = useCallback(() => {
    const total = state.documents.length;
    const classified = state.documents.filter((doc) => doc.category !== null).length;
    const unclassified = total - classified;
    const byCategory: Record<string, number> = {};
    CATEGORIES.forEach((cat) => {
      byCategory[cat.id] = state.documents.filter((doc) => doc.category === cat.id).length;
    });
    return { total, classified, unclassified, byCategory };
  }, [state.documents]);

  return (
    <DocumentsContext.Provider
      value={{
        documents: state.documents,
        isLoaded: state.isLoaded,
        classifyDocument,
        getDocumentsByCategory,
        getStats,
      }}
    >
      {children}
    </DocumentsContext.Provider>
  );
}

export function useDocuments() {
  const context = useContext(DocumentsContext);
  if (!context) {
    throw new Error("useDocuments must be used within a DocumentsProvider");
  }
  return context;
}
