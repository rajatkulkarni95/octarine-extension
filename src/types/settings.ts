export type ThemeMode = "system" | "light" | "dark";

export type ClipMode = "selections-only" | "full-page-with-highlights";

export type PropertyType =
  | "string"
  | "number"
  | "date"
  | "datetime"
  | "checkbox"
  | "list"
  | "tags";

export interface PropertyDefinition {
  id: string;
  name: string;
  type: PropertyType;
  value: string; // Template value like "{{og:title}}" or static value
}

// Available template variables that can be extracted from pages
export const AVAILABLE_VARIABLES = [
  { key: "{{title}}", description: "Page title" },
  { key: "{{url}}", description: "Page URL" },
  { key: "{{source}}", description: "Source URL (same as url)" },
  { key: "{{author}}", description: "Author name" },
  { key: "{{published}}", description: "Published date" },
  { key: "{{description}}", description: "Page description" },
  { key: "{{siteName}}", description: "Site name" },
  { key: "{{og:title}}", description: "Open Graph title" },
  { key: "{{og:description}}", description: "Open Graph description" },
  { key: "{{og:image}}", description: "Open Graph image URL" },
  { key: "{{og:site_name}}", description: "Open Graph site name" },
  { key: "{{twitter:title}}", description: "Twitter card title" },
  { key: "{{twitter:description}}", description: "Twitter card description" },
  { key: "{{clippedAt}}", description: "Date/time when clipped" },
  { key: "{{tags}}", description: "Extracted page tags" },
] as const;

export const DEFAULT_PROPERTIES: PropertyDefinition[] = [
  { id: "prop-title", name: "title", type: "string", value: "{{title}}" },
  { id: "prop-source", name: "source", type: "string", value: "{{url}}" },
  { id: "prop-author", name: "author", type: "string", value: "{{author}}" },
  {
    id: "prop-published",
    name: "published",
    type: "date",
    value: "{{published}}",
  },
  {
    id: "prop-description",
    name: "description",
    type: "string",
    value: "{{description}}",
  },
  { id: "prop-tags", name: "tags", type: "tags", value: "{{tags}}" },
];

export interface TemplateSettings {
  propertiesEnabled: boolean;
  properties: PropertyDefinition[];
  contentTemplate: string;
  folder: string;
}

export interface CustomTemplate {
  id: string;
  name: string;
  description: string;
  urlPattern: string;
  baseTemplateId?: string;
}

export interface Settings {
  // Workspace settings
  workspaces: string[];
  defaultBasePath: string;
  bookmarksPath: string;
  dailyNotesPath: string;

  // Theme settings
  themeMode: ThemeMode;

  // Behavior settings
  saveWithoutOpening: boolean;
  clipMode: ClipMode;
  // Set once stored settings have been moved off the old, never-applied
  // "selections-only" default. Missing on settings saved before the clip mode fix.
  clipModeMigrated: boolean;

  // Template-specific settings (built-in and custom template IDs)
  templates: Record<string, TemplateSettings>;
  customTemplates: CustomTemplate[];
}

export const DEFAULT_CLIP_FOLDER = "web-clips";

