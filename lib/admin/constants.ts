/** Data roles and retail shifts are separate books: no list or total ever mixes them. */
export const TRACKS = ["data", "retail"] as const;
export type Track = (typeof TRACKS)[number];
export const TRACK_LABEL: Record<Track, string> = { data: "Data", retail: "Retail" };

export const JOB_STATUSES = ["queued", "applied", "replied", "interview", "offer", "rejected", "skipped", "closed"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const STATUS_LABEL: Record<JobStatus, string> = {
  queued: "To apply",
  applied: "Applied",
  replied: "Replied",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
  skipped: "Skipped",
  closed: "Closed",
};

export const STATUS_DOT: Record<JobStatus, string> = {
  queued: "bg-marigold",
  applied: "bg-primary",
  replied: "bg-positive",
  interview: "bg-positive",
  offer: "bg-positive",
  rejected: "bg-negative",
  skipped: "bg-muted-foreground/50",
  closed: "bg-muted-foreground/50",
};

export const RECRUITER_LABEL = {
  new: "Not contacted",
  emailed: "Emailed",
  followed_up: "Followed up",
  replied: "Replied",
  bounced: "Bounced",
  do_not_contact: "Do not contact",
} as const;
export type RecruiterStatus = keyof typeof RECRUITER_LABEL;

export const RECRUITER_DOT: Record<RecruiterStatus, string> = {
  new: "bg-muted-foreground/50",
  emailed: "bg-primary",
  followed_up: "bg-primary",
  replied: "bg-positive",
  bounced: "bg-negative",
  do_not_contact: "bg-negative",
};
