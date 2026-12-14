export type WorkflowStepId = "events" | "upload" | "curate" | "galleries" | "publish" | "team";
export type PreviewVariant = "desktop" | "mobile";

export interface PreviewProps {
  variant: PreviewVariant;
}

export interface WorkflowStep {
  id: WorkflowStepId;
  label: string;
  title: string;
  body: string;
  bodyShort: string;
  /** Mono route tag in the preview chrome. Real frontend routes only. */
  route: string;
}

/** Copy is limited to behaviour that exists in the app (see PIXARA_WORKFLOW_INTEGRATION_PLAN.md §8). */
export const WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    id: "events",
    label: "Create and manage events",
    title: "Start with the event.",
    body: "Create an event workspace and keep its status, description and assigned team together.",
    bodyShort: "Create an event workspace and keep its status and team together.",
    route: "/app/events",
  },
  {
    id: "upload",
    label: "Upload photographs",
    title: "Bring every photograph together.",
    body: "Drag in JPEG, PNG, WebP or HEIC files up to 50 MB each. Uploads go straight to storage with a signed link and appear on the event as they finish.",
    bodyShort: "Drag in images up to 50 MB each and watch them land on the event.",
    route: "/app/events/:id",
  },
  {
    id: "curate",
    label: "Select and curate",
    title: "Find the photographs that matter.",
    body: "Review the full grid and mark the frames you want to deliver, with a running selection count.",
    bodyShort: "Mark the frames you want to deliver.",
    route: "/app/events/:id",
  },
  {
    id: "galleries",
    label: "Organise galleries",
    title: "Turn collections into galleries.",
    body: "See every published gallery with its link and photo count. Deactivate one or republish it when you need to.",
    bodyShort: "See every gallery with its link and count. Deactivate or republish.",
    route: "/app/galleries",
  },
  {
    id: "publish",
    label: "Publish and share",
    title: "Present the finished collection.",
    body: "Publish to a private link protected by a 6-digit PIN. The PIN is shown once, so republish to issue a new one.",
    bodyShort: "Share a private link with a 6-digit PIN, shown once at publish.",
    route: "/gallery/:slug",
  },
  {
    id: "team",
    label: "Manage your team",
    title: "Keep operations organised.",
    body: "Add team members, give them the admin or team role, and assign them to the events they work on.",
    bodyShort: "Add members and assign them to events.",
    route: "/app/team",
  },
];
