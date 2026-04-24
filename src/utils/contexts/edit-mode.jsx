import { createContext, useCallback, useContext, useMemo, useReducer, useState } from "react";

export const EditModeContext = createContext();

const EDIT_MODE_ENABLED = process.env.HOMEPAGE_EDIT_MODE === "true" || process.env.NEXT_PUBLIC_HOMEPAGE_EDIT_MODE === "true" || false;

const ACTION_TYPES = {
  TOGGLE_EDIT_MODE: "TOGGLE_EDIT_MODE",
  UPDATE_SERVICES: "UPDATE_SERVICES",
  UPDATE_BOOKMARKS: "UPDATE_BOOKMARKS",
  UPDATE_WIDGETS: "UPDATE_WIDGETS",
  UPDATE_SETTINGS: "UPDATE_SETTINGS",
  UNDO: "UNDO",
  REDO: "REDO",
  SAVE: "SAVE",
  RESET: "RESET",
  PUSH_HISTORY: "PUSH_HISTORY",
};

function editModeReducer(state, action) {
  switch (action.type) {
    case ACTION_TYPES.TOGGLE_EDIT_MODE:
      return { ...state, isEditing: !state.isEditing };
    case ACTION_TYPES.UPDATE_SERVICES:
      return { ...state, services: action.payload };
    case ACTION_TYPES.UPDATE_BOOKMARKS:
      return { ...state, bookmarks: action.payload };
    case ACTION_TYPES.UPDATE_WIDGETS:
      return { ...state, widgets: action.payload };
    case ACTION_TYPES.UPDATE_SETTINGS:
      return { ...state, settings: action.payload };
    case ACTION_TYPES.PUSH_HISTORY:
      const newHistory = [...state.history.slice(0, state.historyIndex + 1), action.payload];
      return { ...state, history: newHistory, historyIndex: newHistory.length - 1 };
    case ACTION_TYPES.UNDO:
      if (state.historyIndex > 0) {
        const prevState = state.history[state.historyIndex - 1];
        return { ...state, ...prevState, historyIndex: state.historyIndex - 1 };
      }
      return state;
    case ACTION_TYPES.REDO:
      if (state.historyIndex < state.history.length - 1) {
        const nextState = state.history[state.historyIndex + 1];
        return { ...state, ...nextState, historyIndex: state.historyIndex + 1 };
      }
      return state;
    case ACTION_TYPES.RESET:
      return {
        ...state.history[0],
        isEditing: state.isEditing,
        history: state.history,
        historyIndex: 0,
      };
    default:
      return state;
  }
}

function createInitialState(initialServices, initialBookmarks, initialWidgets, initialSettings) {
  const initialState = {
    isEditing: false,
    services: initialServices || [],
    bookmarks: initialBookmarks || [],
    widgets: initialWidgets || [],
    settings: initialSettings || {},
    history: [
      {
        services: initialServices || [],
        bookmarks: initialBookmarks || [],
        widgets: initialWidgets || [],
        settings: initialSettings || {},
      },
    ],
    historyIndex: 0,
  };
  return initialState;
}

