import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./components/Login";
import Dashboard from "./Pages/Dashborad/dashboard";
import NotFound from "./Pages/NotFound";
import Home from "./Pages/Home";
import AdminAdd from "./Pages/Admins/AdminAdd";
import Admin from "./Pages/Admins/Admin";
import Layout from "./components/Layout";
import Country from "./Pages/Country/Country";
import CountryAdd from "./Pages/Country/CountryAdd";
import City from "./Pages/City/City";
import CityAdd from "./Pages/City/CityAdd";
import Zone from "./Pages/Zone/Zone";
import ZoneAdd from "./Pages/Zone/ZoneAdd";
import CategoryAdd from "./Pages/Category/CategoryAdd";
import Category from "./Pages/Category/Category";
import SubCategoryAdd from "./Pages/SubCategory/SubCategoryAdd";
import SubCategory from "./Pages/SubCategory/SubCategory";
import Restaurant from "./Pages/Restaurant/Restaurant";
import RestaurantAdd from "./Pages/Restaurant/RestaurantAdd";
import Addons from "./Pages/Addons/Addons";
import AddonsAdd from "./Pages/Addons/AddonsAdd";
import AddonsCat from "./Pages/AddonsCat/AddonsCat";
import AddonsCatAdd from "./Pages/AddonsCat/AddonsCatAdd";
import DeliveryZone from "./Pages/DeliveryZone/DeliveryZone";
import DeliveryZoneAdd from "./Pages/DeliveryZone/DeliveryZoneAdd";
import Food from "./Pages/Food/Food";
import FoodAdd from "./Pages/Food/FoodAdd";
import Setting from "./Pages/Restaurant/Setting";
import SettingAdd from "./Pages/Restaurant/SettingAdd";
import RestaurantDomains from "./Pages/Restaurant/RestaurantDomains";
import Cuisine from "./Pages/Cuisine/Cuisine";
import CuisineAdd from "./Pages/Cuisine/CuisineAdd";
import BusinessPlan from "./Pages/BusinessPlan/BusinessPlan";
import BusinessPlanAdd from "./Pages/BusinessPlan/BusinessPlanAdd";
import Permission from "./Pages/Permission/Permission";
import PermissionAdd from "./Pages/Permission/PermissionAdd";
import PaymentMetod from "./Pages/PaymentMetod/PaymentMetod";
import PaymentMetodAdd from "./Pages/PaymentMetod/PaymentMetodAdd";
import Transaction from "./Pages/Transaction/Transaction";
import Order from "./Pages/Order/Order";
import WalletR from "./Pages/Restaurant/WalletR";
import Details from "./Pages/Order/details";
import FinancialReport from "./Pages/FinancialReport/FinancialReport";
import WalletManagementReport from "./Pages/FinancialReport/WalletManagementReport";
import Mykeeto from "./Pages/Mykeeto/mykeeto";
import Popup from "./Pages/Popup/Popup";
import PopupAdd from "./Pages/Popup/PopupAdd";
import Policy from "./Pages/Policy/policy";
import EditPolicy from "./Pages/Policy/EditPolicy";
import Mykeetresturant from "./Pages/Restaurant/mykeetresturant";
import Invoice from "./Pages/Restaurant/invoice";
import InvoiceAdd from "./Pages/Restaurant/InvoiceAdd";
import Users from "./Pages/Users/useres";
import CustomerProfile from "./Pages/Users/Customerprofile";
import UserEdit from "./Pages/Users/UserEdit";
import Reasons from "./Pages/Reasons/reasons";
import ReasonAdd from "./Pages/Reasons/reasonsadd";
import Discount from "./Pages/Discount/discount";
import DiscountAdd from "./Pages/Discount/discountAdd";
import Cuppon from "./Pages/Cuppon/cuppon";
import CupponAdd from "./Pages/Cuppon/cupponAdd";
import Sales from "./Pages/Sales/sales";
import SalesAdd from "./Pages/Sales/salesAdd";
import Branches from "./Pages/Branches/branches";
import BranchesAdd from "./Pages/Branches/branchesAdd";
import RestaurantsReport from "./Pages/ResReport/Resreport";
import SalesReport from "./Pages/SalesReport/SalesReport";
import OrdersReport from "./Pages/Orders/allorders";
import OrdersReportDetails from "./Pages/Orders/orderdetails";
import Platform from "./Pages/Platform/Platform";
import PlatformAdd from "./Pages/Platform/PlatformAdd";
import BlockedUsers from "./Pages/BlockedUsers/blockeduseres";
import Ratings from "./Pages/Ratings/ratings";
import RestaurantRatingRequestsPage from "./Pages/Ratings/RestaurantRatingRequests";
import RestaurantGroupsPage from "./Pages/Restaurant/RestaurantGroups";
import RestaurantGroupsAddPage from "./Pages/Restaurant/RestaurantGroupsAdd";
import RestaurantOperations from "./Pages/RestaurantOperations/RestaurantOperations";
import PendingOrders from "./Pages/Orders/Pendingorders";
import OrderDelay from "./Pages/orderdelay/orderdelay";
import OrderdelayAdd from "./Pages/orderdelay/orderdelayAdd";
import ShippingCompanies from "./Pages/ShippingCompanies/ShippingCompanies";
import ShippingCompanyAdd from "./Pages/ShippingCompanies/ShippingCompanyAdd";
import PlatformPaymentSettings from "./Pages/PaymentSettings/PlatformPaymentSettings";
import PaymentGetways from "./Pages/PaymentGetways/paymentgetways";
import PaymentGetwaysAdd from "./Pages/PaymentGetways/paymentgetwaysAdd";
import Video from "./Pages/Videos/Video";
import VideoAdd from "./Pages/Videos/Videoadd";
import PerformanceReport from "./Pages/Performance/Performancereport ";
import AppDownloads from "./Pages/AppDownloads/AppDownloads";
const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Layout /> {/* استخدمي Layout هنا بدلاً من Home لتنظيم الصفحة */}
      </ProtectedRoute>
    ),
    children: [
      {
        index: true, // ليعرض صفحة Home عند الدخول على "/" مباشرة
        element: <Home />,
      },
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      {
        path: "admins",
        element: <Admin />,
      },
      {
        path: "admins/add",
        element: <AdminAdd />,
      },
      {
        path: "admins/edit/:id",
        element: <AdminAdd />,
      },
      {
        path: "countries",
        element: <Country />,
      },
      {
        path: "policy",
        element: <Policy />,
      },
      {
        path: "policy/edit/:id",
        element: <EditPolicy />,
      },
      {
        path: "countries/add",
        element: <CountryAdd />,
      },
      {
        path: "restaurants/invoice/:id",
        element: <Invoice />,
      },
      {
        path: "restaurants/invoice/add/:id",
        element: <InvoiceAdd />,
      },
      {
        path: "countries/edit/:id",
        element: <CountryAdd />,
      },
      {
        path: "restaurants/mykeetresturant/:id",
        element: <Mykeetresturant />,
      },
      {
        path: "cities",
        element: <City />,
      },
      {
        path: "cities/add",
        element: <CityAdd />,
      },
      {
        path: "cities/edit/:id",
        element: <CityAdd />,
      },
      {
        path: "zones",
        element: <Zone />,
      },
      {
        path: "zones/add",
        element: <ZoneAdd />,
      },
      {
        path: "zones/edit/:id",
        element: <ZoneAdd />,
      },
      {
        path: "categories",
        element: <Category />,
      },
      {
        path: "categories/add",
        element: <CategoryAdd />,
      },
      {
        path: "categories/edit/:id",
        element: <CategoryAdd />,
      },
      {
        path: "sub-categories",
        element: <SubCategory />,
      },
      {
        path: "sub-categories/add",
        element: <SubCategoryAdd />,
      },
      {
        path: "sub-categories/edit/:id",
        element: <SubCategoryAdd />,
      },
      {
        path: "restaurants",
        element: <Restaurant />,
      },
      {
        path: "shipping-companies",
        element: <ShippingCompanies />,
      },
      {
        path: "shipping-companies/add",
        element: <ShippingCompanyAdd />,
      },
      {
        path: "shipping-companies/edit/:id",
        element: <ShippingCompanyAdd />,
      },
      {
        path: "shipping-companies/:id",
        element: <ShippingCompanyAdd />,
      },
      {
        path: "restaurant-groups",
        element: <RestaurantGroupsPage />,
      },
      {
        path: "restaurant-groups/add",
        element: <RestaurantGroupsAddPage />,
      },
      {
        path: "restaurant-groups/edit/:id",
        element: <RestaurantGroupsAddPage />,
      },
      {
        path: "restaurants/add",
        element: <RestaurantAdd />,
      },
      {
        path: "restaurants/edit/:id",
        element: <RestaurantAdd />,
      },
      {
        path: "restaurants/setting/:id",
        element: <Setting />,
      },
      {
        path: "restaurants/setting/edit/:id",
        element: <SettingAdd />,
      },
      {
        path: "restaurants/domains/:id",
        element: <RestaurantDomains />,
      },
      {
        path: "addons",
        element: <Addons />,
      },
      {
        path: "addons/add",
        element: <AddonsAdd />,
      },
      {
        path: "addons/edit/:id",
        element: <AddonsAdd />,
      },
      {
        path: "addons-categories",
        element: <AddonsCat />,
      },
      {
        path: "addons-categories/add",
        element: <AddonsCatAdd />,
      },
      {
        path: "addons-categories/edit/:id",
        element: <AddonsCatAdd />,
      },
      {
        path: "delivery-zones",
        element: <DeliveryZone />,
      },
      {
        path: "delivery-zones/add",
        element: <DeliveryZoneAdd />,
      },
      {
        path: "delivery-zones/edit/:id",
        element: <DeliveryZoneAdd />,
      },
      {
        path: "foods",
        element: <Food />,
      },
      {
        path: "foods/add",
        element: <FoodAdd />,
      },
      {
        path: "foods/edit/:id",
        element: <FoodAdd />,
      },
      {
        path: "cuisines",
        element: <Cuisine />,
      },
      {
        path: "cuisines/add",
        element: <CuisineAdd />,
      },
      {
        path: "cuisines/edit/:id",
        element: <CuisineAdd />,
      },
      {
        path: "business-plans",
        element: <BusinessPlan />,
      },
      {
        path: "restaurants/business-plans/add",
        element: <BusinessPlanAdd />,
      },
      {
        path: "restaurants/business-plans/edit/:id",
        element: <BusinessPlanAdd />,
      },
      {
        path: "mykeeto",
        element: <Mykeeto />,
      },
      {
        path: "permissions",
        element: <Permission />,
      },
      {
        path: "permissions/add",
        element: <PermissionAdd />,
      },
      {
        path: "permissions/edit/:id",
        element: <PermissionAdd />,
      },
      {
        path: "payment-methods",
        element: <PaymentMetod />,
      },
      {
        path: "payment-methods/add",
        element: <PaymentMetodAdd />,
      },
      {
        path: "payment-methods/edit/:id",
        element: <PaymentMetodAdd />,
      },
      {
        path: "platform-payment-settings",
        element: <PlatformPaymentSettings />,
      },
      {
        path: "restaurants/transaction/:restaurantId",
        element: <Transaction />,
      },
      {
        path: "restaurants/order/:restaurantId",
        element: <Order />,
      },
      {
        path: "/orders/details/:restaurantId/:internalId",
        element: <Details />,
      },
      {
        path: "restaurants/wallet/:id",
        element: <WalletR />,
      },
      {
        path: "financial-report",
        element: <FinancialReport />,
      },
      {
        path: "wallet-management",
        element: <WalletManagementReport />,
      },
      {
        path: "popup",
        element: <Popup />,
      },
      {
        path: "popup/add",
        element: <PopupAdd />,
      },
      {
        path: "popup/edit/:id",
        element: <PopupAdd />,
      },
      {
        path: "users",
        element: <Users />,
      },
      {
        path: "users/edit/:id",
        element: <UserEdit />,
      },
      {
        path: "users/:id",
        element: <CustomerProfile />,
      },
      {
        path: "reasons",
        element: <Reasons />,
      },
      {
        path: "reasons/add",
        element: <ReasonAdd />,
      },
      {
        path: "reasons/edit/:id",
        element: <ReasonAdd />,
      },
      {
        path: "discounts",
        element: <Discount />,
      },
      {
        path: "discounts/add",
        element: <DiscountAdd />,
      },
      {
        path: "discounts/edit/:id",
        element: <DiscountAdd />,
      },
      {
        path: "coupons",
        element: <Cuppon />,
      },
      {
        path: "coupons/add",
        element: <CupponAdd />,
      },
      {
        path: "coupons/edit/:id",
        element: <CupponAdd />,
      },
      {
        path: "sales",
        element: <Sales />,
      },
      {
        path: "sales/add",
        element: <SalesAdd />,
      },

      {
        path: "sales/edit/:id",
        element: <SalesAdd />,
      },
      {
        path: "blocked-users",
        element: <BlockedUsers />,
      },
      {
        path: "branches",
        element: <Branches />,
      },
      {
        path: "branches/add",
        element: <BranchesAdd />,
      },
      {
        path: "branches/edit/:id",
        element: <BranchesAdd />,
      },
      {
        path: "restaurants-report",
        element: <RestaurantsReport />,
      },
      {
        path: "restaurant-operations-report",
        element: <RestaurantOperations />,
      },
      {
        path: "sales-report",
        element: <SalesReport />,
      },
      {
        path: "ordersreport",
        element: <OrdersReport />,
      },
      {
        path: "ordersreport/details/:restaurantId/:orderId",
        element: <OrdersReportDetails />,
      },
      {
        path: "platform",
        element: <Platform />,
      },

      {
        path: "platform/add",
        element: <PlatformAdd />,
      },
      {
        path: "platform/edit/:id",
        element: <PlatformAdd />,
      },
      {
        path: "ratings",
        element: <Ratings />,
      },
      {
        path: "ratings/requests",
        element: <RestaurantRatingRequestsPage />,
      },
      {
        path: "pending",
        element: <PendingOrders />,
      },
      {
        path: "order-delay",
        element: <OrderDelay />,
      },
      {
        path: "order-delay/add",
        element: <OrderdelayAdd />,
      },
      {
        path: "order-delay/edit/:id",
        element: <OrderdelayAdd />,
      },
      {
        path: "platform-payment",
        element: <PaymentGetways />,
      },
      {
        path: "platform-payment/add",
        element: <PaymentGetwaysAdd />,
      },
      {
        path: "platform-payment/edit/:id",
        element: <PaymentGetwaysAdd />,
      },
      {
        path: "videos",
        element: <Video />,
      },
      {
        path: "videos/add",
        element: <VideoAdd />,
      },
      {
        path: "videos/edit/:id",
        element: <VideoAdd />,
      },
      {
        path: "performance-report",
        element: <PerformanceReport />,
      },
      {
        path: "app-downloads",
        element: <AppDownloads />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
export default router;
