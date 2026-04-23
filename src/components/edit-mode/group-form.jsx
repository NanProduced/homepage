import { useTranslation } from "next-i18next";
import { useState } from "react";

import EditModal from "./modal";

export default function GroupEditModal({ isOpen, onClose, onSave, onDelete, group, type = "services" }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: group?.name || "",
    icon: group?.icon || "",
    style: group?.style || "",
    columns: group?.columns || undefined,
    header: group?.header ?? true,
    initiallyCollapsed: group?.initiallyCollapsed ?? false,
    tab: group?.tab || "",
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    const layoutData = {};
    if (formData.icon) layoutData.icon = formData.icon;
    if (formData.style) layoutData.style = formData.style;
    if (formData.columns) layoutData.columns = formData.columns;
    if (formData.header === false) layoutData.header = false;
    if (formData.initiallyCollapsed) layoutData.initiallyCollapsed = true;
    if (formData.tab) layoutData.tab = formData.tab;

    onSave?.({
      name: formData.name,
      originalName: group?.name,
      layout: Object.keys(layoutData).length > 0 ? layoutData : undefined,
      type,
    });
  };

  const handleDelete = () => {
    onDelete?.(group);
  };

  return (
    <EditModal
      isOpen={isOpen}
      onClose={onClose}
      onSave={handleSave}
      onDelete={handleDelete}
      title={
        group
          ? type === "services"
            ? t("Edit Service Group")
            : t("Edit Bookmark Group")
          : type === "services"
          ? t("Add Service Group")
          : t("Add Bookmark Group")
      }
      showDelete={!!group}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
            {t("Group Name")} *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleChange("name", e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
            placeholder={t("Enter group name")}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
            {t("Group Icon")}
          </label>
          <input
            type="text"
            value={formData.icon}
            onChange={(e) => handleChange("icon", e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
            placeholder={t("e.g., ./my-icon.png or homepage")}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
            {t("Layout Style")}
          </label>
          <select
            value={formData.style || ""}
            onChange={(e) => handleChange("style", e.target.value || undefined)}
            className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
          >
            <option value="">{t("Default (Grid)")}</option>
            <option value="row">{t("Row")}</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
            {t("Columns")}
          </label>
          <select
            value={formData.columns || ""}
            onChange={(e) =>
              handleChange("columns", e.target.value ? parseInt(e.target.value) : undefined)
            }
            className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
          >
            <option value="">{t("Default")}</option>
            <option value="2">2 {t("Columns")}</option>
            <option value="3">3 {t("Columns")}</option>
            <option value="4">4 {t("Columns")}</option>
            <option value="5">5 {t("Columns")}</option>
            <option value="6">6 {t("Columns")}</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
            {t("Tab")}
          </label>
          <input
            type="text"
            value={formData.tab}
            onChange={(e) => handleChange("tab", e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
            placeholder={t("e.g., Home, Work, Personal")}
          />
          <p className="text-xs text-theme-500 dark:text-theme-400 mt-1">
            {t("Groups with the same tab value will appear together")}
          </p>
        </div>

        <div className="space-y-3 pt-4 border-t border-theme-300 dark:border-theme-600">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="showHeader"
              checked={formData.header}
              onChange={(e) => handleChange("header", e.target.checked)}
              className="w-4 h-4 rounded border-theme-300 text-theme-600 focus:ring-theme-500"
            />
            <label htmlFor="showHeader" className="text-sm text-theme-700 dark:text-theme-300">
              {t("Show Group Header")}
            </label>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="initiallyCollapsed"
              checked={formData.initiallyCollapsed}
              onChange={(e) => handleChange("initiallyCollapsed", e.target.checked)}
              className="w-4 h-4 rounded border-theme-300 text-theme-600 focus:ring-theme-500"
            />
            <label htmlFor="initiallyCollapsed" className="text-sm text-theme-700 dark:text-theme-300">
              {t("Initially Collapsed")}
            </label>
          </div>
        </div>
      </div>
    </EditModal>
  );
}