export function EditModeProvider({ children, initialServices, initialBookmarks, initialWidgets, initialSettings }) {
  const [isEditModeEnabled, setIsEditModeEnabled] = useState(EDIT_MODE_ENABLED);
  const [state, dispatch] = useReducer(
    editModeReducer,
    createInitialState(initialServices, initialBookmarks, initialWidgets, initialSettings)
  );

  const toggleEditMode = useCallback(() => {
    dispatch({ type: ACTION_TYPES.TOGGLE_EDIT_MODE });
  }, []);

  const updateServices = useCallback((newServices) => {
    const snapshot = {
      services: newServices,
      bookmarks: state.bookmarks,
      widgets: state.widgets,
      settings: state.settings,
    };
    dispatch({ type: ACTION_TYPES.PUSH_HISTORY, payload: snapshot });
    dispatch({ type: ACTION_TYPES.UPDATE_SERVICES, payload: newServices });
  }, [state.bookmarks, state.widgets, state.settings]);

  const updateBookmarks = useCallback((newBookmarks) => {
    const snapshot = {
      services: state.services,
      bookmarks: newBookmarks,
      widgets: state.widgets,
      settings: state.settings,
    };
    dispatch({ type: ACTION_TYPES.PUSH_HISTORY, payload: snapshot });
    dispatch({ type: ACTION_TYPES.UPDATE_BOOKMARKS, payload: newBookmarks });
  }, [state.services, state.widgets, state.settings]);

  const updateWidgets = useCallback((newWidgets) => {
    const snapshot = {
      services: state.services,
      bookmarks: state.bookmarks,
      widgets: newWidgets,
      settings: state.settings,
    };
    dispatch({ type: ACTION_TYPES.PUSH_HISTORY, payload: snapshot });
    dispatch({ type: ACTION_TYPES.UPDATE_WIDGETS, payload: newWidgets });
  }, [state.services, state.bookmarks, state.settings]);

  const updateSettings = useCallback((newSettings) => {
    const snapshot = {
      services: state.services,
      bookmarks: state.bookmarks,
      widgets: state.widgets,
      settings: newSettings,
    };
    dispatch({ type: ACTION_TYPES.PUSH_HISTORY, payload: snapshot });
    dispatch({ type: ACTION_TYPES.UPDATE_SETTINGS, payload: newSettings });
  }, [state.services, state.bookmarks, state.widgets]);

  const undo = useCallback(() => {
    dispatch({ type: ACTION_TYPES.UNDO });
  }, []);

  const redo = useCallback(() => {
    dispatch({ type: ACTION_TYPES.REDO });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: ACTION_TYPES.RESET });
  }, []);

  const hasUnsavedChanges = useMemo(() => {
    return state.historyIndex > 0;
  }, [state.historyIndex]);

  const canUndo = useMemo(() => {
    return state.historyIndex > 0;
  }, [state.historyIndex]);

  const canRedo = useMemo(() => {
    return state.historyIndex < state.history.length - 1;
  }, [state.historyIndex, state.history.length]);

  const save = useCallback(async () => {
    try {
      const response = await fetch("/api/config/edit/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          services: state.services,
          bookmarks: state.bookmarks,
          widgets: state.widgets,
          settings: state.settings,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save configuration");
      }

      const result = await response.json();
      if (result.success) {
        const newHistory = [
          {
            services: state.services,
            bookmarks: state.bookmarks,
            widgets: state.widgets,
            settings: state.settings,
          },
        ];
        dispatch({ type: ACTION_TYPES.RESET });
      }
      return result;
    } catch (error) {
      console.error("Error saving configuration:", error);
      throw error;
    }
  }, [state.services, state.bookmarks, state.widgets, state.settings]);

  const value = useMemo(
    () => ({
      isEditModeEnabled,
      setIsEditModeEnabled,
      isEditing: state.isEditing,
      toggleEditMode,
      services: state.services,
      updateServices,
      bookmarks: state.bookmarks,
      updateBookmarks,
      widgets: state.widgets,
      updateWidgets,
      settings: state.settings,
      updateSettings,
      undo,
      redo,
      reset,
      save,
      hasUnsavedChanges,
      canUndo,
      canRedo,
    }),
    [
      isEditModeEnabled,
      state.isEditing,
      state.services,
      state.bookmarks,
      state.widgets,
      state.settings,
      toggleEditMode,
      updateServices,
      updateBookmarks,
      updateWidgets,
      updateSettings,
      undo,
      redo,
      reset,
      save,
      hasUnsavedChanges,
      canUndo,
      canRedo,
    ]
  );

  return <EditModeContext.Provider value={value}>{children}</EditModeContext.Provider>;
}

export function useEditMode() {
  const context = useContext(EditModeContext);
  if (!context) {
    throw new Error("useEditMode must be used within an EditModeProvider");
  }
  return context;
}
