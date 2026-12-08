import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import RequirePermission from "./components/RequirePermission";
import RouteError from "./components/RouteError";
import Login from "./components/Login";
import Layout from "./components/Layout";
import LoadingSpinner from "./components/LoadingSpinner";
import NotFound from "./Pages/NotFound";
import Forbidden from "./Pages/Forbidden";
import Home from "./Pages/Home";

const lazyPage = (loader) => {
  const Component = lazy(loader);
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingSpinner />
        </div>
      }
    >
      <Component />
    </Suspense>
  );
};

const guarded = (permission, loader, action = "view") => (
  <RequirePermission permission={permission} action={action}>
    {lazyPage(loader)}
  </RequirePermission>
);

const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    errorElement: <RouteError />,
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        errorElement: <RouteError />,
        children: [
          {
            index: true,
            element: <Home />,
          },
          {
            path: "dashboard",
            element: guarded("basiccampaign", () => import("./Pages/Dashborad/dashboard")),
          },
          {
            path: "admins",
            element: guarded("Admins", () => import("./Pages/Admins/Admin")),
          },
          {
            path: "admins/add",
            element: guarded("Admins", () => import("./Pages/Admins/AdminAdd"), "create"),
          },
          {
            path: "admins/edit/:id",
            element: guarded("Admins", () => import("./Pages/Admins/AdminAdd"), "update"),
          },
          {
            path: "countries",
            element: guarded("Countries", () => import("./Pages/Country/Country")),
          },
          {
            path: "countries/add",
            element: guarded("Countries", () => import("./Pages/Country/CountryAdd"), "create"),
          },
          {
            path: "countries/edit/:id",
            element: guarded("Countries", () => import("./Pages/Country/CountryAdd"), "update"),
          },
          {
            path: "policy",
            element: guarded("policy", () => import("./Pages/Policy/policy")),
          },
          {
            path: "policy/edit/:id",
            element: guarded("policy", () => import("./Pages/Policy/EditPolicy"), "update"),
          },
          {
            path: "restaurants/invoice/:id",
            element: guarded("Restaurants", () => import("./Pages/Restaurant/invoice")),
          },
          {
            path: "restaurants/invoice/add/:id",
            element: guarded("Restaurants", () => import("./Pages/Restaurant/InvoiceAdd"), "create"),
          },
          {
            path: "restaurants/mykeetresturant/:id",
            element: guarded("Restaurants", () => import("./Pages/Restaurant/mykeetresturant")),
          },
          {
            path: "cities",
            element: guarded("Cities", () => import("./Pages/City/City")),
          },
          {
            path: "cities/add",
            element: guarded("Cities", () => import("./Pages/City/CityAdd"), "create"),
          },
          {
            path: "cities/edit/:id",
            element: guarded("Cities", () => import("./Pages/City/CityAdd"), "update"),
          },
          {
            path: "zones",
            element: guarded("Zones", () => import("./Pages/Zone/Zone")),
          },
          {
            path: "zones/add",
            element: guarded("Zones", () => import("./Pages/Zone/ZoneAdd"), "create"),
          },
          {
            path: "zones/edit/:id",
            element: guarded("Zones", () => import("./Pages/Zone/ZoneAdd"), "update"),
          },
          {
            path: "categories",
            element: guarded("Categories", () => import("./Pages/Category/Category")),
          },
          {
            path: "categories/add",
            element: guarded("Categories", () => import("./Pages/Category/CategoryAdd"), "create"),
          },
          {
            path: "categories/edit/:id",
            element: guarded("Categories", () => import("./Pages/Category/CategoryAdd"), "update"),
          },
          {
            path: "sub-categories",
            element: guarded("Subcategories", () => import("./Pages/SubCategory/SubCategory")),
          },
          {
            path: "sub-categories/add",
            element: guarded("Subcategories", () => import("./Pages/SubCategory/SubCategoryAdd"), "create"),
          },
          {
            path: "sub-categories/edit/:id",
            element: guarded("Subcategories", () => import("./Pages/SubCategory/SubCategoryAdd"), "update"),
          },
          {
            path: "restaurants",
            element: guarded("Restaurants", () => import("./Pages/Restaurant/Restaurant")),
          },
          {
            path: "shipping-companies",
            element: guarded("Restaurants", () => import("./Pages/ShippingCompanies/ShippingCompanies")),
          },
          {
            path: "shipping-companies/add",
            element: guarded("Restaurants", () => import("./Pages/ShippingCompanies/ShippingCompanyAdd"), "create"),
          },
          {
            path: "shipping-companies/edit/:id",
            element: guarded("Restaurants", () => import("./Pages/ShippingCompanies/ShippingCompanyAdd"), "update"),
          },
          {
            path: "shipping-companies/:id",
            element: guarded("Restaurants", () => import("./Pages/ShippingCompanies/ShippingCompanyAdd")),
          },
          {
            path: "restaurant-groups",
            element: guarded("Restaurants", () => import("./Pages/Restaurant/RestaurantGroups")),
          },
          {
            path: "restaurant-groups/add",
            element: guarded("Restaurants", () => import("./Pages/Restaurant/RestaurantGroupsAdd"), "create"),
          },
          {
            path: "restaurant-groups/edit/:id",
            element: guarded("Restaurants", () => import("./Pages/Restaurant/RestaurantGroupsAdd"), "update"),
          },
          {
            path: "restaurants/add",
            element: guarded("Restaurants", () => import("./Pages/Restaurant/RestaurantAdd"), "create"),
          },
          {
            path: "restaurants/edit/:id",
            element: guarded("Restaurants", () => import("./Pages/Restaurant/RestaurantAdd"), "update"),
          },
          {
            path: "restaurants/setting/:id",
            element: guarded("Restaurants", () => import("./Pages/Restaurant/Setting")),
          },
          {
            path: "restaurants/setting/edit/:id",
            element: guarded("Restaurants", () => import("./Pages/Restaurant/SettingAdd"), "update"),
          },
          {
            path: "restaurants/domains/:id",
            element: guarded("Restaurants", () => import("./Pages/Restaurant/RestaurantDomains")),
          },
          {
            path: "addons",
            element: guarded("Adones", () => import("./Pages/Addons/Addons")),
          },
          {
            path: "addons/add",
            element: guarded("Adones", () => import("./Pages/Addons/AddonsAdd"), "create"),
          },
          {
            path: "addons/edit/:id",
            element: guarded("Adones", () => import("./Pages/Addons/AddonsAdd"), "update"),
          },
          {
            path: "addons-categories",
            element: guarded("AdonesCategories", () => import("./Pages/AddonsCat/AddonsCat")),
          },
          {
            path: "addons-categories/add",
            element: guarded("AdonesCategories", () => import("./Pages/AddonsCat/AddonsCatAdd"), "create"),
          },
          {
            path: "addons-categories/edit/:id",
            element: guarded("AdonesCategories", () => import("./Pages/AddonsCat/AddonsCatAdd"), "update"),
          },
          {
            path: "delivery-zones",
            element: guarded("ZoneDeliveryFees", () => import("./Pages/DeliveryZone/DeliveryZone")),
          },
          {
            path: "delivery-zones/add",
            element: guarded("ZoneDeliveryFees", () => import("./Pages/DeliveryZone/DeliveryZoneAdd"), "create"),
          },
          {
            path: "delivery-zones/edit/:id",
            element: guarded("ZoneDeliveryFees", () => import("./Pages/DeliveryZone/DeliveryZoneAdd"), "update"),
          },
          {
            path: "foods",
            element: guarded("Food", () => import("./Pages/Food/Food")),
          },
          {
            path: "foods/add",
            element: guarded("Food", () => import("./Pages/Food/FoodAdd"), "create"),
          },
          {
            path: "foods/edit/:id",
            element: guarded("Food", () => import("./Pages/Food/FoodAdd"), "update"),
          },
          {
            path: "cuisines",
            element: guarded("cuisines", () => import("./Pages/Cuisine/Cuisine")),
          },
          {
            path: "cuisines/add",
            element: guarded("cuisines", () => import("./Pages/Cuisine/CuisineAdd"), "create"),
          },
          {
            path: "cuisines/edit/:id",
            element: guarded("cuisines", () => import("./Pages/Cuisine/CuisineAdd"), "update"),
          },
          {
            path: "business-plans",
            element: guarded("BusninessPlan", () => import("./Pages/BusinessPlan/BusinessPlan")),
          },
          {
            path: "restaurants/business-plans/add",
            element: guarded("BusninessPlan", () => import("./Pages/BusinessPlan/BusinessPlanAdd"), "create"),
          },
          {
            path: "restaurants/business-plans/edit/:id",
            element: guarded("BusninessPlan", () => import("./Pages/BusinessPlan/BusinessPlanAdd"), "update"),
          },
          {
            path: "mykeeto",
            element: guarded("reports", () => import("./Pages/Mykeeto/mykeeto")),
          },
          {
            path: "permissions",
            element: guarded("Roles", () => import("./Pages/Permission/Permission")),
          },
          {
            path: "permissions/add",
            element: guarded("Roles", () => import("./Pages/Permission/PermissionAdd"), "create"),
          },
          {
            path: "permissions/edit/:id",
            element: guarded("Roles", () => import("./Pages/Permission/PermissionAdd"), "update"),
          },
          {
            path: "payment-methods",
            element: guarded("RestaurantWallets", () => import("./Pages/PaymentMetod/PaymentMetod")),
          },
          {
            path: "payment-methods/add",
            element: guarded("RestaurantWallets", () => import("./Pages/PaymentMetod/PaymentMetodAdd"), "create"),
          },
          {
            path: "payment-methods/edit/:id",
            element: guarded("RestaurantWallets", () => import("./Pages/PaymentMetod/PaymentMetodAdd"), "update"),
          },
          {
            path: "platform-payment-settings",
            element: guarded("platform", () => import("./Pages/PaymentSettings/PlatformPaymentSettings")),
          },
          {
            path: "restaurants/transaction/:restaurantId",
            element: guarded("Restaurants", () => import("./Pages/Transaction/Transaction")),
          },
          {
            path: "restaurants/order/:restaurantId",
            element: guarded("Restaurants", () => import("./Pages/Order/Order")),
          },
          {
            path: "/orders/details/:restaurantId/:internalId",
            element: guarded("Orders", () => import("./Pages/Order/details")),
          },
          {
            path: "restaurants/wallet/:id",
            element: guarded("Restaurants", () => import("./Pages/Restaurant/WalletR")),
          },
          {
            path: "financial-report",
            element: guarded("reports", () => import("./Pages/FinancialReport/FinancialReport")),
          },
          {
            path: "wallet-management",
            element: guarded("reports", () => import("./Pages/FinancialReport/WalletManagementReport")),
          },
          {
            path: "popup",
            element: guarded("popup", () => import("./Pages/Popup/Popup")),
          },
          {
            path: "popup/add",
            element: guarded("popup", () => import("./Pages/Popup/PopupAdd"), "create"),
          },
          {
            path: "popup/edit/:id",
            element: guarded("popup", () => import("./Pages/Popup/PopupAdd"), "update"),
          },
          {
            path: "users",
            element: guarded("Users", () => import("./Pages/Users/useres")),
          },
          {
            path: "users/edit/:id",
            element: guarded("Users", () => import("./Pages/Users/UserEdit"), "update"),
          },
          {
            path: "users/:id",
            element: guarded("Users", () => import("./Pages/Users/Customerprofile")),
          },
          {
            path: "reasons",
            element: guarded("Reasons", () => import("./Pages/Reasons/reasons")),
          },
          {
            path: "reasons/add",
            element: guarded("Reasons", () => import("./Pages/Reasons/reasonsadd"), "create"),
          },
          {
            path: "reasons/edit/:id",
            element: guarded("Reasons", () => import("./Pages/Reasons/reasonsadd"), "update"),
          },
          {
            path: "discounts",
            element: guarded("Discounts", () => import("./Pages/Discount/discount")),
          },
          {
            path: "discounts/add",
            element: guarded("Discounts", () => import("./Pages/Discount/discountAdd"), "create"),
          },
          {
            path: "discounts/edit/:id",
            element: guarded("Discounts", () => import("./Pages/Discount/discountAdd"), "update"),
          },
          {
            path: "coupons",
            element: guarded("Coupons", () => import("./Pages/Cuppon/cuppon")),
          },
          {
            path: "coupons/add",
            element: guarded("Coupons", () => import("./Pages/Cuppon/cupponAdd"), "create"),
          },
          {
            path: "coupons/edit/:id",
            element: guarded("Coupons", () => import("./Pages/Cuppon/cupponAdd"), "update"),
          },
          {
            path: "sales",
            element: guarded("Admins", () => import("./Pages/Sales/sales")),
          },
          {
            path: "sales/add",
            element: guarded("Admins", () => import("./Pages/Sales/salesAdd"), "create"),
          },
          {
            path: "sales/edit/:id",
            element: guarded("Admins", () => import("./Pages/Sales/salesAdd"), "update"),
          },
          {
            path: "blocked-users",
            element: guarded("Users", () => import("./Pages/BlockedUsers/blockeduseres")),
          },
          {
            path: "branches",
            element: guarded("RestaurantBranches", () => import("./Pages/Branches/branches")),
          },
          {
            path: "branches/add",
            element: guarded("RestaurantBranches", () => import("./Pages/Branches/branchesAdd"), "create"),
          },
          {
            path: "branches/edit/:id",
            element: guarded("RestaurantBranches", () => import("./Pages/Branches/branchesAdd"), "update"),
          },
          {
            path: "restaurants-report",
            element: guarded("reports", () => import("./Pages/ResReport/Resreport")),
          },
          {
            path: "restaurant-operations-report",
            element: guarded("RestaurantOperations", () => import("./Pages/RestaurantOperations/RestaurantOperations")),
          },
          {
            path: "sales-report",
            element: guarded("Sales", () => import("./Pages/SalesReport/SalesReport")),
          },
          {
            path: "ordersreport",
            element: guarded("Orders", () => import("./Pages/Orders/allorders")),
          },
          {
            path: "ordersreport/details/:restaurantId/:orderId",
            element: guarded("Orders", () => import("./Pages/Orders/orderdetails")),
          },
          {
            path: "platform",
            element: guarded("platform", () => import("./Pages/Platform/Platform")),
          },
          {
            path: "platform/add",
            element: guarded("platform", () => import("./Pages/Platform/PlatformAdd"), "create"),
          },
          {
            path: "platform/edit/:id",
            element: guarded("platform", () => import("./Pages/Platform/PlatformAdd"), "update"),
          },
          {
            path: "ratings",
            element: guarded("ratings", () => import("./Pages/Ratings/ratings")),
          },
          {
            path: "ratings/requests",
            element: guarded("ratings", () => import("./Pages/Ratings/RestaurantRatingRequests")),
          },
          {
            path: "pending",
            element: guarded("Orders", () => import("./Pages/Orders/Pendingorders")),
          },
          {
            path: "order-delay",
            element: guarded("Orders", () => import("./Pages/orderdelay/orderdelay")),
          },
          {
            path: "order-delay/add",
            element: guarded("Orders", () => import("./Pages/orderdelay/orderdelayAdd"), "create"),
          },
          {
            path: "order-delay/edit/:id",
            element: guarded("Orders", () => import("./Pages/orderdelay/orderdelayAdd"), "update"),
          },
          {
            path: "platform-payment",
            element: guarded("PlatformPaymentGetways", () => import("./Pages/PaymentGetways/paymentgetways")),
          },
          {
            path: "platform-payment/add",
            element: guarded("PlatformPaymentGetways", () => import("./Pages/PaymentGetways/paymentgetwaysAdd"), "create"),
          },
          {
            path: "platform-payment/edit/:id",
            element: guarded("PlatformPaymentGetways", () => import("./Pages/PaymentGetways/paymentgetwaysAdd"), "update"),
          },
          {
            path: "videos",
            element: guarded("Videos", () => import("./Pages/Videos/Video")),
          },
          {
            path: "videos/add",
            element: guarded("Videos", () => import("./Pages/Videos/Videoadd"), "create"),
          },
          {
            path: "videos/edit/:id",
            element: guarded("Videos", () => import("./Pages/Videos/Videoadd"), "update"),
          },
          {
            path: "performance-report",
            element: guarded("reports", () => import("./Pages/Performance/Performancereport ")),
          },
          {
            path: "app-downloads",
            element: guarded("reports", () => import("./Pages/AppDownloads/AppDownloads")),
          },
        ],
      },
    ],
  },
  {
    path: "/403",
    element: <Forbidden />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default router;
