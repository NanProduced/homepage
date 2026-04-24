import { promises as fs } from "fs";
import path from "path";

import yaml from "js-yaml";

import checkAndCopyConfig, { CONF_DIR } from "utils/config/config";
import {
  convertBookmarksToYamlFormat,
  convertServicesToYamlFormat,
  convertSettingsToYamlFormat,
  convertWidgetsToYamlFormat,
  dumpYaml,
} from "utils/config/yaml-serializer";

const EDIT_MODE_ENABLED = process.env.HOMEPAGE_EDIT_MODE === "true" || false;

export default async function handler(req, res) {
  if (!EDIT_MODE_ENABLED) {
    return res.status(403).json({ success: false, error: "Edit mode is disabled" });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method not allowed" });
  }

  try {
    const { services, bookmarks, widgets, settings } = req.body;

    const results = {};

    if (services) {
      results.services = await saveServices(services);
    }

    if (bookmarks) {
      results.bookmarks = await saveBookmarks(bookmarks);
    }

    if (widgets) {
      results.widgets = await saveWidgets(widgets);
    }

    if (settings) {
      results.settings = await saveSettings(settings);
    }

    res.status(200).json({ success: true, results });
  } catch (error) {
    console.error("Error saving configuration:", error);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function saveServices(services) {
  checkAndCopyConfig("services.yaml");
  const servicesYaml = path.join(CONF_DIR, "services.yaml");

  let originalContent = null;
  try {
    originalContent = await fs.readFile(servicesYaml, "utf8");
  } catch (e) {
    console.warn("Could not read original services.yaml:", e.message);
  }

  const yamlFormat = convertServicesToYamlFormat(services);
  const yamlContent = dumpYaml(yamlFormat, originalContent);

  await fs.writeFile(servicesYaml, yamlContent, "utf8");
  return { saved: true, count: services.length };
}

async function saveBookmarks(bookmarks) {
  checkAndCopyConfig("bookmarks.yaml");
  const bookmarksYaml = path.join(CONF_DIR, "bookmarks.yaml");

  let originalContent = null;
  try {
    originalContent = await fs.readFile(bookmarksYaml, "utf8");
  } catch (e) {
    console.warn("Could not read original bookmarks.yaml:", e.message);
  }

  const yamlFormat = convertBookmarksToYamlFormat(bookmarks);
  const yamlContent = dumpYaml(yamlFormat, originalContent);

  await fs.writeFile(bookmarksYaml, yamlContent, "utf8");
  return { saved: true, count: bookmarks.length };
}

async function saveWidgets(widgets) {
  checkAndCopyConfig("widgets.yaml");
  const widgetsYaml = path.join(CONF_DIR, "widgets.yaml");

  let originalContent = null;
  try {
    originalContent = await fs.readFile(widgetsYaml, "utf8");
  } catch (e) {
    console.warn("Could not read original widgets.yaml:", e.message);
  }

  const yamlFormat = convertWidgetsToYamlFormat(widgets);
  const yamlContent = dumpYaml(yamlFormat, originalContent);

  await fs.writeFile(widgetsYaml, yamlContent, "utf8");
  return { saved: true, count: widgets.length };
}

async function saveSettings(settings) {
  checkAndCopyConfig("settings.yaml");
  const settingsYaml = path.join(CONF_DIR, "settings.yaml");

  let originalContent = null;
  try {
    originalContent = await fs.readFile(settingsYaml, "utf8");
  } catch (e) {
    console.warn("Could not read original settings.yaml:", e.message);
  }

  const yamlFormat = convertSettingsToYamlFormat(settings);
  const yamlContent = dumpYaml(yamlFormat, originalContent);

  await fs.writeFile(settingsYaml, yamlContent, "utf8");
  return { saved: true };
}
