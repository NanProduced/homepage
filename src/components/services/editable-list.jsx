import classNames from "classnames";
import { useContext, useEffect, useRef } from "react";
import { BiPlus } from "react-icons/bi";
import { SettingsContext } from "utils/contexts/settings";
import { useDragDrop } from "utils/contexts/drag-drop";

import EditableServiceItem from "./editable-item";

export default function EditableServicesList({
  groupName,
  services,
  layout,
  useEqualHeights,
  onEdit,
  onDelete,
  onAdd,
  onReorder,
}) {
  const { settings } = useContext(SettingsContext);
  const { draggedItem, dragOverIndex, dragOverListId, isDragging, clearDragState } = useDragDrop();
  const wasDraggingRef = useRef(false);

  useEffect(() => {
    if (wasDraggingRef.current && !isDragging) {
      if (draggedItem && dragOverIndex !== null && dragOverListId) {
        const fromGroup = draggedItem.listId;
        const toGroup = dragOverListId;
        const fromIndex = draggedItem.index;
        const toIndex = dragOverIndex;

        if (fromGroup === toGroup) {
          if (fromIndex !== toIndex) {
            onReorder?.({
              fromGroup,
              toGroup,
              fromIndex,
              toIndex,
              item: draggedItem,
            });
          }
        } else {
          onReorder?.({
            fromGroup,
            toGroup,
            fromIndex,
            toIndex,
            item: draggedItem,
          });
        }
      }
      clearDragState();
    }
    wasDraggingRef.current = isDragging;
  }, [isDragging, draggedItem, dragOverIndex, dragOverListId, groupName, onReorder, clearDragState]);

  return (
    <ul
      className={classNames(
        "flex flex-wrap",
        layout?.style === "row" ? "flex-row" : "flex-col",
        layout?.columns && `grid gap-x-2`,
        layout?.style !== "row" && `sm:grid gap-2`
      )}
    >
      {services?.map((service, index) => (
        <EditableServiceItem
          key={service.name || `${groupName}-${index}`}
          service={service}
          groupName={groupName}
          useEqualHeights={useEqualHeights}
          onEdit={onEdit}
          onDelete={onDelete}
          listId={groupName}
          index={index}
        />
      ))}
      <li className="flex items-center justify-center p-4">
        <button
          type="button"
          onClick={() => onAdd?.(groupName)}
          className={classNames(
            "flex items-center gap-2 px-4 py-3 rounded-md font-medium transition-all border-2 border-dashed",
            settings.cardBlur !== undefined && "backdrop-blur-md",
            "border-theme-300 dark:border-theme-600",
            "text-theme-500 dark:text-theme-400",
            "hover:bg-theme-200/30 dark:hover:bg-white/5",
            "hover:border-theme-400 dark:hover:border-theme-500",
            "hover:text-theme-700 dark:hover:text-theme-200"
          )}
        >
          <BiPlus className="w-5 h-5" />
          <span>Add Service</span>
        </button>
      </li>
    </ul>
  );
}
