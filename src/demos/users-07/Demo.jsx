/* src/demos/users-07/Demo.jsx */
"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import styles from "./Demo.module.css";

const team = [
  {
    name: "Ana Watson",
    role: "Owner",
    src: "/demos/users-07/01.jpg",
  },
  {
    name: "Tom Hardy",
    role: "Engineering",
    src: "/demos/users-07/02.jpg",
  },
  {
    name: "Mara Jade",
    role: "Design",
    src: "/demos/users-07/03.jpg",
  },
  {
    name: "Leo Silva",
    role: "Finance",
    src: "/demos/users-07/04.jpg",
  },
  {
    name: "June Carter",
    role: "Support",
    src: "/demos/users-07/05.jpg",
  },
];

const VISIBLE = 3;

function Row({ member }) {
  return (
    <div className={styles.member}>
      <img
        src={member.src}
        alt=''
        className={styles.avatar}
        loading='lazy'
      />

      <span className={styles.memberInfo}>
        <span className={styles.memberName}>{member.name}</span>
        <span className={styles.memberRole}>{member.role}</span>
      </span>
    </div>
  );
}

export default function Users07() {
  const [open, setOpen] = useState(false);

  const remaining = team.length - VISIBLE;

  return (
    <section className={styles.card}>
      <p className={styles.label}>Team · {team.length}</p>

      <div className={styles.memberList}>
        {team.slice(0, VISIBLE).map((member) => (
          <Row
            key={member.name}
            member={member}
          />
        ))}

        <div
          className={`${styles.extraMembers} ${open ? styles.expanded : ""}`}
          aria-hidden={!open}
          inert={!open}
        >
          <div className={styles.extraInner}>
            {team.slice(VISIBLE).map((member) => (
              <Row
                key={member.name}
                member={member}
              />
            ))}
          </div>
        </div>
      </div>

      <button
        type='button'
        className={styles.toggle}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{open ? "Show less" : `Show ${remaining} more`}</span>

        <ChevronDown
          size={16}
          strokeWidth={1.8}
          className={`${styles.chevron} ${open ? styles.rotated : ""}`}
        />
      </button>
    </section>
  );
}
