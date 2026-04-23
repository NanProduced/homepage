import classNames from "classnames";
import { useContext } from "react";
import { BiPlus } from "react-icons/bi";
import { SettingsContext } from "utils/contexts/settings";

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

  const handleDrop = (draggedItem, dropIndex, listId) => {
    if (listId !== groupName) {
      onReorder?.({
        fromGroup: draggedItem.listId,
        toGroup: groupName,
        fromIndex: draggedItem.index,
        toIndex: dropIndex,
        item: draggedItem,
      });
    } else if (draggedItem.index !== dropIndex) {
      onReorder?.({
        fromGroup: groupName,
        toGroup: groupName,
        fromIndex: draggedItem.index,
        toIndex: dropIndex,
        item: draggedItem,
      });
    }
  };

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
