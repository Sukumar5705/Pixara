import React from "react";
import type { PreviewProps } from "../workflowSteps";
import { MonoTag, PanelCard, PanelHead } from "./PreviewBits";

const MEMBERS = [
  { name: "Elena Rostova", email: "elena@studio.example", role: "admin", scope: "All events" },
  { name: "Meera Iyer", email: "meera@studio.example", role: "team", scope: "Napa Valley Harvest Wedding" },
  { name: "Arjun Nair", email: "arjun@studio.example", role: "team", scope: "Nordic Architecture Gala" },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("");

const Avatar: React.FC<{ name: string }> = ({ name }) => (
  <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-line bg-gridcell font-mono text-[11px]">{initials(name)}</span>
);

const TeamPreview: React.FC<PreviewProps> = ({ variant }) => {
  if (variant === "mobile") {
    return (
      <PanelCard>
        <ul className="divide-y divide-line">
          {MEMBERS.slice(0, 2).map((m) => (
            <li key={m.email} className="flex items-center justify-between gap-2 p-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <Avatar name={m.name} />
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-medium">{m.name}</p>
                  <p className="truncate font-mono text-[10px] text-ink-muted">{m.scope}</p>
                </div>
              </div>
              <MonoTag tone={m.role === "admin" ? "primary" : "neutral"}>{m.role}</MonoTag>
            </li>
          ))}
        </ul>
      </PanelCard>
    );
  }
  return (
    <PanelCard>
      <PanelHead
        kicker="Team"
        title="Studio members"
        right={<span className="bg-primary px-2.5 py-1 font-mono text-[11px] text-white">+ Add member</span>}
      />
      <table className="w-full border-collapse text-left">
        <thead className="border-b border-line bg-gridcell font-mono text-[10px] uppercase text-ink-secondary">
          <tr>
            <th className="px-4 py-2.5 font-medium">Member</th>
            <th className="px-4 py-2.5 font-medium">Role</th>
            <th className="px-4 py-2.5 font-medium">Assigned events</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line text-[13px]">
          {MEMBERS.map((m) => (
            <tr key={m.email}>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Avatar name={m.name} />
                  <div className="min-w-0">
                    <p className="font-medium">{m.name}</p>
                    <p className="font-mono text-[10px] text-ink-muted">{m.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3"><MonoTag tone={m.role === "admin" ? "primary" : "neutral"}>{m.role}</MonoTag></td>
              <td className="px-4 py-3 text-[12px] text-ink-secondary">{m.scope}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </PanelCard>
  );
};

export default TeamPreview;
