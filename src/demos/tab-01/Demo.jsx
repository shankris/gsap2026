/* src/demos/tab-01/Demo.jsx */
"use client";

import { useState, useRef, useLayoutEffect } from "react";
import { House, ShieldCheck, Layers, Settings } from "lucide-react";
import styles from "./Demo.module.css";

const items = [
  {
    name: "Home",
    icon: "home",
    content: "Your home dashboard brings the most important information into one place. Start with a quick overview of recent activity, items that need your attention, and updates from across your workspace. The goal is to help you understand what is happening without having to open several different sections.\n\nUse the recent activity area to return to something you were working on, or check the highlights for changes since your last visit. You can also keep frequently used tools close at hand, making common tasks easier to reach. As your workspace grows, the dashboard can help you find a useful starting point instead of presenting every available option at once.\n\nA good home screen should feel calm and predictable. It should prioritize useful information, make the next action clear, and avoid unnecessary distractions. The layout can be adjusted as your needs change, so the information you rely on most stays easy to find.",
  },
  {
    name: "Security",
    icon: "security",
    content:
      "The security area helps you review how your account is protected. Check the status of your sign-in methods, review active sessions, and make sure your recovery details are current. These small checks can help you recognize unexpected activity and keep access to your account when you need it.\n\nUse a strong, unique password and enable two-factor authentication whenever it is available. If you use a shared or public device, sign out when you finish and avoid saving your credentials there. Review the devices and locations associated with recent sign-ins, and end any session you do not recognize.\n\nSecurity settings are most useful when they are easy to understand and maintain. Clear status indicators can show which protections are enabled and which steps still need attention. If something looks unfamiliar, update your password and review your recovery options before continuing. Keeping this information current makes it easier to respond quickly if your account is ever at risk.",
  },
  {
    name: "Stacks",
    icon: "stacks",
    content: "Stacks help you organize related resources into groups that make sense for the way you work. Create a stack for a project, a topic, or a collection of tools you use together. Keeping related items in one place makes them easier to browse and helps reduce the time spent searching through a long list.\n\nGive each stack a clear name that describes its purpose. You can start with a small collection and add more resources as the project develops. If a stack becomes too large, consider splitting it into a few focused groups. A simple structure is often easier to maintain than a deep hierarchy with many levels.\n\nUse stacks as flexible workspaces rather than permanent folders. Move resources when your priorities change, archive collections you no longer need, and keep frequently used stacks easy to access. The best organization system is one that feels natural to use and can adapt as your projects, interests, and routines evolve.",
  },
  {
    name: "Settings",
    icon: "settings",
    content:
      "Settings let you adjust the workspace to match your preferences. Review your profile details, choose how notifications should be delivered, and select the appearance that feels comfortable for everyday use. Keeping these options together makes it easier to personalize the experience without interrupting your work.\n\nStart with the essentials: make sure your account information is accurate, choose a theme, and decide which updates deserve a notification. If an alert is no longer useful, adjust it rather than letting it become background noise. You can revisit these choices whenever your routine changes.\n\nSome settings affect only your personal experience, while others may influence how your workspace behaves. Read the description beside an option before changing it, especially when it affects sharing or access. A well-organized settings page should make each choice understandable and easy to reverse. You do not need to configure everything at once; begin with the options that matter most and return when you need something different.",
  },
];

const iconMap = {
  home: House,
  security: ShieldCheck,
  stacks: Layers,
  settings: Settings,
};

export default function Demo() {
  const [activeTab, setActiveTab] = useState(0);
  const panelScrollRefs = useRef([]);
  useLayoutEffect(() => {
    const activePanel = panelScrollRefs.current[activeTab];

    if (activePanel) {
      activePanel.scrollTop = 0;
    }
  }, [activeTab]);
  return (
    <section className={styles.demo}>
      <div className={styles.card}>
        <div
          className={styles.tabs}
          role='tablist'
          aria-label='Sections'
        >
          {items.map((item, index) => {
            const Icon = iconMap[item.icon];

            return (
              <button
                key={item.name}
                id={`tab-${index}`}
                className={`${styles.tab} ${index === activeTab ? styles.active : ""}`}
                type='button'
                role='tab'
                aria-selected={index === activeTab}
                aria-controls={`panel-${index}`}
                onClick={() => setActiveTab(index)}
              >
                <span
                  className={styles.iconSlot}
                  aria-hidden='true'
                >
                  {Icon && (
                    <Icon
                      size={17}
                      strokeWidth={1.8}
                    />
                  )}
                </span>
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.contentWrapper}>
          <div
            className={styles.contentTrack}
            style={{ transform: `translateY(-${activeTab * 320}px)` }}
          >
            {items.map((item, index) => (
              <section
                key={item.name}
                id={`panel-${index}`}
                className={styles.panel}
                role='tabpanel'
                aria-labelledby={`tab-${index}`}
                hidden={index !== activeTab}
              >
                <h2>{item.name}</h2>
                <div
                  className={styles.panelScroll}
                  ref={(element) => {
                    panelScrollRefs.current[index] = element;
                  }}
                >
                  {item.content.split("\n\n").map((paragraph, paragraphIndex) => (
                    <p key={paragraphIndex}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
