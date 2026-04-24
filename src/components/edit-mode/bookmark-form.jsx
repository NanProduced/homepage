import { useTranslation } from "next-i18next";
import { useState } from "react";

import EditModal from "./modal";

export default function BookmarkEditModal({ isOpen, onClose, onSave, onDelete, bookmark, groupName }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: bookmark?.name || "",
    abbr: bookmark?.abbr || "",
    href: bookmark?.href || "",
    icon: bookmark?.icon || "",
    target: bookmark?.target || "",
    description: bookmark?.description || "",
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    const cleanedData = { ...formData };
    Object.keys(cleanedData).forEach((key) => {
      if (cleanedData[key] === "" || cleanedData[key] === null || cleanedData[key] === undefined) {
        delete cleanedData[key];
      }
    });
    onSave?.(cleanedData);
  };

  const handleDelete = () => {
    onDelete?.(bookmark, groupName);
  };

  return (
    <EditModal
      isOpen={isOpen}
      onClose={onClose}
      onSave={handleSave}
      onDelete={handleDelete}
      title={bookmark ? t("Edit Bookmark") : t("Add Bookmark")}
      showDelete={!!bookmark}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
            {t("Name")} *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleChange("name", e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
            placeholder={t("Enter bookmark name")}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
              {t("Abbreviation")}
            </label>
            <input
              type="text"
              value={formData.abbr}
              onChange={(e) => handleChange("abbr", e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
              placeholder={t("e.g., GH")}
              maxLength={4}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
              {t("Icon")}
            </label>
            <input
              type="text"
              value={formData.icon}
              onChange={(e) => handleChange("icon", e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
              placeholder={t("e.g., ./my-icon.png")}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
            {t("URL")} *
          </label>
          <input
            type="url"
            value={formData.href}
            onChange={(e) => handleChange("href", e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
            placeholder={t("https://example.com/")}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
            {t("Description")}
          </label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
            placeholder={t("Enter description (shown as tooltip)")}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
            {t("Link Target")}
          </label>
          <select
            value={formData.target || ""}
            onChange={(e) => handleChange("target", e.target.value || undefined)}
            className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
          >
            <option value="">{t("Default")}</option>
            <option value="_blank">{t("New Window")} (_blank)</option>
            <option value="_self">{t("Same Window")} (_self)</option>
            <option value="_parent">{t("Parent Frame")} (_parent)</option>
            <option value="_top">{t("Top Frame")} (_top)</option>
          </select>
        </div>

        <div className="pt-4 border-t border-theme-300 dark:border-theme-600">
          <h4 className="text-sm font-medium text-theme-700 dark:text-theme-300 mb-2">
            {t("Notes")}
          </h4>
          <p className="text-xs text-theme-500 dark:text-theme-400">
            {t("The abbreviation (abbr) is shown when no icon is provided. Icons can be local files (e.g., ./my-icon.png) or emoji.")}
          </p>
        </div>
      </div>
    </EditModal>
  );
}
