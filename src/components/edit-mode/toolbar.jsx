import classNames from "classnames";
import { useTranslation } from "next-i18next";
import { useContext } from "react";
import { BiEdit, BiSave, BiUndo, BiRedo, BiReset, BiX } from "react-icons/bi";
import { SettingsContext } from "utils/contexts/settings";
import { useEditMode } from "utils/contexts/edit-mode";

export default function EditModeToolbar() {
  const { t } = useTranslation();
  const { settings } = useContext(SettingsContext);
  const {
    isEditModeEnabled,
    isEditing,
    toggleEditMode,
    save,
    undo,
    redo,
    reset,
    hasUnsavedChanges,
    canUndo,
    canRedo,
  } = useEditMode();

  if (!isEditModeEnabled) {
    return null;
  }

  const handleSave = async () => {
    try {
      await save();
      window.location.reload();
    } catch (error) {
      console.error("Failed to save:", error);
      alert(t("Failed to save changes. Please check console for details."));
    }
  };

  return (
    <div
      className={classNames(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        settings.cardBlur !== undefined && "backdrop-blur-md",
        isEditing
          ? "bg-theme-100/90 dark:bg-theme-900/90 shadow-lg"
          : "bg-transparent"
      )}
    >
      <div className="container mx-auto px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={toggleEditMode}
              className={classNames(
                "flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all",
                isEditing
                  ? "bg-theme-500 text-white shadow-md"
                  : "bg-theme-100/50 dark:bg-white/5 text-theme-700 dark:text-theme-200 hover:bg-theme-200/50 dark:hover:bg-white/10"
              )}
            >
              {isEditing ? <BiX className="w-5 h-5" /> : <BiEdit className="w-5 h-5" />}
              <span>{isEditing ? t("Exit Edit Mode") : t("Edit Mode")}</span>
            </button>

            {isEditing && hasUnsavedChanges && (
              <span className="text-theme-500 dark:text-theme-400 text-sm font-medium animate-pulse">
                ● {t("Unsaved changes")}
              </span>
            )}
          </div>

          {isEditing && (
            <div className="flex items-center gap-2">
              <button
                onClick={undo}
                disabled={!canUndo}
                className={classNames(
                  "flex items-center gap-1 px-3 py-2 rounded-md font-medium transition-all",
                  canUndo
                    ? "text-theme-700 dark:text-theme-200 hover:bg-theme-200/50 dark:hover:bg-white/10"
                    : "text-theme-400 dark:text-theme-500 cursor-not-allowed opacity-50"
                )}
                title={t("Undo")}
              >
                <BiUndo className="w-5 h-5" />
                <span className="hidden sm:inline">{t("Undo")}</span>
              </button>

              <button
                onClick={redo}
                disabled={!canRedo}
                className={classNames(
                  "flex items-center gap-1 px-3 py-2 rounded-md font-medium transition-all",
                  canRedo
                    ? "text-theme-700 dark:text-theme-200 hover:bg-theme-200/50 dark:hover:bg-white/10"
                    : "text-theme-400 dark:text-theme-500 cursor-not-allowed opacity-50"
                )}
                title={t("Redo")}
              >
                <BiRedo className="w-5 h-5" />
                <span className="hidden sm:inline">{t("Redo")}</span>
              </button>

              <button
                onClick={reset}
                disabled={!hasUnsavedChanges}
                className={classNames(
                  "flex items-center gap-1 px-3 py-2 rounded-md font-medium transition-all",
                  hasUnsavedChanges
                    ? "text-theme-700 dark:text-theme-200 hover:bg-theme-200/50 dark:hover:bg-white/10"
                    : "text-theme-400 dark:text-theme-500 cursor-not-allowed opacity-50"
                )}
                title={t("Reset")}
              >
                <BiReset className="w-5 h-5" />
                <span className="hidden sm:inline">{t("Reset")}</span>
              </button>

              <button
                onClick={handleSave}
                disabled={!hasUnsavedChanges}
                className={classNames(
                  "flex items-center gap-1 px-4 py-2 rounded-md font-medium transition-all",
                  hasUnsavedChanges
                    ? "bg-green-500 text-white hover:bg-green-600 shadow-md"
                    : "bg-theme-200/50 dark:bg-white/5 text-theme-400 dark:text-theme-500 cursor-not-allowed"
                )}
              >
                <BiSave className="w-5 h-5" />
                <span>{t("Save")}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
