// src/pages/Admin/adminNavConfig.js
// Configuration-driven navigation structure for the Evershine Admin Panel

export const ADMIN_NAV_CONFIG = [
  {
    id: "users",
    label: "Users",
    iconName: "Users",
    description: "View registered user accounts and administrative access boundaries.",
    subItems: [
      {
        id: "overview",
        label: "Available Users",
        description: "View paginated list of registered users with URL-synced sorting.",
        apiReady: true,
      },
    ],
  },
  {
    id: "products",
    label: "Products",
    iconName: "Package",
    description: "Product catalogue management, category hierarchies, and filter specifications.",
    subItems: [
      {
        id: "overview",
        label: "Overview",
        description: "Explore catalogue summary metrics, product counts, and cards.",
        apiReady: true,
      },
      {
        id: "catalogue",
        label: "Catalogue",
        description: "Manage categories, subcategories, and variants with cascading filters and edit options.",
        apiReady: true,
      },
      {
        id: "add-product",
        label: "Add Product",
        description: "Create products with hierarchical category, subcategory, and variant attributes.",
        apiReady: true,
      },
      {
        id: "update-delete",
        label: "Update & Delete",
        description: "Update existing products or remove items from the live catalogue.",
        apiReady: true,
      },
      {
        id: "filters",
        label: "Filter Options",
        description: "Manage brands, sub-brands, grades, and sub-grades with active/unavailable status.",
        apiReady: true,
      },
    ],
  },
  {
    id: "orders",
    label: "Orders",
    iconName: "ShoppingBag",
    description: "View customer orders and manage order records.",
    subItems: [
      {
        id: "overview",
        label: "All Orders",
        description: "View paginated customer orders and delete records.",
        apiReady: true,
      },
    ],
  },
  {
    id: "contacts",
    label: "Contacts",
    iconName: "Mail",
    description: "Manage customer inquiries, project quote submissions, and contact channels.",
    subItems: [
      {
        id: "inquiries",
        label: "Contact Inquiries",
        description: "Customer inquiries and quote requests submitted via website contact channels.",
        apiReady: false,
      },
      {
        id: "support",
        label: "Support Requests",
        description: "Helpline tickets, assistance queries, and technical consultation requests.",
        apiReady: false,
      },
      {
        id: "settings",
        label: "Contact Details",
        description: "Office location addresses, phone helpline numbers, email addresses, and support hours.",
        apiReady: false,
      },
    ],
  },
  {
    id: "blogs",
    label: "Blogs",
    iconName: "BookOpen",
    description: "Manage technical steel guides, industrial publications, and knowledge articles.",
    subItems: [
      {
        id: "overview",
        label: "Overview",
        description: "View available blog stats and published articles summary.",
        apiReady: true,
      },
      {
        id: "add-blog",
        label: "Add Blog",
        description: "Publish a new technical article with rich HTML content and keywords.",
        apiReady: true,
      },
      {
        id: "update-delete",
        label: "Update & Delete",
        description: "Browse articles, edit details, or remove posts from the live blog.",
        apiReady: true,
      },
    ],
  },
];
