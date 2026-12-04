"use client";

// src/demos/popover-03/Demo.jsx

import { useState } from "react";
import { Check, ChevronDown, MoreHorizontal, ShieldCheck } from "lucide-react";
import Popover from "./components/Popover";
import styles from "./Demo.module.css";

const initialMembers = [
  {
    id: 1,
    name: "Olivia Chen",
    email: "olivia@company.com",
    initials: "OC",
    color: "purple",
    role: "Admin",
  },
  {
    id: 2,
    name: "James Wilson",
    email: "james@company.com",
    initials: "JW",
    color: "blue",
    role: "Editor",
  },
  {
    id: 3,
    name: "Sofia Patel",
    email: "sofia@company.com",
    initials: "SP",
    color: "orange",
    role: "Viewer",
  },
];

export default function Demo() {
  const [members, setMembers] = useState(initialMembers);
  const [side, setSide] = useState("bottom");
  const [align, setAlign] = useState("start");

  function revokeAccess(id) {
    setMembers((current) => current.map((member) => (member.id === id ? { ...member, role: "Revoked" } : member)));
  }

  return (
    <div className={styles.demo}>
      <div className={styles.controls}>
        <label>
          <span>Side</span>
          <select
            value={side}
            onChange={(e) => setSide(e.target.value)}
          >
            <option value='bottom'>Bottom</option>
            <option value='top'>Top</option>
            <option value='left'>Left</option>
            <option value='right'>Right</option>
          </select>
        </label>

        <label>
          <span>Alignment</span>
          <select
            value={align}
            onChange={(e) => setAlign(e.target.value)}
          >
            <option value='start'>Start</option>
            <option value='center'>Center</option>
            <option value='end'>End</option>
          </select>
        </label>
      </div>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h3>Team members</h3>
            <p>Manage access to your workspace</p>
          </div>

          <span className={styles.memberCount}>{members.length} members</span>
        </div>

        <div className={styles.memberList}>
          {members.map((member) => (
            <div
              className={styles.member}
              key={member.id}
            >
              <div className={`${styles.avatar} ${styles[member.color]}`}>{member.initials}</div>

              <div className={styles.memberInfo}>
                <strong>{member.name}</strong>
                <span>{member.email}</span>
              </div>

              <div className={styles.memberActions}>
                <span className={`${styles.role} ${member.role === "Revoked" ? styles.revoked : ""}`}>{member.role}</span>

                <Popover
                  side={side}
                  align={align}
                  trigger={<MoreHorizontal size={18} />}
                  triggerLabel={`Manage ${member.name}`}
                  contentClassName={styles.memberPopover}
                >
                  <div className={styles.popoverHeader}>
                    <div className={styles.popoverAvatar}>{member.initials}</div>
                    <div>
                      <strong>{member.name}</strong>
                      <span>{member.email}</span>
                    </div>
                  </div>

                  <div className={styles.popoverDivider} />

                  <div className={styles.accessRow}>
                    <div className={styles.accessIcon}>
                      <ShieldCheck size={16} />
                    </div>
                    <div>
                      <strong>Workspace access</strong>
                      <span>{member.role}</span>
                    </div>
                    <ChevronDown size={15} />
                  </div>

                  {member.role === "Revoked" ? (
                    <div className={styles.revokedMessage}>
                      <Check size={15} />
                      Access has been revoked
                    </div>
                  ) : (
                    <button
                      type='button'
                      className={styles.revokeButton}
                      onClick={() => revokeAccess(member.id)}
                    >
                      Revoke access
                    </button>
                  )}
                </Popover>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.cardFooter}>
          <span>Only workspace admins can manage access.</span>
        </div>
      </section>
    </div>
  );
}
