//import { icon, popup } from "leaflet";
import {
  LayoutDashboard,
  UserCog,
  Globe,
  MapPin,
  ShieldCheck,
  Map,
  Truck,
  Layers,
  Library,
  Beef,
  ChefHat,
  Settings,
  Utensils,
  Wallet,
  PlusSquare,
  Settings2,
  Briefcase,
  FileBarChart,
  TicketPercent,
  BadgePercent,
  FileText,
  HelpCircle,
  TrendingUp,
  ShoppingBag,
  Star,
  Video,
  Download,
} from "lucide-react";
import keetoImage from "../../public/WhatsApp Image 2026-05-18 at 11.27.30 AM.jpeg";


const KeetoIcon = (props) => (
  <img
    src={keetoImage}
    alt="Keeto"
    className={`object-contain rounded-sm ${props.className || "w-5 h-5"}`}
  />
);
export const modules = [
  {
    name: "Dashboard",
    key: "dashboard",
    icon: LayoutDashboard,
    items: [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: LayoutDashboard,
        module: "basiccampaign",
      },
    ],
  },
  {
    name: "Management",
    key: "management",
    icon: UserCog,
    items: [
      { title: "Admins", url: "/admins", icon: UserCog, module: "Admins" },
      {
        title: "Permissions",
        url: "/permissions",
        icon: ShieldCheck,
        module: "Roles",
      },
      { title: "Keeto Users", url: "/users", icon: KeetoIcon, module: "Users" },
      {
        title: "Blocked Users",
        url: "/blocked-users",
        icon: KeetoIcon,
        module: "Users",
      },
      { title: "Policy", url: "/policy", icon: FileText, module: "policy" },
      {
        title: "Reasons",
        url: "/reasons",
        icon: HelpCircle,
        module: "Reasons",
      },
      { title: "Sales", url: "/sales", icon: TrendingUp, module: "Admins" },
      { title: "Order Delay", url: "/order-delay", icon: ShoppingBag, module: "Orders" },
    ],
  },
  {
    name: "Location",
    key: "location",
    icon: MapPin,
    items: [
      {
        title: "Countries",
        url: "/countries",
        icon: Globe,
        module: "Countries",
      },
      { title: "Cities", url: "/cities", icon: MapPin, module: "Cities" },
      { title: "Zones", url: "/zones", icon: Map, module: "Zones" },
      {
        title: "Delivery Zones",
        url: "/delivery-zones",
        icon: Truck,
        module: "ZoneDeliveryFees",
      },
      {
        title: "Branches",
        url: "/branches",
        icon: PlusSquare,
        module: "RestaurantBranches",
      },
    ],
  },
  {
    name: "Content",
    key: "content",
    icon: Utensils,
    items: [
      {
        title: "Restaurants",
        url: "/restaurants",
        icon: Utensils,
        module: "Restaurants",
      },
      {
        title: "Shipping Companies",
        url: "/shipping-companies",
        icon: Truck,
        module: "Restaurants",
      },
      {
        title: "Restaurant Groups",
        url: "/restaurant-groups",
        icon: Utensils,
        module: "Restaurants",
      },
      {
        title: "Categories",
        url: "/categories",
        icon: Layers,
        module: "Categories",
      },
      {
        title: "SubCategories",
        url: "/sub-categories",
        icon: Library,
        module: "Subcategories",
      },
      { title: "Foods", url: "/foods", icon: Beef, module: "Food" },
      {
        title: "Cuisines",
        url: "/cuisines",
        icon: ChefHat,
        module: "cuisines",
      },
      { title: "Modifier", url: "/addons", icon: Settings2, module: "Adones" },

      {
        title: "Addon Categories",
        url: "/addons-categories",
        icon: PlusSquare,
        module: "AdonesCategories",
      },
    ],
  },
  {
    name: "Orders",
    key: "orders",
    icon: ShoppingBag,
    items: [
      {
        title: "Orders",
        url: "/ordersreport",
        icon: ShoppingBag,
        module: "Orders",
      },
      {
        title: "Pending Orders",
        url: "/pending",
        icon: ShoppingBag,
        module: "Orders",
      },
    ],
  },
  {
    name: "Reports",
    key: "business",
    icon: FileBarChart,
    items: [
      {
        title: "Restaurants Report",
        url: "/restaurants-report",
        icon: FileBarChart,
        module: "reports",
      },
      {
        title: "Restaurant Operations",
        url: "/restaurant-operations-report",
        icon: FileBarChart,
        module: "RestaurantOperations",
      },
      {
        title: "Financial Report",
        url: "/financial-report",
        icon: FileBarChart,
        module: "reports",
      },
      {
        title: "Wallet Management",
        url: "/wallet-management",
        icon: Wallet,
        module: "reports",
      },
      {
        title: "MyKeeto Report",
        url: "/mykeeto",
        icon: KeetoIcon,
        module: "reports",
      },
      {
        title: "Sales Report ",
        url: "/sales-report",
        icon: TrendingUp,
        module: "Sales",
      },
      {
        title: "Performance Report",
        url: "/performance-report",
        icon: FileBarChart,
        module: "reports",
      },
      {
        title: "App Downloads",
        url: "/app-downloads",
        icon: Download,
        module: "reports",
      },
    ],
  },
  {
    name: "Marketing",
    key: "marketing",
    icon: BadgePercent,
    items: [
      {
        title: "Discounts",
        url: "/discounts",
        icon: BadgePercent,
        module: "Discounts",
      },
      {
        title: "Coupons",
        url: "/coupons",
        icon: TicketPercent,
        module: "Coupons",
      },
      { title: "Popup", url: "/popup", icon: Layers, module: "popup" },
      { title: "Platform", url: "/platform", icon: Layers, module: "platform" },
      { title: "Ratings", url: "/ratings", icon: Star, module: "ratings" },
      { title: "Rating Requests", url: "/ratings/requests", icon: Star, module: "ratings" },
    ],
  },
  {
    name: "Settings",
    key: "settings",
    icon: Settings,
    items: [
      {
        title: "Business Plans",
        url: "/business-plans",
        icon: Briefcase,
        module: "BusninessPlan",
      },
      {
        title: "Payment Methods",
        url: "/payment-methods",
        icon: Wallet,
        module: "RestaurantWallets",
      },
      {
        title: " Payment Settings",
        url: "/platform-payment-settings",
        icon: BadgePercent,
        module: "platform",
      },
      {
        title: " Payment Platform",
        url: "/platform-payment",
        icon: BadgePercent,
        module: "PlatformPaymentGetways",
      },

    ],
  },
  {
    name: "Videos",
    key: "videos",
    icon: Video,
    items: [
      {
        title: "Videos",
        url: "/videos",
        icon: Video,
        module: "Videos",
      },


    ],
  },
];
