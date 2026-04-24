import { BiCog, BiPlus } from "react-icons/bi";
import { useEditManager } from "utils/contexts/edit-manager";

import BookmarkEditModal from "./bookmark-form";
import GroupEditModal from "./group-form";
import ServiceEditModal from "./service-form";
import SettingsEditModal from "./settings-form";
import WidgetEditForm from "components/widgets/widget-edit-form";

export default function EditModeManager({ children }) {
  const {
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
    handleSaveService,
    handleDeleteService,
    handleSaveServiceGroup,
    handleDeleteServiceGroup,
    handleSaveBookmark,
    handleDeleteBookmark,
    handleSaveBookmarkGroup,
    handleDeleteBookmarkGroup,
    handleSaveWidget,
    handleDeleteWidget,
    handleSaveSettings,
    handleCloseAll,
    handleOpenSettings,
    handleAddGroup,
    handleAddWidget,
  } = useEditManager();

  return (
    <>
      {children}

      {isEditing && (
        <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleOpenSettings}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-theme-100 dark:bg-theme-800 shadow-lg hover:bg-theme-200 dark:hover:bg-theme-700 text-theme-700 dark:text-theme-300 font-medium transition-all"
          >
            <BiCog className="w-5 h-5" />
            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={handleAddWidget}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-theme-200 dark:bg-theme-700 shadow-lg hover:bg-theme-300 dark:hover:bg-theme-600 text-theme-700 dark:text-theme-200 font-medium transition-all"
          >
            <BiPlus className="w-5 h-5" />
            <span>Add Widget</span>
          </button>

          <button
            type="button"
            onClick={handleAddGroup}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-theme-500 text-white shadow-lg hover:bg-theme-600 font-medium transition-all"
          >
            <BiPlus className="w-5 h-5" />
            <span>Add Group</span>
          </button>
        </div>
      )}

      {editingService && (
        <ServiceEditModal
          isOpen={!!editingService}
          onClose={() => {
            handleCloseAll();
          }}
          onSave={handleSaveService}
          onDelete={handleDeleteService}
          service={editingService.service}
          groupName={editingService.groupName}
        />
      )}

      {editingServiceGroup && (
        <GroupEditModal
          isOpen={!!editingServiceGroup}
          onClose={() => {
            handleCloseAll();
          }}
          onSave={handleSaveServiceGroup}
          onDelete={handleDeleteServiceGroup}
          group={editingServiceGroup.group}
          type={editingServiceGroup.type}
        />
      )}

      {editingBookmark && (
        <BookmarkEditModal
          isOpen={!!editingBookmark}
          onClose={() => {
            handleCloseAll();
          }}
          onSave={handleSaveBookmark}
          onDelete={handleDeleteBookmark}
          bookmark={editingBookmark.bookmark}
        />
      )}

      {editingBookmarkGroup && (
        <GroupEditModal
          isOpen={!!editingBookmarkGroup}
          onClose={() => handleCloseAll()}
          onSave={handleSaveBookmarkGroup}
          onDelete={handleDeleteBookmarkGroup}
          group={editingBookmarkGroup.group}
          type={editingBookmarkGroup.type}
        />
      )}

      {editingWidget && (
        <WidgetEditForm
          isOpen={!!editingWidget}
          onClose={() => handleCloseAll()}
          onSave={handleSaveWidget}
          onDelete={handleDeleteWidget}
          widget={editingWidget.widget}
        />
      )}

      {showSettings && (
        <SettingsEditModal
          isOpen={showSettings}
          onClose={() => handleCloseAll()}
          onSave={handleSaveSettings}
          settings={settings}
        />
      )}
    </>
  );
}
