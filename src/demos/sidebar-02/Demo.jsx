/* src/demos/sidebar-02/Demo.jsx */
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

import { PanelLeft, ChevronDown, ChevronRight, Plus, MoreHorizontal, Folder, Share2, Trash2, Sparkles, BadgeCheck, CreditCard, Bell, LogOut, Command, AudioWaveform, Layers, Terminal, Bot, BookOpen, Settings, Frame, ChartPie, Map, Check, Search, Home, HelpCircle } from "lucide-react";

import data from "./data.json";
import styles from "./Demo.module.css";

const iconMap = {
  layers: Layers,
  audio: AudioWaveform,
  command: Command,
  terminal: Terminal,
  bot: Bot,
  book: BookOpen,
  settings: Settings,
  frame: Frame,
  chart: ChartPie,
  map: Map,
};

function Icon({ name, size = 17, ...props }) {
  const IconComponent = iconMap[name];

  if (!IconComponent) return null;

  return (
    <IconComponent
      size={size}
      strokeWidth={1.8}
      {...props}
    />
  );
}

function Dropdown({ children, className = "" }) {
  return (
    <motion.div
      className={`${styles.dropdown} ${className}`}
      initial={{ opacity: 0, y: 6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.98 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

function MenuOption({ icon: IconComponent, children, danger = false, onClick }) {
  return (
    <button
      type='button'
      className={`${styles.dropdownOption} ${danger ? styles.danger : ""}`}
      onClick={onClick}
    >
      {IconComponent && (
        <IconComponent
          size={15}
          strokeWidth={1.8}
        />
      )}
      <span>{children}</span>
    </button>
  );
}

function Demo() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTeam, setActiveTeam] = useState(data.teams[0]);
  const [openGroups, setOpenGroups] = useState(["Playground"]);
  const [activeItem, setActiveItem] = useState("History");
  const [activeDropdown, setActiveDropdown] = useState(null);

  const toggleGroup = (title) => {
    setOpenGroups((current) => (current.includes(title) ? current.filter((item) => item !== title) : [...current, title]));
  };

  const closeDropdown = () => setActiveDropdown(null);

  const selectItem = (title) => {
    setActiveItem(title);
    closeDropdown();
    setMobileOpen(false);
  };

  const toggleSidebar = () => {
    if (window.matchMedia("(max-width: 700px)").matches) {
      setMobileOpen((current) => !current);
    } else {
      setCollapsed((current) => !current);
    }
    closeDropdown();
  };

  const isCollapsed = collapsed && !mobileOpen;

  return (
    <div className={styles.demo}>
      <div className={styles.appShell}>
        <AnimatePresence>
          {mobileOpen && (
            <motion.button
              type='button'
              className={styles.mobileBackdrop}
              aria-label='Close sidebar'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
          )}
        </AnimatePresence>

        <motion.aside
          className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ""} ${mobileOpen ? styles.mobileOpen : ""}`}
          animate={{ width: isCollapsed ? 68 : 252 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 30,
          }}
        >
          <div className={styles.sidebarHeader}>
            <div className={styles.teamArea}>
              <button
                type='button'
                className={styles.teamButton}
                onClick={() => setActiveDropdown(activeDropdown === "team" ? null : "team")}
                title={isCollapsed ? activeTeam.name : undefined}
              >
                <span className={styles.teamLogo}>
                  <Icon
                    name={activeTeam.icon}
                    size={18}
                  />
                </span>

                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.span
                      className={styles.teamInfo}
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                    >
                      <strong>{activeTeam.name}</strong>
                      <small>{activeTeam.plan}</small>
                    </motion.span>
                  )}
                </AnimatePresence>

                {!isCollapsed && (
                  <ChevronDown
                    className={styles.teamChevron}
                    size={16}
                  />
                )}
              </button>

              <AnimatePresence>
                {activeDropdown === "team" && (
                  <Dropdown className={styles.teamDropdown}>
                    <div className={styles.dropdownLabel}>Teams</div>

                    {data.teams.map((team, index) => (
                      <button
                        type='button'
                        key={team.name}
                        className={styles.teamOption}
                        onClick={() => {
                          setActiveTeam(team);
                          closeDropdown();
                        }}
                      >
                        <span className={styles.teamOptionIcon}>
                          <Icon
                            name={team.icon}
                            size={15}
                          />
                        </span>
                        <span>{team.name}</span>
                        {activeTeam.name === team.name && (
                          <Check
                            size={14}
                            className={styles.optionCheck}
                          />
                        )}
                        <small>⌘{index + 1}</small>
                      </button>
                    ))}

                    <div className={styles.dropdownDivider} />

                    <MenuOption icon={Plus}>Add team</MenuOption>
                  </Dropdown>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className={styles.sidebarContent}>
            <div className={styles.groupLabel}>{!isCollapsed && "Platform"}</div>

            <nav className={styles.mainNav}>
              {data.navMain.map((item) => {
                const isOpen = openGroups.includes(item.title);

                return (
                  <div
                    className={styles.navGroup}
                    key={item.title}
                  >
                    <button
                      type='button'
                      className={`${styles.navButton} ${isOpen ? styles.navButtonOpen : ""}`}
                      onClick={() => {
                        if (isCollapsed) {
                          setCollapsed(false);
                          setOpenGroups((current) => (current.includes(item.title) ? current : [...current, item.title]));
                        } else {
                          toggleGroup(item.title);
                        }
                      }}
                      title={isCollapsed ? item.title : undefined}
                    >
                      <Icon
                        name={item.icon}
                        size={17}
                      />

                      {!isCollapsed && (
                        <>
                          <span>{item.title}</span>
                          <motion.span
                            className={styles.navChevron}
                            animate={{ rotate: isOpen ? 90 : 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <ChevronRight size={15} />
                          </motion.span>
                        </>
                      )}
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && !isCollapsed && (
                        <motion.div
                          className={styles.submenu}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: 0.24,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          <div className={styles.submenuInner}>
                            {item.items?.map((subItem) => (
                              <button
                                type='button'
                                key={subItem.title}
                                className={`${styles.submenuButton} ${activeItem === subItem.title ? styles.submenuActive : ""}`}
                                onClick={() => selectItem(subItem.title)}
                              >
                                {subItem.title}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>

            <div className={styles.projectsSection}>
              {!isCollapsed && (
                <div className={styles.sectionHeading}>
                  <span>Projects</span>
                </div>
              )}

              {data.projects.map((project) => (
                <div
                  className={styles.projectRow}
                  key={project.name}
                >
                  <button
                    type='button'
                    className={styles.projectButton}
                    onClick={() => selectItem(project.name)}
                    title={isCollapsed ? project.name : undefined}
                  >
                    <Icon
                      name={project.icon}
                      size={17}
                    />
                    {!isCollapsed && <span>{project.name}</span>}
                  </button>

                  {!isCollapsed && (
                    <div className={styles.projectActions}>
                      <button
                        type='button'
                        className={styles.moreButton}
                        aria-label={`More actions for ${project.name}`}
                        onClick={() => setActiveDropdown(activeDropdown === `project-${project.name}` ? null : `project-${project.name}`)}
                      >
                        <MoreHorizontal size={16} />
                      </button>

                      <AnimatePresence>
                        {activeDropdown === `project-${project.name}` && (
                          <Dropdown className={styles.projectDropdown}>
                            <MenuOption icon={Folder}>View project</MenuOption>
                            <MenuOption icon={Share2}>Share project</MenuOption>
                            <div className={styles.dropdownDivider} />
                            <MenuOption
                              icon={Trash2}
                              danger
                            >
                              Delete project
                            </MenuOption>
                          </Dropdown>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              ))}

              <button
                type='button'
                className={styles.moreProjects}
                title={isCollapsed ? "More projects" : undefined}
              >
                <MoreHorizontal size={17} />
                {!isCollapsed && <span>More</span>}
              </button>
            </div>
          </div>

          <div className={styles.sidebarFooter}>
            <div className={styles.userArea}>
              <button
                type='button'
                className={styles.userButton}
                onClick={() => setActiveDropdown(activeDropdown === "user" ? null : "user")}
                title={isCollapsed ? data.user.name : undefined}
              >
                <span className={styles.avatar}>{data.user.initials}</span>

                {!isCollapsed && (
                  <>
                    <span className={styles.userInfo}>
                      <strong>{data.user.name}</strong>
                      <small>{data.user.email}</small>
                    </span>
                    <MoreHorizontal size={17} />
                  </>
                )}
              </button>

              <AnimatePresence>
                {activeDropdown === "user" && (
                  <Dropdown className={styles.userDropdown}>
                    <div className={styles.userDropdownHeader}>
                      <span className={styles.avatar}>{data.user.initials}</span>
                      <span>
                        <strong>{data.user.name}</strong>
                        <small>{data.user.email}</small>
                      </span>
                    </div>

                    <div className={styles.dropdownDivider} />
                    <MenuOption icon={Sparkles}>Upgrade to Pro</MenuOption>
                    <div className={styles.dropdownDivider} />
                    <MenuOption icon={BadgeCheck}>Account</MenuOption>
                    <MenuOption icon={CreditCard}>Billing</MenuOption>
                    <MenuOption icon={Bell}>Notifications</MenuOption>
                    <div className={styles.dropdownDivider} />
                    <MenuOption icon={LogOut}>Log out</MenuOption>
                  </Dropdown>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.aside>

        <main className={styles.main}>
          <header className={styles.topbar}>
            <button
              type='button'
              className={styles.toggleButton}
              onClick={toggleSidebar}
              aria-label='Toggle sidebar'
              title='Toggle sidebar'
            >
              <PanelLeft
                size={18}
                strokeWidth={1.8}
              />
            </button>

            <div className={styles.breadcrumb}>
              <span>Workspace</span>
              <ChevronRight size={14} />
              <strong>{activeItem}</strong>
            </div>

            <div className={styles.topbarRight}>
              <button
                type='button'
                className={styles.topbarIcon}
                aria-label='Search'
              >
                <Search size={17} />
              </button>
              <button
                type='button'
                className={styles.topbarIcon}
                aria-label='Help'
              >
                <HelpCircle size={17} />
              </button>
            </div>
          </header>

          <div className={styles.mainContent}>
            <div className={styles.welcomeEyebrow}>
              <span className={styles.statusDot} />
              WORKSPACE OVERVIEW
            </div>

            <h2>{activeItem}</h2>
            <p>Welcome back. Here's what's happening in your workspace today.</p>

            <div className={styles.contentCards}>
              <div className={styles.contentCard}>
                <span className={styles.cardIcon}>
                  <Folder size={18} />
                </span>
                <small>Projects</small>
                <strong>12</strong>
                <span className={styles.cardFoot}>Across your workspace</span>
              </div>

              <div className={styles.contentCard}>
                <span className={styles.cardIcon}>
                  <Layers size={18} />
                </span>
                <small>Active models</small>
                <strong>04</strong>
                <span className={styles.cardFoot}>2 running now</span>
              </div>

              <div className={styles.contentCard}>
                <span className={styles.cardIcon}>
                  <AudioWaveform size={18} />
                </span>
                <small>Activity</small>
                <strong>28</strong>
                <span className={styles.cardFoot}>Updates this week</span>
              </div>
            </div>

            <div className={styles.activityCard}>
              <div className={styles.activityHeader}>
                <div>
                  <strong>Recent activity</strong>
                  <small>Your latest workspace updates</small>
                </div>
                <button type='button'>View all</button>
              </div>

              {[
                ["Design Engineering", "Project updated", "2 min ago"],
                ["Genesis", "Model configuration changed", "1 hour ago"],
                ["Documentation", "New page published", "Yesterday"],
              ].map(([title, description, time]) => (
                <div
                  className={styles.activityRow}
                  key={title}
                >
                  <span className={styles.activityIcon}>
                    <Home size={15} />
                  </span>
                  <span className={styles.activityText}>
                    <strong>{title}</strong>
                    <small>{description}</small>
                  </span>
                  <time>{time}</time>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Demo;
