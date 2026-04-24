import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useEditMode } from "utils/contexts/edit-mode";
import { useDragDrop } from "utils/contexts/drag-drop";

export const EditManagerContext = createContext();

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function EditManagerContent({ children }) {
  const {
    isEditing,
    services,
    updateServices,
    bookmarks,
    updateBookmarks,
    widgets,
    updateWidgets,
    settings,
    updateSettings,
  } = useEditMode();

  const {
    draggedItem,
    dragOverIndex,
    dragOverListId,
    isDragging,
    clearDragState,
  } = useDragDrop();

  const wasDraggingRef = useRef(false);
  const hasHandledDragRef = useRef(false);

  const [editingService, setEditingService] = useState(null);
  const [editingServiceGroup, setEditingServiceGroup] = useState(null);
  const [editingBookmark, setEditingBookmark] = useState(null);
  const [editingBookmarkGroup, setEditingBookmarkGroup] = useState(null);
  const [editingWidget, setEditingWidget] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [addingServiceToGroup, setAddingServiceToGroup] = useState(null);
  const [addingBookmarkToGroup, setAddingBookmarkToGroup] = useState(null);
  const [addingGroup, setAddingGroup] = useState(null);

  useEffect(() => {
    if (wasDraggingRef.current && !isDragging) {
      if (!hasHandledDragRef.current && draggedItem && dragOverIndex !== null && dragOverListId) {
        hasHandledDragRef.current = true;
        const fromGroup = draggedItem.listId;
        const toGroup = dragOverListId;
        const fromIndex = draggedItem.index;
        const toIndex = dragOverIndex;

        if (fromGroup === "widgets" && toGroup === "widgets") {
          if (fromIndex !== toIndex) {
            handleReorderWidgetInternal(fromIndex, toIndex);
          }
        } else if (fromGroup === toGroup) {
          if (fromIndex !== toIndex) {
            handleReorderServiceInternal(fromGroup, toGroup, fromIndex, toIndex);
          }
        } else {
          handleReorderServiceInternal(fromGroup, toGroup, fromIndex, toIndex);
        }
      }
      clearDragState();
    }
    if (isDragging) {
      hasHandledDragRef.current = false;
    }
    wasDraggingRef.current = isDragging;
  }, [isDragging, draggedItem, dragOverIndex, dragOverListId]);

  const handleReorderServiceInternal = useCallback(
    (fromGroup, toGroup, fromIndex, toIndex) => {
      const newServices = deepClone(services);

      const fromGroupIndex = newServices.findIndex((g) => g.name === fromGroup);
      const toGroupIndex = newServices.findIndex((g) => g.name === toGroup);

      if (fromGroupIndex !== -1 && toGroupIndex !== -1) {
        const [movedService] = newServices[fromGroupIndex].services.splice(fromIndex, 1);

        let actualToIndex = toIndex;
        if (fromGroupIndex === toGroupIndex && fromIndex < toIndex) {
          actualToIndex = toIndex - 1;
        }

        newServices[toGroupIndex].services.splice(actualToIndex, 0, movedService);
        updateServices(newServices);
      }
    },
    [services, updateServices]
  );

  const handleReorderWidgetInternal = useCallback(
    (fromIndex, toIndex) => {
      const newWidgets = deepClone(widgets);
      const [movedWidget] = newWidgets.splice(fromIndex, 1);
      
      let actualToIndex = toIndex;
      if (fromIndex < toIndex) {
        actualToIndex = toIndex - 1;
      }
      
      newWidgets.splice(actualToIndex, 0, movedWidget);
      updateWidgets(newWidgets);
    },
    [widgets, updateWidgets]
  );

  const handleEditService = useCallback((service, groupName) => {
    setEditingService({ service, groupName });
  }, []);

  const handleSaveService = useCallback(
    (updatedService) => {
      const newServices = deepClone(services);
      const groupIndex = newServices.findIndex((g) => g.name === editingService.groupName);

      if (groupIndex !== -1) {
        if (editingService.service) {
          const serviceIndex = newServices[groupIndex].services.findIndex(
            (s) => s.name === editingService.service.name
          );
          if (serviceIndex !== -1) {
            newServices[groupIndex].services[serviceIndex] = {
              ...newServices[groupIndex].services[serviceIndex],
              ...updatedService,
            };
          }
        } else {
          newServices[groupIndex].services.push({
            ...updatedService,
            widgets: [],
            weight: updatedService.weight || (newServices[groupIndex].services.length + 1) * 100,
          });
        }
        updateServices(newServices);
      }
      setEditingService(null);
      setAddingServiceToGroup(null);
    },
    [services, editingService, updateServices]
  );

  const handleDeleteService = useCallback(
    (service, groupName) => {
      const newServices = deepClone(services);
      const groupIndex = newServices.findIndex((g) => g.name === groupName);

      if (groupIndex !== -1) {
        newServices[groupIndex].services = newServices[groupIndex].services.filter(
          (s) => s.name !== service.name
        );
        updateServices(newServices);
      }
      setEditingService(null);
    },
    [services, updateServices]
  );

  const handleEditServiceGroup = useCallback((group) => {
    setEditingServiceGroup({ group, type: "services" });
  }, []);

  const handleSaveServiceGroup = useCallback(
    (data) => {
      const newServices = deepClone(services);
      const groupIndex = newServices.findIndex((g) => g.name === data.originalName);

      if (groupIndex !== -1) {
        newServices[groupIndex] = {
          ...newServices[groupIndex],
          name: data.name,
        };

        if (data.layout) {
          const newSettings = deepClone(settings);
          newSettings.layout = newSettings.layout || {};
          newSettings.layout[data.name] = data.layout;
          updateSettings(newSettings);
        }

        updateServices(newServices);
      } else if (addingGroup) {
        newServices.push({
          name: data.name,
          services: [],
          groups: [],
        });

        if (data.layout) {
          const newSettings = deepClone(settings);
          newSettings.layout = newSettings.layout || {};
          newSettings.layout[data.name] = data.layout;
          updateSettings(newSettings);
        }

        updateServices(newServices);
      }

      setEditingServiceGroup(null);
      setAddingGroup(null);
    },
    [services, settings, addingGroup, updateServices, updateSettings]
  );

  const handleDeleteServiceGroup = useCallback(
    (group) => {
      const newServices = services.filter((g) => g.name !== group.name);
      updateServices(newServices);
      setEditingServiceGroup(null);
    },
    [services, updateServices]
  );

  const handleAddService = useCallback((groupName) => {
    setAddingServiceToGroup(groupName);
    setEditingService({ service: null, groupName });
  }, []);

  const handleAddGroup = useCallback(() => {
    setAddingGroup(true);
    setEditingServiceGroup({ group: null, type: "services" });
  }, []);

  const handleEditBookmark = useCallback((bookmark) => {
    setEditingBookmark({ bookmark });
  }, []);

  const handleSaveBookmark = useCallback(
    (updatedBookmark) => {
      const newBookmarks = deepClone(bookmarks);

      if (editingBookmark?.bookmark) {
        for (let i = 0; i < newBookmarks.length; i++) {
          const bookmarkIndex = newBookmarks[i].bookmarks.findIndex(
            (b) => b.name === editingBookmark.bookmark.name
          );
          if (bookmarkIndex !== -1) {
            newBookmarks[i].bookmarks[bookmarkIndex] = {
              ...newBookmarks[i].bookmarks[bookmarkIndex],
              ...updatedBookmark,
            };
            break;
          }
        }
      } else if (addingBookmarkToGroup) {
        const groupIndex = newBookmarks.findIndex((g) => g.name === addingBookmarkToGroup);
        if (groupIndex !== -1) {
          newBookmarks[groupIndex].bookmarks.push(updatedBookmark);
        }
      }

      updateBookmarks(newBookmarks);
      setEditingBookmark(null);
      setAddingBookmarkToGroup(null);
    },
    [bookmarks, editingBookmark, addingBookmarkToGroup, updateBookmarks]
  );

  const handleDeleteBookmark = useCallback(
    (bookmark) => {
      const newBookmarks = deepClone(bookmarks);
      for (let i = 0; i < newBookmarks.length; i++) {
        newBookmarks[i].bookmarks = newBookmarks[i].bookmarks.filter((b) => b.name !== bookmark.name);
      }
      updateBookmarks(newBookmarks);
      setEditingBookmark(null);
    },
    [bookmarks, updateBookmarks]
  );

  const handleEditBookmarkGroup = useCallback((group) => {
    setEditingBookmarkGroup({ group, type: "bookmarks" });
  }, []);

  const handleSaveBookmarkGroup = useCallback(
    (data) => {
      const newBookmarks = deepClone(bookmarks);
      const groupIndex = newBookmarks.findIndex((g) => g.name === data.originalName);

      if (groupIndex !== -1) {
        newBookmarks[groupIndex] = {
          ...newBookmarks[groupIndex],
          name: data.name,
        };

        if (data.layout) {
          const newSettings = deepClone(settings);
          newSettings.layout = newSettings.layout || {};
          newSettings.layout[data.name] = data.layout;
          updateSettings(newSettings);
        }

        updateBookmarks(newBookmarks);
      }

      setEditingBookmarkGroup(null);
    },
    [bookmarks, settings, updateBookmarks, updateSettings]
  );

  const handleDeleteBookmarkGroup = useCallback(
    (group) => {
      const newBookmarks = bookmarks.filter((g) => g.name !== group.name);
      updateBookmarks(newBookmarks);
      setEditingBookmarkGroup(null);
    },
    [bookmarks, updateBookmarks]
  );

  const handleAddBookmark = useCallback((groupName) => {
    setAddingBookmarkToGroup(groupName);
    setEditingBookmark({ bookmark: null });
  }, []);

  const handleEditWidget = useCallback((widget, index) => {
    setEditingWidget({ widget, index });
  }, []);

  const handleSaveWidget = useCallback(
    (updatedWidget) => {
      const newWidgets = deepClone(widgets);

      if (editingWidget?.widget) {
        const widgetIndex = newWidgets.findIndex((w, i) => i === editingWidget.index);
        if (widgetIndex !== -1) {
          newWidgets[widgetIndex] = updatedWidget;
        }
      } else {
        newWidgets.push(updatedWidget);
      }

      updateWidgets(newWidgets);
      setEditingWidget(null);
    },
    [widgets, editingWidget, updateWidgets]
  );

  const handleDeleteWidget = useCallback(
    (widget, index) => {
      const newWidgets = widgets.filter((w, i) => i !== index);
      updateWidgets(newWidgets);
      setEditingWidget(null);
    },
    [widgets, updateWidgets]
  );

  const handleAddWidget = useCallback(() => {
    setEditingWidget({ widget: null, index: null });
  }, []);

  const handleOpenSettings = useCallback(() => {
    setShowSettings(true);
  }, []);

  const handleSaveSettings = useCallback(
    (newSettings) => {
      updateSettings(newSettings);
      setShowSettings(false);
    },
    [updateSettings]
  );

  const handleCloseAll = useCallback(() => {
    setEditingService(null);
    setEditingServiceGroup(null);
    setEditingBookmark(null);
    setEditingBookmarkGroup(null);
    setEditingWidget(null);
    setShowSettings(false);
    setAddingServiceToGroup(null);
    setAddingBookmarkToGroup(null);
    setAddingGroup(null);
  }, []);

  const value = useMemo(
    () => ({
      isEditing,
      editingService,
      editingServiceGroup,
      editingBookmark,
      editingBookmarkGroup,
      editingWidget,
      showSettings,
      addingServiceToGroup,
      addingBookmarkToGroup,
      addingGroup,
      settings,
      widgets,
      handleEditService,
      handleSaveService,
      handleDeleteService,
      handleEditServiceGroup,
      handleSaveServiceGroup,
      handleDeleteServiceGroup,
      handleAddService,
      handleAddGroup,
      handleEditBookmark,
      handleSaveBookmark,
      handleDeleteBookmark,
      handleEditBookmarkGroup,
      handleSaveBookmarkGroup,
      handleDeleteBookmarkGroup,
      handleAddBookmark,
      handleEditWidget,
      handleSaveWidget,
      handleDeleteWidget,
      handleAddWidget,
      handleOpenSettings,
      handleSaveSettings,
      handleCloseAll,
    }),
    [
      isEditing,
      editingService,
      editingServiceGroup,
      editingBookmark,
      editingBookmarkGroup,
      editingWidget,
      showSettings,
      addingServiceToGroup,
      addingBookmarkToGroup,
      addingGroup,
      settings,
      widgets,
      handleEditService,
      handleSaveService,
      handleDeleteService,
      handleEditServiceGroup,
      handleSaveServiceGroup,
      handleDeleteServiceGroup,
      handleAddService,
      handleAddGroup,
      handleEditBookmark,
      handleSaveBookmark,
      handleDeleteBookmark,
      handleEditBookmarkGroup,
      handleSaveBookmarkGroup,
      handleDeleteBookmarkGroup,
      handleAddBookmark,
      handleEditWidget,
      handleSaveWidget,
      handleDeleteWidget,
      handleAddWidget,
      handleOpenSettings,
      handleSaveSettings,
      handleCloseAll,
    ]
  );

  return (
    <EditManagerContext.Provider value={value}>
      {children}
    </EditManagerContext.Provider>
  );
}

export function EditManagerProvider({ children }) {
  return (
    <EditManagerContent>
      {children}
    </EditManagerContent>
  );
}

export function useEditManager() {
  const context = useContext(EditManagerContext);
  if (!context) {
    throw new Error("useEditManager must be used within an EditManagerProvider");
  }
  return context;
}
