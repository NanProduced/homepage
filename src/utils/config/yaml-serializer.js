import yaml from "js-yaml";
import { promises as fs } from "fs";
import path from "path";

export function convertServicesToYamlFormat(services) {
  if (!services || services.length === 0) return [];

  function formatGroup(group) {
    const result = {};
    const groupItems = [];

    if (group.services && group.services.length > 0) {
      group.services.forEach((service) => {
        const serviceItem = {};
        const serviceProps = {};

        if (service.href) serviceProps.href = service.href;
        if (service.description) serviceProps.description = service.description;
        if (service.icon) serviceProps.icon = service.icon;
        if (service.ping !== undefined) serviceProps.ping = service.ping;
        if (service.siteMonitor) serviceProps.siteMonitor = service.siteMonitor;
        if (service.showStats !== undefined) serviceProps.showStats = service.showStats;
        if (service.statusStyle !== undefined) serviceProps.statusStyle = service.statusStyle;
        if (service.target) serviceProps.target = service.target;
        if (service.weight !== undefined) serviceProps.weight = service.weight;
        if (service.container) serviceProps.container = service.container;
        if (service.server) serviceProps.server = service.server;
        if (service.app) serviceProps.app = service.app;
        if (service.namespace) serviceProps.namespace = service.namespace;
        if (service.podSelector) serviceProps.podSelector = service.podSelector;
        if (service.proxmoxNode) serviceProps.proxmoxNode = service.proxmoxNode;
        if (service.proxmoxVMID) serviceProps.proxmoxVMID = service.proxmoxVMID;
        if (service.proxmoxType) serviceProps.proxmoxType = service.proxmoxType;

        if (service.widgets && service.widgets.length > 0) {
          serviceProps.widgets = service.widgets.map((w) => {
            const widget = { type: w.type };
            if (w.fields) widget.fields = w.fields;
            if (w.highlight) widget.highlight = w.highlight;
            if (w.hideErrors !== undefined) widget.hideErrors = w.hide_errors;
            if (w.version) widget.version = w.version;
            return widget;
          });
        }

        serviceItem[service.name] = Object.keys(serviceProps).length > 0 ? serviceProps : null;
        groupItems.push(serviceItem);
      });
    }

    if (group.groups && group.groups.length > 0) {
      group.groups.forEach((subgroup) => {
        const subgroupItems = formatGroup(subgroup);
        const subgroupItem = {};
        subgroupItem[subgroup.name] = subgroupItems;
        groupItems.push(subgroupItem);
      });
    }

    return groupItems;
  }

  return services.map((group) => {
    const result = {};
    result[group.name] = formatGroup(group);
    return result;
  });
}

export function convertBookmarksToYamlFormat(bookmarks) {
  if (!bookmarks || bookmarks.length === 0) return [];

  return bookmarks.map((group) => {
    const result = {};
    const bookmarkItems = group.bookmarks.map((bookmark) => {
      const item = {};
      const props = {};

      if (bookmark.abbr) props.abbr = bookmark.abbr;
      if (bookmark.href) props.href = bookmark.href;
      if (bookmark.icon) props.icon = bookmark.icon;
      if (bookmark.target) props.target = bookmark.target;
      if (bookmark.description) props.description = bookmark.description;

      item[bookmark.name] = Object.keys(props).length > 0 ? [props] : [];
      return item;
    });

    result[group.name] = bookmarkItems;
    return result;
  });
}

export function convertWidgetsToYamlFormat(widgets) {
  if (!widgets || widgets.length === 0) return [];

  return widgets.map((widget) => {
    const result = {};
    const options = { ...widget.options };
    delete options.index;

    if (Object.keys(options).length > 0) {
      result[widget.type] = options;
    } else {
      result[widget.type] = null;
    }
    return result;
  });
}

export function convertSettingsToYamlFormat(settings) {
  const result = { ...settings };

  if (result.layout && typeof result.layout === "object") {
    const layoutArray = [];
    Object.entries(result.layout).forEach(([key, value]) => {
      const item = {};
      item[key] = value;
      layoutArray.push(item);
    });
    result.layout = layoutArray.length > 0 ? layoutArray : undefined;
  }

  Object.keys(result).forEach((key) => {
    if (result[key] === undefined || result[key] === null) {
      delete result[key];
    }
  });

  return result;
}

export function extractLeadingComments(content) {
  if (!content) return "";

  const lines = content.split("\n");
  const commentLines = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith("#")) {
      commentLines.push(line);
    } else if (line.trim()) {
      break;
    }
  }

  return commentLines.length > 0 ? commentLines.join("\n") + "\n" : "";
}

export function preserveYamlStructure(originalContent, newData) {
  const leadingComments = extractLeadingComments(originalContent);
  
  const yamlContent = yaml.dump(newData, {
    indent: 2,
    lineWidth: -1,
    noRefs: true,
    sortKeys: false,
    quotingType: '"',
    forceQuotes: false,
  });

  if (leadingComments) {
    return leadingComments + "---\n" + yamlContent;
  }
  return yamlContent;
}

export async function createBackup(filePath) {
  try {
    const exists = await fs.access(filePath).then(() => true).catch(() => false);
    if (!exists) return null;

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const dir = path.dirname(filePath);
    const ext = path.extname(filePath);
    const base = path.basename(filePath, ext);
    const backupPath = path.join(dir, `${base}.backup.${timestamp}${ext}`);

    await fs.copyFile(filePath, backupPath);
    return backupPath;
  } catch (error) {
    console.warn("Could not create backup:", error.message);
    return null;
  }
}

export async function safeWriteYaml(filePath, newData, originalContent = null) {
  let actualOriginalContent = originalContent;
  
  if (!actualOriginalContent) {
    try {
      actualOriginalContent = await fs.readFile(filePath, "utf8");
    } catch (e) {
      console.warn("Could not read original file for structure preservation:", e.message);
    }
  }

  const backupPath = await createBackup(filePath);
  
  const yamlContent = preserveYamlStructure(actualOriginalContent, newData);
  
  await fs.writeFile(filePath, yamlContent, "utf8");
  
  return {
    saved: true,
    backup: backupPath,
  };
}

export function dumpYaml(data, originalContent = null) {
  return preserveYamlStructure(originalContent, data);
}
