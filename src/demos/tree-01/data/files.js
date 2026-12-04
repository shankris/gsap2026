// src/demos/tree-01/data/files.js

const FILES = [
  {
    id: "src",
    label: "src",
    children: [
      {
        id: "app",
        label: "app",
        children: [
          { id: "page", label: "page.jsx", meta: "3.2 kB" },
          { id: "layout", label: "layout.jsx", meta: "1.8 kB" },
          { id: "globals", label: "globals.css", meta: "4.6 kB" },
        ],
      },
      {
        id: "components",
        label: "components",
        children: [
          { id: "header", label: "Header.jsx", meta: "2.1 kB" },
          { id: "sidebar", label: "Sidebar.jsx", meta: "3.4 kB" },
          { id: "treeview", label: "TreeView.jsx", meta: "5.8 kB" },
        ],
      },
      {
        id: "data",
        label: "data",
        children: [
          { id: "files", label: "files.js", meta: "1.2 kB" },
          { id: "navigation", label: "navigation.js", meta: "860 B" },
        ],
      },
    ],
  },
  {
    id: "public",
    label: "public",
    children: [
      { id: "logo", label: "logo.svg", meta: "4 kB" },
      { id: "preview", label: "preview.png", meta: "128 kB" },
    ],
  },
  { id: "package", label: "package.json", meta: "1.1 kB" },
  { id: "readme", label: "README.md", meta: "4.2 kB" },
  { id: "nextconfig", label: "next.config.js", meta: "620 B" },
];

export default FILES;