export const DEFAULT_SETTINGS: Settings = {
  workspaces: [],
  defaultBasePath: DEFAULT_CLIP_FOLDER,
  bookmarksPath: "Bookmarks",
  dailyNotesPath: "Daily",
  themeMode: "system",
  saveWithoutOpening: false,
  clipMode: "full-page-with-highlights",
  clipModeMigrated: true,
  customTemplates: [],
  templates: {
    default: {
      propertiesEnabled: true,
      properties: DEFAULT_PROPERTIES,
      contentTemplate: "{content}",
      folder: DEFAULT_CLIP_FOLDER,
    },
    "github-pr": {
      propertiesEnabled: true,
      properties: [
        {
          id: "prop-prNumber",
          name: "pr",
          type: "string",
          value: "{{prNumber}}",
        },
        { id: "prop-repo", name: "repo", type: "string", value: "{{repo}}" },
        {
          id: "prop-status",
          name: "status",
          type: "list",
          value: "{{status}}",
        },
        {
          id: "prop-author",
          name: "author",
          type: "string",
          value: "{{author}}",
        },
        {
          id: "prop-reviewers",
          name: "reviewers",
          type: "list",
          value: "{{reviewers}}",
        },
        { id: "prop-url", name: "url", type: "string", value: "{{url}}" },
        {
          id: "prop-filesChanged",
          name: "filesChanged",
          type: "number",
          value: "{{filesChanged}}",
        },
        {
          id: "prop-linesAdded",
          name: "linesAdded",
          type: "number",
          value: "{{linesAdded}}",
        },
        {
          id: "prop-linesRemoved",
          name: "linesRemoved",
          type: "number",
          value: "{{linesRemoved}}",
        },
        {
          id: "prop-mergedDate",
          name: "mergedDate",
          type: "date",
          value: "{{mergedDate}}",
        },
      ],
      contentTemplate: "{if:description}\n{description}\n{/if}",
      folder: "Engineering/PRs",
    },
    "github-issues": {
      propertiesEnabled: true,
      properties: [
        { id: "prop-repo", name: "repo", type: "string", value: "{{repo}}" },
        {
          id: "prop-pageNumber",
          name: "pageNumber",
          type: "number",
          value: "{{pageNumber}}",
        },
        {
          id: "prop-issueCount",
          name: "issueCount",
          type: "number",
          value: "{{issueCount}}",
        },
      ],
      contentTemplate: "{each:issues}\n{value}\n{/each}",
      folder: "Engineering/Issues",
    },
    hackernews: {
      propertiesEnabled: true,
      properties: [
        {
          id: "prop-hnId",
          name: "hnId",
          type: "string",
          value: "{{hnId}}",
        },
        {
          id: "prop-storyUrl",
          name: "storyUrl",
          type: "string",
          value: "{{storyUrl}}",
        },
        {
          id: "prop-site",
          name: "site",
          type: "string",
          value: "{{site}}",
        },
        {
          id: "prop-author",
          name: "author",
          type: "string",
          value: "{{author}}",
        },
        {
          id: "prop-points",
          name: "points",
          type: "number",
          value: "{{points}}",
        },
        {
          id: "prop-commentCount",
          name: "commentCount",
          type: "number",
          value: "{{commentCount}}",
        },
        {
          id: "prop-published",
          name: "published",
          type: "date",
          value: "{{published}}",
        },
      ],
      contentTemplate:
        "{if:storyUrl}[{storyUrl}]({storyUrl})\n\n{/if}{if:text}{text}\n\n{/if}{if:comments}## Comments\n\n{comments}{/if}",
      folder: "Social/Hacker News",
    },
    "x-thread": {
      propertiesEnabled: true,
      properties: [
        {
          id: "prop-statusId",
          name: "statusId",
          type: "string",
          value: "{{statusId}}",
        },
        {
          id: "prop-author",
          name: "author",
          type: "string",
          value: "{{author}}",
        },
        {
          id: "prop-handle",
          name: "handle",
          type: "string",
          value: "{{handle}}",
        },
        {
          id: "prop-published",
          name: "published",
          type: "date",
          value: "{{published}}",
        },
        {
          id: "prop-likes",
          name: "likes",
          type: "number",
          value: "{{likes}}",
        },
        {
          id: "prop-reposts",
          name: "reposts",
          type: "number",
          value: "{{reposts}}",
        },
        {
          id: "prop-views",
          name: "views",
          type: "number",
          value: "{{views}}",
        },
        {
          id: "prop-replyCount",
          name: "replyCount",
          type: "number",
          value: "{{replyCount}}",
        },
      ],
      contentTemplate:
        "{if:context}## In reply to\n\n{context}\n\n{/if}{thread}\n\n{if:replies}## Replies\n\n{replies}{/if}",
      folder: "Social/X",
    },
  },
};

// Keyboard shortcuts (read-only, defined in manifest)
export interface KeyboardShortcut {
  action: string;
  description: string;
  macShortcut: string;
  otherShortcut: string;
}

export const KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
  {
    action: "instant-clip",
    description: "Save to Octarine",
    macShortcut: "⌥ ⇧ C",
    otherShortcut: "Alt + Shift + C",
  },
  {
    action: "save-url-bookmark",
    description: "Save URL to Bookmarks",
    macShortcut: "⌥ ⇧ T",
    otherShortcut: "Alt + Shift + T",
  },
];
