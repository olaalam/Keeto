import React, { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/axios";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Shadcn Search Select (Combobox) UI Components
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";

import { Button } from "@/components/ui/button";
import { Controller } from "react-hook-form";
import { ChevronsUpDown, Check, X, Save, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

// مزودو الدفع المتاحون في الـ Custom Gateway وكل واحد بالمفاتيح الخاصة به
const PAYMENT_PROVIDERS = [
  {
    provider: "KASHIER",
    label: "Kashier",
    title: "Kashier Custom Gateway",
    fields: [
      { key: "mid", label: "Merchant ID (MID)" },
      { key: "apiKey", label: "API Key", secret: true },
      { key: "secretKey", label: "Secret Key", secret: true },
    ],
  },
  {
    provider: "PAYMOB",
    label: "Paymob",
    title: "Paymob Custom Gateway",
    fields: [
      { key: "apiKey", label: "API Key", secret: true },
      { key: "integrationId", label: "Integration ID" },
      { key: "iframeId", label: "Iframe ID" },
      { key: "hmac", label: "HMAC", secret: true },
      { key: "secretKey", label: "Secret Key", secret: true },
      { key: "publicKey", label: "Public Key" },
    ],
  },
  {
    provider: "GEIDEA",
    label: "Geidea",
    title: "Visa-Master",
    fields: [
      { key: "name", label: "Name", default: "Visa-Master" },
      { key: "publicKey", label: "Public Key" },
      { key: "apiPassword", label: "API Password", secret: true },
      {
        key: "environment",
        label: "Region",
        type: "select",
        default: "Egypt",
        options: ["Egypt", "KSA", "UAE"],
      },
      { key: "logoUrl", label: "Logo URL" },
    ],
  },
];

// يدمج الـ paymentCredentials القادمة من السيرفر مع قالب المزودين،
// ويضمن إن كارت واحد فقط يكون isActive وكارت واحد فقط يكون isDefault ("active" | "inactive")
const buildCredentials = (saved) => {
  const list = Array.isArray(saved) ? saved : [];
  let activeTaken = false;
  let defaultTaken = false;
  return PAYMENT_PROVIDERS.map((p) => {
    const found = list.find(
      (c) => String(c?.provider || "").toUpperCase() === p.provider,
    );
    const isActive = !!found?.isActive && !activeTaken;
    if (isActive) activeTaken = true;
    // الـ default مسموح بيه فقط للكارت المختار، وكارت واحد بس
    const isDefault =
      isActive && found?.isDefault === "active" && !defaultTaken;
    if (isDefault) defaultTaken = true;
    const credentials = {};
    p.fields.forEach((f) => {
      credentials[f.key] = found?.credentials?.[f.key] ?? f.default ?? "";
    });
    const result = {
      provider: p.provider,
      title: found?.title || p.title,
      environment: found?.environment || "LIVE",
      credentials,
      isActive,
      isDefault: isDefault ? "active" : "inactive",
      percentageValue: found?.percentageValue ?? "",
      fixedValue: found?.fixedValue ?? "",
      tax: found?.tax ?? "",
    };
    // Geidea بيحتاج logoUrl كمان على مستوى الـ gateway نفسه
    if (p.provider === "GEIDEA") {
      result.logoUrl = found?.logoUrl ?? credentials.logoUrl ?? "";
    }
    return result;
  });
};

// Visa switch condition (Amount / Periodic) shown once under "Custom Gateways".
// Periodic is represented by either a weekday or a day of the month in the API.
const WEEK_DAYS = [
  "saturday",
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
];

const getVisaSwitchFormFields = (raw = {}) => {
  const savedVisaSwitch = raw.visaSwitch || {};
  let visaSwitchConditionType =
    savedVisaSwitch.conditionType || raw.visaSwitchConditionType || "none";
  let visaSwitchDayOfWeek =
    savedVisaSwitch.dayOfWeek ?? raw.visaSwitchDayOfWeek ?? "";
  let visaSwitchDayOfMonth =
    savedVisaSwitch.dayOfMonth ?? raw.visaSwitchDayOfMonth ?? "";
  const legacySwitchDate =
    savedVisaSwitch.switchDate ?? raw.visaSwitchDate ?? "";

  if (visaSwitchConditionType === "date") {
    if (/^\d{4}-\d{2}-\d{2}/.test(String(legacySwitchDate))) {
      visaSwitchConditionType = "day_of_month";
      visaSwitchDayOfMonth = String(legacySwitchDate).slice(8, 10);
    } else {
      visaSwitchConditionType = "day_of_week";
      visaSwitchDayOfWeek = legacySwitchDate;
    }
  }

  const normalizedDayOfWeek =
    typeof visaSwitchDayOfWeek === "string"
      ? visaSwitchDayOfWeek.toLowerCase()
      : visaSwitchDayOfWeek;

  // Periodic data "exists" if a weekday or a day of the month is saved.
  const hasWeekData =
    normalizedDayOfWeek !== "" &&
    normalizedDayOfWeek != null &&
    normalizedDayOfWeek !== 0;
  const hasMonthData =
    visaSwitchDayOfMonth !== "" &&
    visaSwitchDayOfMonth != null &&
    Number(visaSwitchDayOfMonth) > 0;
  const hasPeriodicData = hasWeekData || hasMonthData;

  if (hasPeriodicData) {
    // Keep the saved periodic type if it has data, otherwise infer it from the data.
    if (
      !(
        (visaSwitchConditionType === "day_of_week" && hasWeekData) ||
        (visaSwitchConditionType === "day_of_month" && hasMonthData)
      )
    ) {
      visaSwitchConditionType = hasWeekData ? "day_of_week" : "day_of_month";
    }
  }

  const isPeriodicType = ["day_of_week", "day_of_month"].includes(
    visaSwitchConditionType,
  );
  const savedVisaSwitchApplied =
    savedVisaSwitch.applied ?? raw.visaSwitchApplied;

  let visaSwitchApplied;
  if (hasPeriodicData) {
    // Periodic data exists -> switch is ON (user can still turn it off).
    visaSwitchApplied = true;
  } else if (isPeriodicType) {
    // Periodic type without any week/month value -> switch is OFF.
    visaSwitchApplied = false;
  } else if (typeof savedVisaSwitchApplied === "boolean") {
    visaSwitchApplied = savedVisaSwitchApplied;
  } else {
    visaSwitchApplied = visaSwitchConditionType !== "none";
  }

  return {
    visaSwitchConditionType,
    visaSwitchApplied,
    visaSwitchAmountThreshold:
      savedVisaSwitch.amountThreshold ?? raw.visaSwitchAmountThreshold ?? "",
    visaSwitchDayOfWeek: normalizedDayOfWeek ?? "",
    visaSwitchDayOfMonth: visaSwitchDayOfMonth ?? "",
  };
};

const GatewayExtras = ({ watch, setValue }) => {
  const conditionType = watch("visaSwitchConditionType") || "none";
  const conditionApplied =
    watch("visaSwitchApplied") ?? conditionType !== "none";
  const amountValue = watch("visaSwitchAmountThreshold");
  const dayOfWeek = watch("visaSwitchDayOfWeek");
  const dayOfMonth = watch("visaSwitchDayOfMonth");

  const amountOn = conditionApplied && conditionType === "amount";
  const periodicSelected = ["day_of_week", "day_of_month"].includes(
    conditionType,
  );
  const periodicEnabled = conditionApplied && periodicSelected;

  const [periodType, setPeriodType] = useState(
    conditionType === "day_of_month" ? "monthly" : "weekly",
  );

  useEffect(() => {
    if (conditionType === "day_of_week") setPeriodType("weekly");
    if (conditionType === "day_of_month") setPeriodType("monthly");
  }, [conditionType]);

  const setField = (name, value) =>
    setValue(name, value, { shouldDirty: true });

  const toggleAmount = (on) => {
    setField("visaSwitchApplied", on);
    if (on) {
      setField("visaSwitchConditionType", "amount");
      setField("visaSwitchDayOfWeek", "");
      setField("visaSwitchDayOfMonth", "");
    }
  };

  const togglePeriodic = (on) => {
    setField("visaSwitchApplied", on);
    if (on) {
      setField(
        "visaSwitchConditionType",
        periodType === "weekly" ? "day_of_week" : "day_of_month",
      );
      setField("visaSwitchAmountThreshold", "");
    }
  };

  const changePeriodType = (type) => {
    setPeriodType(type);
    setField(
      "visaSwitchConditionType",
      type === "weekly" ? "day_of_week" : "day_of_month",
    );
    setField("visaSwitchApplied", true);
    setField("visaSwitchDayOfWeek", "");
    setField("visaSwitchDayOfMonth", "");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Amount (disabled while Periodic is on) */}
      <div
        className={cn(
          "border rounded-lg p-4 bg-white space-y-3 transition-opacity",
          periodicEnabled && "opacity-50",
        )}
      >
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold text-gray-800">Amount</Label>
          <Switch
            checked={amountOn}
            disabled={periodicEnabled}
            onCheckedChange={toggleAmount}
          />
        </div>
        {amountOn && (
          <Input
            type="number"
            min="0"
            placeholder="Enter amount"
            value={amountValue ?? ""}
            onChange={(e) =>
              setField("visaSwitchAmountThreshold", e.target.value)
            }
            className="h-9"
          />
        )}
      </div>

      {/* Periodic (disabled while Amount is on) */}
      <div
        className={cn(
          "border rounded-lg p-4 bg-white space-y-3 transition-opacity",
          amountOn && "opacity-50",
        )}
      >
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold text-gray-800">
            Periodic
          </Label>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-gray-500">
              {periodicEnabled ? "Enabled" : "Disabled"}
            </span>
            <Switch
              checked={periodicEnabled}
              disabled={amountOn}
              onCheckedChange={togglePeriodic}
            />
          </div>
        </div>
        {periodicEnabled && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select value={periodType} onValueChange={changePeriodType}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>

            {periodType === "weekly" ? (
              <Select
                value={dayOfWeek || ""}
                onValueChange={(v) => {
                  setField("visaSwitchDayOfWeek", v);
                  setField("visaSwitchApplied", true);
                }}
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Select day" />
                </SelectTrigger>
                <SelectContent>
                  {WEEK_DAYS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                type="number"
                min="1"
                max="31"
                step="1"
                placeholder="Day of month (1-31)"
                value={dayOfMonth ?? ""}
                onChange={(e) => {
                  setField("visaSwitchDayOfMonth", e.target.value);
                  if (e.target.value !== "") {
                    setField("visaSwitchApplied", true);
                  }
                }}
                className="h-9"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const RestaurantAdd = () => {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [showFixedFees, setShowFixedFees] = useState(false);

  // بعض الـ APIs بترجع الـ Array على مستويات مختلفة (data.data.data / data.data / data)
  // الدالة دي بتدور على أول Array موجود عشان الكود ميعتمدش على شكل واحد بس
  const extractList = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.data?.data)) return payload.data.data;
    if (Array.isArray(payload?.data?.data?.data)) return payload.data.data.data;
    return [];
  };

  // جلب البيانات الخاصة بالقوائم المنسدلة (المطابخ مثلاً)
  const { data: selectData, isLoading: isLoadingSelect } = useQuery({
    queryKey: ["restaurantSelectData"],
    queryFn: async () => {
      const res = await api.get("/api/superadmin/restaurants/select");
      return res.data.data.data;
    },
  });

  // جلب قائمة الـ Sales النشطين لاختيار الـ Sales المسؤول عن المطعم
  const { data: salesData, isLoading: isLoadingSales } = useQuery({
    queryKey: ["activeSales"],
    queryFn: async () => {
      const res = await api.get("/api/superadmin/restaurants/sales/active");
      return extractList(res.data);
    },
  });

  // جلب قائمة الـ Cities النشطة لاختيار المدينة الخاصة بالمطعم
  const { data: citiesData, isLoading: isLoadingCities } = useQuery({
    queryKey: ["activeCities"],
    queryFn: async () => {
      const res = await api.get("/api/superadmin/zones/cities/active");
      return extractList(res.data);
    },
  });

  // جلب بيانات المطعم في حالة التعديل وفرد الـ Business Plans داخل الفورم
  const { data: fetchedData, isLoading: isFetching } = useQuery({
    queryKey: ["restaurant", id],
    queryFn: async () => {
      const { data } = await api.get(`/api/superadmin/restaurants/${id}`);
      const raw = data.data.data;

      let initialCuisineIds = [];
      if (Array.isArray(raw.cuisineId)) {
        initialCuisineIds = raw.cuisineId.map(String);
      } else if (Array.isArray(raw.cuisines)) {
        initialCuisineIds = raw.cuisines.map((c) => String(c.id));
      } else if (raw.cuisineId) {
        initialCuisineIds = [String(raw.cuisineId)];
      }

      // قراءة الـ businessPlans القادمة من السيرفر وتوزيعها على الـ Inputs لصفحة الـ Edit
      const plans = raw.businessPlans || [];
      const onlineWebPlan =
        plans.find((p) => p.platformType === "online_order_web") || {};
      const onlineAppPlan =
        plans.find((p) => p.platformType === "online_order_app") || {};
      const aggregatorPlan =
        plans.find((p) => p.platformType === "food_aggregator") || {};
      const mykeetoPlan = plans.find((p) => p.platformType === "mykeeto") || {};
      const posPlan = plans.find((p) => p.platformType === "pos") || {};

      // أخذ قيم الاشتراكات من أي خطة متاحة أو من الـ POS
      const activePlanSource = plans.length > 0 ? plans[0] : {};
      return {
        ...raw,
        cuisineId: initialCuisineIds,
        zoneId: String(raw.zoneId || ""),
        cityId: raw.cityId ? String(raw.cityId) : "",
        salesId: raw.salesId ? String(raw.salesId) : "",
        tags: Array.isArray(raw.tags) ? raw.tags.join(", ") : raw.tags,
        deliveryTimeUnit: raw.deliveryTimeUnit || "Minutes",
        status: raw.status || "active",
        operationStatus: raw.operationStatus || "active",
        type: raw.type || raw.restauranttype || "",
        likes: raw.likes || 0,
        facebookLink: raw.facebookLink || "",
        orderLink: raw.orderLink || "",
        iosApp: raw.iosApp || "",
        androidApp: raw.androidApp || "",
        ownerposition: raw.ownerposition || "",
        firstColor: raw.firstColor || "",
        secondColor: raw.secondColor || "",
        // ربط قيم الـ Business Plan بالـ inputs المؤقتة بالفورم لتعمل في الـ Edit تلقائياً
        online_web_commissionRate: onlineWebPlan.commissionRate || "",
        online_web_serviceFee: onlineWebPlan.serviceFee || "",

        online_app_commissionRate: onlineAppPlan.commissionRate || "",
        online_app_serviceFee: onlineAppPlan.serviceFee || "",

        aggregator_commissionRate: aggregatorPlan.commissionRate || "",
        aggregator_serviceFee: aggregatorPlan.serviceFee || "",

        mykeeto_commissionRate: mykeetoPlan.commissionRate || "",
        mykeeto_serviceFee: mykeetoPlan.serviceFee || "",

        aggregatorStatus: aggregatorPlan.aggregatorStatus !== "inactive",
        mykeetoStatus: mykeetoPlan.mykeetoStatus !== "inactive",

        isMonthlyActive: activePlanSource.isMonthlyActive || false,
        monthlyAmount: activePlanSource.monthlyAmount || "",
        isQuarterlyActive: activePlanSource.isQuarterlyActive || false,
        quarterlyAmount: activePlanSource.quarterlyAmount || "",
        isAnnuallyActive: activePlanSource.isAnnuallyActive || false,
        annuallyAmount: activePlanSource.annuallyAmount || "",
        pos_isOn: posPlan.isOn !== undefined ? posPlan.isOn : true,
        // Online Payment: الافتراضي enabled + System
        enableOnlinePayment: raw.enableOnlinePayment ?? false,
        paymentSystemActive:
          String(raw.paymentGatewayType || "").toUpperCase() !== "CUSTOM",
        paymentCredentials: buildCredentials(raw.paymentCredentials),
        // Visa switch: support both the new day keys and the legacy switchDate response.
        ...getVisaSwitchFormFields(raw),
      };
    },
    enabled: !!id && !state?.restaurantData,
  });

  const initialData = state?.restaurantData
    ? {
        ...state.restaurantData,
        ...getVisaSwitchFormFields(state.restaurantData),
      }
    : fetchedData;

  if (
    id &&
    (isFetching || isLoadingSelect || isLoadingSales || isLoadingCities)
  )
    return <LoadingSpinner />;

  return (
    <AddPage
      title="Restaurant"
      apiUrl="/api/superadmin/restaurants"
      queryKey="restaurants"
      fields={[]}
      initialData={initialData}
      onSuccessAction={() => navigate(-1)}
      transformPayload={(data) => {
        // 1. تنظيف الـ Tags لضمان إرسال Array نظيفة تماماً بدلاً من الصيغ الغريبة
        let formattedTags = [];
        if (typeof data.tags === "string" && data.tags.trim() !== "") {
          if (data.tags.includes("[") || data.tags.includes("]")) {
            formattedTags = [];
          } else {
            formattedTags = data.tags
              .split(",")
              .map((t) => t.trim())
              .filter((t) => t !== "");
          }
        } else if (Array.isArray(data.tags)) {
          formattedTags = data.tags;
        }

        // دالة مساعدة لضمان إرسال القيمة الفاضية كـ "0.00" لتجنب أخطاء الباكيند
        const formatAmount = (val) => {
          if (val === undefined || val === null || String(val).trim() === "") {
            return "0.00";
          }
          return String(val);
        };

        // 2. تجهيز الـ Subscription Fields المشتركة بين كل الخطط
        const subscriptionFields = {
          isMonthlyActive: !!data.isMonthlyActive,
          monthlyAmount: data.isMonthlyActive
            ? formatAmount(data.monthlyAmount)
            : "0.00",
          isQuarterlyActive: !!data.isQuarterlyActive,
          quarterlyAmount: data.isQuarterlyActive
            ? formatAmount(data.quarterlyAmount)
            : "0.00",
          isAnnuallyActive: !!data.isAnnuallyActive,
          annuallyAmount: data.isAnnuallyActive
            ? formatAmount(data.annuallyAmount)
            : "0.00",
        };

        // 3. بناء مصفوفة الـ businessPlans المتكاملة لإدراجها بالطلب الرئيسي
        const businessPlans = [
          {
            platformType: "online_order_web",
            commissionRate: formatAmount(data.online_web_commissionRate),
            serviceFee: formatAmount(data.online_web_serviceFee),
            ...subscriptionFields,
          },
          {
            platformType: "online_order_app",
            commissionRate: formatAmount(data.online_app_commissionRate),
            serviceFee: formatAmount(data.online_app_serviceFee),
            ...subscriptionFields,
          },
          {
            platformType: "food_aggregator",
            commissionRate: formatAmount(data.aggregator_commissionRate),
            serviceFee: formatAmount(data.aggregator_serviceFee),
            aggregatorStatus: data.aggregatorStatus ? "active" : "inactive",
            ...subscriptionFields,
          },
          {
            platformType: "mykeeto",
            commissionRate: formatAmount(data.mykeeto_commissionRate),
            serviceFee: formatAmount(data.mykeeto_serviceFee),
            mykeetoStatus: data.mykeetoStatus ? "active" : "inactive",
            ...subscriptionFields,
          },
          {
            platformType: "pos",
            commissionRate: "0.00",
            serviceFee: "0.00",
            isOn: data.pos_isOn !== undefined ? data.pos_isOn : true,
            ...subscriptionFields,
          },
        ];

        // Online Payment: لو System بنبعت مصفوفة فاضية، ولو Custom بنبعت الكارت المختار بس
        const systemActive =
          data.paymentSystemActive ??
          String(data.paymentGatewayType || "").toUpperCase() !== "CUSTOM";
        const paymentGatewayType = systemActive ? "System" : "Custom";
        const paymentCredentials = systemActive
          ? []
          : buildCredentials(data.paymentCredentials).filter((c) => c.isActive);

        // Visa switch condition: send only the value for the selected condition.
        // If the switch was turned off, clear the condition so it stays OFF after saving.
        const visaSwitchConditionType =
          data.visaSwitchApplied !== false &&
          ["amount", "day_of_week", "day_of_month"].includes(
            data.visaSwitchConditionType,
          )
            ? data.visaSwitchConditionType
            : "none";
        const amountThreshold = Number(data.visaSwitchAmountThreshold);
        const visaSwitchAmountThreshold =
          visaSwitchConditionType === "amount" &&
          data.visaSwitchAmountThreshold !== "" &&
          data.visaSwitchAmountThreshold != null &&
          Number.isFinite(amountThreshold)
            ? amountThreshold.toFixed(2)
            : null;
        const visaSwitchDayOfWeek =
          visaSwitchConditionType === "day_of_week" && data.visaSwitchDayOfWeek
            ? data.visaSwitchDayOfWeek
            : null;
        const dayOfMonth = Number(data.visaSwitchDayOfMonth);
        const visaSwitchDayOfMonth =
          visaSwitchConditionType === "day_of_month" &&
          data.visaSwitchDayOfMonth !== "" &&
          data.visaSwitchDayOfMonth != null &&
          Number.isInteger(dayOfMonth) &&
          dayOfMonth >= 1 &&
          dayOfMonth <= 31
            ? dayOfMonth
            : null;
        // 4. بناء الكائن النهائي المطابق تماماً للـ API الخاص بك
        const formattedData = {
          ...data,
          tags: formattedTags,
          operationStatus: data.operationStatus || "active",
          minDeliveryTime: String(data.minDeliveryTime || "0"),
          maxDeliveryTime: String(data.maxDeliveryTime || "0"),
          cuisineId: Array.isArray(data.cuisineId)
            ? data.cuisineId.map(String)
            : [],
          type: data.type,
          iosApp: data.iosApp || "",
          androidApp: data.androidApp || "",
          businessPlans: businessPlans, // الـ Array مفرودة هنا وجاهزة للإرسال في الـ Create والـ Edit
          enableOnlinePayment: data.enableOnlinePayment ?? false,
          paymentGatewayType,
          paymentCredentials,
          visaSwitchApplied: visaSwitchConditionType !== "none",
          visaSwitchConditionType,
          visaSwitchAmountThreshold,
          visaSwitchDayOfWeek,
          visaSwitchDayOfMonth,
        };

        if (isEdit) {
          if (!formattedData.password) {
            delete formattedData.password;
            delete formattedData.confirmPassword;
          }
        }

        // 5. إزالة الحقول المؤقتة لتنظيف الـ Payload المتجه للسيرفر
        const fieldsToRemove = [
          "online_web_commissionRate",
          "online_web_serviceFee",
          "online_app_commissionRate",
          "online_app_serviceFee",
          "aggregator_commissionRate",
          "aggregator_serviceFee",
          "mykeeto_commissionRate",
          "mykeeto_serviceFee",
          "aggregatorStatus",
          "mykeetoStatus",
          "isMonthlyActive",
          "monthlyAmount",
          "isQuarterlyActive",
          "quarterlyAmount",
          "isAnnuallyActive",
          "annuallyAmount",
          "pos_isOn",
          "paymentSystemActive",
          "visaSwitch", // الـ nested object بتاع الـ GET، بنبعت بداله المفاتيح المسطحة
          "visaSwitchDate",
        ];
        fieldsToRemove.forEach((f) => delete formattedData[f]);

        return formattedData;
      }}
    >
      {(methods) => {
        const {
          register,
          control,
          setValue,
          watch,
          getValues,
          formState: { errors, submitCount },
        } = methods;

        const selectedCuisines = watch("cuisineId") || [];
        const watchMonthly = watch("isMonthlyActive");
        const watchQuarterly = watch("isQuarterlyActive");
        const watchAnnually = watch("isAnnuallyActive");

        // Online Payment (الافتراضي: disabled on create, enabled on edit from server)
        const onlineEnabled = watch("enableOnlinePayment") ?? false;
        // Keeto (System) وأي Custom gateway ممنوع يتفعلوا مع بعض
        const systemActive =
          watch("paymentSystemActive") ??
          String(watch("paymentGatewayType") || "").toUpperCase() !== "CUSTOM";
        const credentials = buildCredentials(watch("paymentCredentials")).map(
          (c) =>
            systemActive ? { ...c, isActive: false, isDefault: "inactive" } : c,
        );
        const anySelected = systemActive || credentials.some((c) => c.isActive);

        const setPayment = (name, value) =>
          setValue(name, value, { shouldDirty: true });

        const updateCredential = (provider, patch) =>
          setPayment(
            "paymentCredentials",
            credentials.map((c) =>
              c.provider === provider ? { ...c, ...patch } : c,
            ),
          );

        const updateCredentialField = (provider, key, value) =>
          setPayment(
            "paymentCredentials",
            credentials.map((c) =>
              c.provider === provider
                ? {
                    ...c,
                    ...(c.provider === "GEIDEA" && key === "logoUrl"
                      ? { logoUrl: value }
                      : {}),
                    credentials: { ...c.credentials, [key]: value },
                  }
                : c,
            ),
          );

        // اختيار كارت Custom = تفعيله وتعطيل Keeto والباقي (والـ default بيتصفر لأي كارت اتقفل)
        const selectCredential = (provider, on) => {
          if (on) setPayment("paymentSystemActive", false);
          setPayment(
            "paymentCredentials",
            credentials.map((c) => {
              const isActive = c.provider === provider ? on : false;
              return {
                ...c,
                isActive,
                isDefault: isActive ? c.isDefault : "inactive",
              };
            }),
          );
        };

        // Default gateway: كارت واحد بس يكون "active"، وتقدر تقفله وتفتح غيره
        const setDefaultCredential = (provider, on) =>
          setPayment(
            "paymentCredentials",
            credentials.map((c) => ({
              ...c,
              isDefault: c.provider === provider && on ? "active" : "inactive",
            })),
          );

        // تفعيل Keeto = تعطيل كل الـ Custom cards، وتقدر تطفيه من غير ما تختار حاجة
        const toggleSystem = (on) => {
          setPayment("paymentSystemActive", on);
          if (on) {
            setPayment(
              "paymentCredentials",
              credentials.map((c) => ({
                ...c,
                isActive: false,
                isDefault: "inactive",
              })),
            );
          }
        };

        const [activeTab, setActiveTab] = useState("basic");

        // خريطة تربط كل حقل بالتاب الخاص به لمعرفة أين يوجد الخطأ
        const fieldsByTab = {
          basic: [
            "name",
            "nameAr",
            "nameFr",
            "email",
            "callcenterphone",
            "password",
            "type",
            "cuisineId",
            "tags",
            "likes",
            "facebookLink",
            "orderLink",
            "iosApp",
            "androidApp",
            "firstColor",
            "secondColor",
          ],
          business: [
            "ownerFirstName",
            "ownerLastName",
            "ownerPhone",
            "ownerposition",
            "confirmPassword",
            "minDeliveryTime",
            "maxDeliveryTime",
            "deliveryTimeUnit",
            "taxNumber",
            "taxExpireDate",
            "status",
            "operationStatus",
            "cityId",
          ],
          images: ["logo", "cover", "taxCertificate"],
          "business-plan": [
            "online_web_commissionRate",
            "online_web_serviceFee",
            "online_app_commissionRate",
            "online_app_serviceFee",
            "aggregator_commissionRate",
            "aggregator_serviceFee",
            "mykeeto_commissionRate",
            "mykeeto_serviceFee",
            "aggregatorStatus",
            "mykeetoStatus",
            "isMonthlyActive",
            "monthlyAmount",
            "isQuarterlyActive",
            "quarterlyAmount",
            "isAnnuallyActive",
            "annuallyAmount",
            "pos_isOn",
          ],
        };

        const tabHasError = (tabKey) =>
          fieldsByTab[tabKey]?.some((fieldName) => errors[fieldName]);

        // عند فشل الحفظ بسبب حقل مطلوب فاضي في تاب آخر، ننتقل تلقائياً لأول تاب فيه خطأ
        useEffect(() => {
          if (submitCount > 0) {
            const erroredTab = Object.keys(fieldsByTab).find((key) =>
              tabHasError(key),
            );
            if (erroredTab) setActiveTab(erroredTab);
          }
          // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [submitCount, errors]);

        const handleFileToBase64 = (e, fieldName) => {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onloadend = () => {
            setValue(fieldName, reader.result, { shouldDirty: true });
          };
          reader.readAsDataURL(file);
        };

        return (
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full mt-4"
          >
            <TabsList className={`grid w-full ${isEdit ? "grid-cols-5" : "grid-cols-4"} mb-8`}>
              <TabsTrigger type="button" value="basic" className="relative">
                General Info
                {tabHasError("basic") && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500" />
                )}
              </TabsTrigger>
              <TabsTrigger type="button" value="business" className="relative">
                Business Details
                {tabHasError("business") && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500" />
                )}
              </TabsTrigger>
              <TabsTrigger type="button" value="images" className="relative">
                Identity & Media
                {tabHasError("images") && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500" />
                )}
              </TabsTrigger>
              <TabsTrigger
                type="button"
                value="business-plan"
                className="relative"
              >
                Business Plan
                {tabHasError("business-plan") && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500" />
                )}
              </TabsTrigger>
              {isEdit && (
                <TabsTrigger
                  type="button"
                  value="online-payment"
                  className="relative"
                >
                  Online Payment
                </TabsTrigger>
              )}
            </TabsList>

            {/* 1. General Info */}
            <TabsContent
              value="basic"
              forceMount
              className="space-y-4 data-[state=inactive]:hidden"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Name (EN) *</Label>
                  <Input
                    {...register("name", { required: true })}
                    placeholder="Restaurant Name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Name (AR) *</Label>
                  <Input
                    {...register("nameAr", { required: true })}
                    placeholder="الاسم بالعربي"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Name (FR) *</Label>
                  <Input
                    {...register("nameFr", { required: true })}
                    placeholder="Nom en français"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    {...register("email", { required: true })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Call Center Phone</Label>
                  <Input
                    type="text"
                    {...register("callcenterphone", { required: false })}
                    placeholder="Call Center Phone"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Likes *</Label>
                  <Input
                    type="number"
                    {...register("likes", { required: true })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Facebook Link *</Label>
                  <Input
                    {...register("facebookLink", { required: true })}
                    placeholder="Facebook Link"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Order Link</Label>
                  <Input
                    {...register("orderLink", { required: false })}
                    placeholder="Order Link"
                  />
                </div>

                <div className="space-y-2">
                  <Label>iOS App Link</Label>
                  <Input
                    {...register("iosApp", { required: false })}
                    placeholder="https://apps.apple.com/..."
                  />
                </div>

                <div className="space-y-2">
                  <Label>Android App Link</Label>
                  <Input
                    {...register("androidApp", { required: false })}
                    placeholder="https://play.google.com/store/..."
                  />
                </div>

                <div className="space-y-2">
                  <Label>App Bundle ID</Label>
                  <Input
                    {...register("appBundleId", { required: false })}
                    placeholder="com.example.app"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Android Package Name</Label>
                  <Input
                    {...register("androidPackageName", { required: false })}
                    placeholder="com.example.android"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Apple App ID</Label>
                  <Input
                    {...register("appleAppId", { required: false })}
                    placeholder="123456789"
                  />
                </div>

                <div className="space-y-2">
                  <Label>First Color</Label>
                  <Input
                    {...register("firstColor", { required: false })}
                    placeholder="#000000 or Black"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Second Color</Label>
                  <Input
                    {...register("secondColor", { required: false })}
                    placeholder="#FFFFFF or White"
                  />
                </div>

                {!isEdit && (
                  <div className="space-y-2">
                    <Label>Password *</Label>
                    <Input
                      type="password"
                      {...register("password", { required: true })}
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Restaurant Type *</Label>
                  <Controller
                    name="type"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mega">
                            <div className="flex justify-between items-center w-full min-w-[180px]">
                              <span>Mega</span>
                              <span className="text-emerald-600 font-semibold">
                                +1M
                              </span>
                            </div>
                          </SelectItem>

                          <SelectItem value="super">
                            <div className="flex justify-between items-center w-full min-w-[180px]">
                              <span>Super</span>
                              <span className="text-emerald-600 font-semibold">
                                +250K
                              </span>
                            </div>
                          </SelectItem>

                          <SelectItem value="A">
                            <div className="flex justify-between items-center w-full min-w-[180px]">
                              <span>A</span>
                              <span className="text-emerald-600 font-semibold">
                                +100K
                              </span>
                            </div>
                          </SelectItem>

                          <SelectItem value="B">
                            <div className="flex justify-between items-center w-full min-w-[180px]">
                              <span>B</span>
                              <span className="text-emerald-600 font-semibold">
                                +25K
                              </span>
                            </div>
                          </SelectItem>

                          <SelectItem value="C">
                            <div className="flex justify-between items-center w-full min-w-[180px]">
                              <span>C</span>
                              <span className="text-emerald-600 font-semibold">
                                +1K
                              </span>
                            </div>
                          </SelectItem>

                          <SelectItem value="C-">
                            <div className="flex justify-between items-center w-full min-w-[180px]">
                              <span>C-</span>
                              <span className="text-red-600 font-semibold">
                                -1K
                              </span>
                            </div>
                          </SelectItem>
                          <SelectItem value="test">
                            <div className="flex justify-between items-center w-full min-w-[180px]">
                              <span>Test</span>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.type && (
                    <span className="text-xs text-red-500">
                      This field is required
                    </span>
                  )}
                </div>

                {/* Cuisine Types */}
                <div className="space-y-2 flex flex-col justify-end">
                  <Label>Cuisine Types *</Label>
                  <Controller
                    name="cuisineId"
                    control={control}
                    rules={{ required: true }}
                    defaultValue={[]}
                    render={({ field }) => {
                      const handleSelectChange = (cuisineId) => {
                        const currentValues = field.value || [];
                        if (currentValues.includes(cuisineId)) {
                          field.onChange(
                            currentValues.filter((id) => id !== cuisineId),
                          );
                        } else {
                          field.onChange([...currentValues, cuisineId]);
                        }
                      };

                      return (
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              className="w-full justify-between font-normal text-left h-10 px-3 text-sm rounded-md"
                            >
                              <div className="flex flex-wrap gap-1 max-w-[90%] overflow-hidden truncate">
                                {selectedCuisines.length > 0 ? (
                                  selectData?.allCuisines
                                    ?.filter((c) =>
                                      selectedCuisines.includes(String(c.id)),
                                    )
                                    ?.map((c) => (
                                      <Badge
                                        variant="secondary"
                                        key={c.id}
                                        className="text-[11px] font-normal px-1 h-5 flex items-center gap-1"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleSelectChange(String(c.id));
                                        }}
                                      >
                                        {c.name}
                                        <X className="h-3 w-3 opacity-60 hover:opacity-100" />
                                      </Badge>
                                    ))
                                ) : (
                                  <span className="text-muted-foreground text-sm">
                                    Select Cuisines
                                  </span>
                                )}
                              </div>
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent
                            className="w-[var(--radix-popover-trigger-width)] p-0"
                            align="start"
                          >
                            <Command>
                              <CommandInput
                                placeholder="Search cuisines..."
                                className="h-9 text-xs"
                              />
                              <CommandList>
                                <CommandEmpty className="p-2 text-xs text-center text-gray-500">
                                  No cuisines found.
                                </CommandEmpty>
                                <CommandGroup>
                                  {selectData?.allCuisines?.map((c) => (
                                    <CommandItem
                                      key={c.id}
                                      value={c.name}
                                      className="text-xs py-1.5 px-2 cursor-pointer"
                                      onSelect={() =>
                                        handleSelectChange(String(c.id))
                                      }
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-3.5 w-3.5",
                                          selectedCuisines.includes(
                                            String(c.id),
                                          )
                                            ? "opacity-100"
                                            : "opacity-0",
                                        )}
                                      />
                                      {c.name}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      );
                    }}
                  />
                  {errors.cuisineId && (
                    <span className="text-xs text-red-500">
                      This field is required
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Tags</Label>
                <Input
                  {...register("tags")}
                  placeholder="Pizza, Burger, Fast Food..."
                />
              </div>
            </TabsContent>

            {/* 2. Business Details */}
            <TabsContent
              value="business"
              forceMount
              className="space-y-4 data-[state=inactive]:hidden"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Responsible person Name *</Label>
                  <Input {...register("ownerFirstName", { required: true })} />
                </div>

                <div className="space-y-2">
                  <Label>Responsible person Phone *</Label>
                  <Input {...register("ownerPhone", { required: true })} />
                </div>
                <div className="space-y-2">
                  <Label>Responsible person Position *</Label>
                  <Input {...register("ownerposition", { required: true })} />
                </div>

                <div className="space-y-2">
                  <Label>City *</Label>
                  <Controller
                    name="cityId"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select City" />
                        </SelectTrigger>
                        <SelectContent>
                          {(Array.isArray(citiesData) ? citiesData : []).map(
                            (c) => (
                              <SelectItem key={c.id} value={String(c.id)}>
                                {c.name}
                              </SelectItem>
                            ),
                          )}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.cityId && (
                    <p className="text-xs text-red-500">City is required</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Sales Representative</Label>
                  <Controller
                    name="salesId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Sales" />
                        </SelectTrigger>
                        <SelectContent>
                          {(Array.isArray(salesData) ? salesData : []).map(
                            (s) => (
                              <SelectItem key={s.id} value={String(s.id)}>
                                {s.name}
                              </SelectItem>
                            ),
                          )}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                {isEdit && (
                  <>
                    <div className="space-y-2">
                      <Label>New Password</Label>
                      <Input
                        type="password"
                        placeholder="Leave blank to keep current"
                        {...register("password")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Confirm Password</Label>
                      <Input
                        type="password"
                        placeholder="Repeat new password"
                        {...register("confirmPassword", {
                          validate: (val) => {
                            const pwd = getValues("password");
                            if (!pwd) return true;
                            return val === pwd || "Passwords do not match";
                          },
                        })}
                      />
                      {errors.confirmPassword && (
                        <p className="text-xs text-red-500">
                          {errors.confirmPassword.message}
                        </p>
                      )}
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label>Min Delivery Time *</Label>
                  <Input
                    type="number"
                    {...register("minDeliveryTime", { required: true })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max Delivery Time *</Label>
                  <Input
                    type="number"
                    {...register("maxDeliveryTime", { required: true })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Time Unit *</Label>
                  <Controller
                    name="deliveryTimeUnit"
                    control={control}
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Minutes">Minutes</SelectItem>
                          <SelectItem value="Hours">Hours</SelectItem>
                          <SelectItem value="Days">Days</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Tax Number</Label>
                  <Input {...register("taxNumber")} />
                </div>
                <div className="space-y-2">
                  <Label>Tax Expire Date</Label>
                  <Input type="date" {...register("taxExpireDate")} />
                </div>
                <div className="space-y-2">
                  <Label>Status *</Label>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Operation Status *</Label>
                  <Controller
                    name="operationStatus"
                    control={control}
                    defaultValue="active"
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || "active"}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>
            </TabsContent>

            {/* 3. Identity & Media */}
            <TabsContent
              value="images"
              forceMount
              className="space-y-6 data-[state=inactive]:hidden"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 border rounded-lg space-y-2">
                  <Label className="text-blue-600 font-bold">
                    Restaurant Logo *
                  </Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileToBase64(e, "logo")}
                  />
                  {watch("logo") && (
                    <div className="relative w-32 h-32 border rounded-lg overflow-hidden bg-gray-50">
                      <img
                        src={watch("logo")}
                        alt="Logo Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <div className="p-4 border rounded-lg space-y-2">
                  <Label className="text-blue-600 font-bold">
                    Cover Image *
                  </Label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileToBase64(e, "cover")}
                  />
                  {watch("cover") && (
                    <div className="relative w-32 h-32 border rounded-lg overflow-hidden bg-gray-50">
                      <img
                        src={watch("cover")}
                        alt="Cover Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <div className="p-4 border rounded-lg space-y-2 col-span-full">
                  <Label className="text-blue-600 font-bold">
                    Tax Certificate (PDF or Image)
                  </Label>
                  <Input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => handleFileToBase64(e, "taxCertificate")}
                  />
                  {watch("taxCertificate") &&
                    !watch("taxCertificate").includes("application/pdf") && (
                      <div className="relative w-32 h-32 border rounded-lg overflow-hidden bg-gray-50">
                        <img
                          src={watch("taxCertificate")}
                          alt="Certificate Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                </div>
              </div>
            </TabsContent>

            {/* 4. Business Plan Tab المدمجة كلياً وبدون استدعاء أي APIs منفصلة */}
            <TabsContent
              value="business-plan"
              forceMount
              className="space-y-6 data-[state=inactive]:hidden"
            >
              <div className="border rounded-lg overflow-hidden bg-white text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="p-3 font-semibold text-gray-600 w-1/5">
                        Platform
                      </th>
                      <th className="p-3 font-semibold text-gray-700 text-center border-l">
                        Online Order (Web)
                      </th>
                      <th className="p-3 font-semibold text-gray-700 text-center border-l">
                        Online Order (App)
                      </th>
                      <th className="p-3 font-semibold text-gray-700 text-center border-l">
                        <div className="flex items-center justify-center gap-2">
                          <span>Aggregator</span>
                          <Controller
                            name="aggregatorStatus"
                            control={control}
                            render={({ field }) => (
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            )}
                          />
                        </div>
                      </th>
                      <th className="p-3 font-semibold text-gray-700 text-center border-l">
                        <div className="flex items-center justify-center gap-2">
                          <span>Mykeeto</span>
                          <Controller
                            name="mykeetoStatus"
                            control={control}
                            render={({ field }) => (
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            )}
                          />
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="p-3 font-medium text-gray-600 bg-gray-50/50">
                        Commission Rate (%)
                      </td>
                      <td className="p-2 border-l">
                        <Input
                          type="number"
                          step="0.01"
                          {...register("online_web_commissionRate")}
                          className="h-8 text-center"
                          placeholder="0.00"
                        />
                      </td>
                      <td className="p-2 border-l">
                        <Input
                          type="number"
                          step="0.01"
                          {...register("online_app_commissionRate")}
                          className="h-8 text-center"
                          placeholder="0.00"
                        />
                      </td>
                      <td className="p-2 border-l">
                        <Input
                          type="number"
                          step="0.01"
                          {...register("aggregator_commissionRate")}
                          className="h-8 text-center"
                          placeholder="0.00"
                        />
                      </td>
                      <td className="p-2 border-l">
                        <Input
                          type="number"
                          step="0.01"
                          {...register("mykeeto_commissionRate")}
                          className="h-8 text-center"
                          placeholder="0.00"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3 font-medium text-gray-600 bg-gray-50/50">
                        Service Fee
                      </td>
                      <td className="p-2 border-l">
                        <Input
                          type="number"
                          step="0.01"
                          {...register("online_web_serviceFee")}
                          className="h-8 text-center"
                          placeholder="0.00"
                        />
                      </td>
                      <td className="p-2 border-l">
                        <Input
                          type="number"
                          step="0.01"
                          {...register("online_app_serviceFee")}
                          className="h-8 text-center"
                          placeholder="0.00"
                        />
                      </td>
                      <td className="p-2 border-l">
                        <Input
                          type="number"
                          step="0.01"
                          {...register("aggregator_serviceFee")}
                          className="h-8 text-center"
                          placeholder="0.00"
                        />
                      </td>
                      <td className="p-2 border-l">
                        <Input
                          type="number"
                          step="0.01"
                          {...register("mykeeto_serviceFee")}
                          className="h-8 text-center"
                          placeholder="0.00"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="w-full text-xs"
                  onClick={(e) => {
                    e.preventDefault();
                    setShowFixedFees((v) => !v);
                  }}
                >
                  {showFixedFees ? "Hide" : "Show"} Fixed Fees & Subscriptions
                  (POS)
                </Button>
              </div>

              {(isEdit || showFixedFees) && (
                <div className="border rounded-lg p-4 bg-gray-50/30 space-y-4">
                  <div className="text-xs font-bold text-gray-700 border-b pb-2 uppercase tracking-wider">
                    Fixed Fees & Subscriptions (POS)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Monthly */}
                    <div className="bg-white p-3 border rounded-md flex flex-col justify-between space-y-3 shadow-sm">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-semibold text-gray-700">
                          Monthly
                        </Label>
                        <Controller
                          name="isMonthlyActive"
                          control={control}
                          render={({ field }) => (
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          )}
                        />
                      </div>
                      <div
                        className={`space-y-1 transition-opacity ${watchMonthly ? "opacity-100" : "opacity-40"}`}
                      >
                        <Label className="text-[11px] text-gray-500">
                          Amount
                        </Label>
                        <Input
                          type="number"
                          step="0.01"
                          disabled={!watchMonthly}
                          {...register("monthlyAmount")}
                          className="h-8"
                          placeholder="0.00"
                        />
                      </div>
                    </div>

                    {/* Quarterly */}
                    <div className="bg-white p-3 border rounded-md flex flex-col justify-between space-y-3 shadow-sm">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-semibold text-gray-700">
                          Quarterly
                        </Label>
                        <Controller
                          name="isQuarterlyActive"
                          control={control}
                          render={({ field }) => (
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          )}
                        />
                      </div>
                      <div
                        className={`space-y-1 transition-opacity ${watchQuarterly ? "opacity-100" : "opacity-40"}`}
                      >
                        <Label className="text-[11px] text-gray-500">
                          Amount
                        </Label>
                        <Input
                          type="number"
                          step="0.01"
                          disabled={!watchQuarterly}
                          {...register("quarterlyAmount")}
                          className="h-8"
                          placeholder="0.00"
                        />
                      </div>
                    </div>

                    {/* Annually */}
                    <div className="bg-white p-3 border rounded-md flex flex-col justify-between space-y-3 shadow-sm">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-semibold text-gray-700">
                          Annually
                        </Label>
                        <Controller
                          name="isAnnuallyActive"
                          control={control}
                          render={({ field }) => (
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          )}
                        />
                      </div>
                      <div
                        className={`space-y-1 transition-opacity ${watchAnnually ? "opacity-100" : "opacity-40"}`}
                      >
                        <Label className="text-[11px] text-gray-500">
                          Amount
                        </Label>
                        <Input
                          type="number"
                          step="0.01"
                          disabled={!watchAnnually}
                          {...register("annuallyAmount")}
                          className="h-8"
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* 5. Online Payment Tab */}
            <TabsContent
              value="online-payment"
              forceMount
              className="space-y-6 data-[state=inactive]:hidden"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                <div className="flex items-center justify-between border rounded-lg p-4 bg-white">
                  <div>
                    <Label className="text-sm font-semibold">
                      Enable Online Payment
                    </Label>
                    <p className="text-xs text-gray-500 mt-1">
                      Allow customers to pay online for this restaurant.
                    </p>
                  </div>
                  <Controller
                    name="enableOnlinePayment"
                    control={control}
                    defaultValue={false}
                    render={({ field }) => (
                      <Switch
                        checked={field.value ?? false}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                </div>

                {onlineEnabled && (
                  /* Keeto (System) */
                  <div
                    className={cn(
                      "flex items-center justify-between border rounded-lg p-4 bg-white transition-opacity",
                      systemActive && "border-primary ring-1 ring-primary/30",
                      anySelected && !systemActive && "opacity-50",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                        <CreditCard className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold">
                          Keeto (System)
                        </div>
                        <p className="text-xs text-gray-500">
                          Payments are processed through Keeto's system gateway.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-gray-500">
                        {systemActive ? "Selected" : "Select"}
                      </span>
                      <Switch
                        checked={systemActive}
                        onCheckedChange={toggleSystem}
                      />
                    </div>
                  </div>
                )}
              </div>

              {onlineEnabled && (
                <>
                  <div className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Custom Gateways
                  </div>

                  <GatewayExtras watch={watch} setValue={setValue} />

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {credentials.map((cred) => {
                      const meta = PAYMENT_PROVIDERS.find(
                        (p) => p.provider === cred.provider,
                      );
                      const dimmed = anySelected && !cred.isActive;
                      return (
                        <div
                          key={cred.provider}
                          className={cn(
                            "border rounded-lg p-4 bg-white space-y-4 transition-opacity",
                            cred.isActive &&
                              "border-primary ring-1 ring-primary/30",
                            dimmed && "opacity-50",
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <div className="text-sm font-bold text-gray-800">
                              {meta.label}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] text-gray-500">
                                {cred.isActive ? "Selected" : "Select"}
                              </span>
                              <Switch
                                checked={cred.isActive}
                                onCheckedChange={(v) =>
                                  selectCredential(cred.provider, v)
                                }
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between rounded-md bg-gray-50 px-3 py-2">
                            <span className="text-xs text-gray-600">
                              Default gateway
                            </span>
                            <Switch
                              checked={cred.isDefault === "active"}
                              disabled={!cred.isActive}
                              onCheckedChange={(v) =>
                                setDefaultCredential(cred.provider, v)
                              }
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <Label className="text-[11px] text-gray-500">
                                Title
                              </Label>
                              <Input
                                value={cred.title}
                                disabled={!cred.isActive}
                                onChange={(e) =>
                                  updateCredential(cred.provider, {
                                    title: e.target.value,
                                  })
                                }
                                className="h-9"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-[11px] text-gray-500">
                                Environment
                              </Label>
                              <Select
                                value={cred.environment}
                                disabled={!cred.isActive}
                                onValueChange={(v) =>
                                  updateCredential(cred.provider, {
                                    environment: v,
                                  })
                                }
                              >
                                <SelectTrigger className="h-9">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="LIVE">Live</SelectItem>
                                  <SelectItem value="TEST">Test</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            {meta.fields.map((f) => (
                              <div key={f.key} className="space-y-1">
                                <Label className="text-[11px] text-gray-500">
                                  {f.label}
                                </Label>
                                {f.type === "select" ? (
                                  <Select
                                    value={cred.credentials[f.key]}
                                    disabled={!cred.isActive}
                                    onValueChange={(v) =>
                                      updateCredentialField(
                                        cred.provider,
                                        f.key,
                                        v,
                                      )
                                    }
                                  >
                                    <SelectTrigger className="h-9">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {f.options.map((o) => (
                                        <SelectItem key={o} value={o}>
                                          {o}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                ) : (
                                  <Input
                                    type={f.secret ? "password" : "text"}
                                    autoComplete="off"
                                    value={cred.credentials[f.key]}
                                    disabled={!cred.isActive}
                                    onChange={(e) =>
                                      updateCredentialField(
                                        cred.provider,
                                        f.key,
                                        e.target.value,
                                      )
                                    }
                                    className="h-9"
                                  />
                                )}
                              </div>
                            ))}
                            {[
                              {
                                key: "percentageValue",
                                label: "Percentage Value",
                              },
                              { key: "fixedValue", label: "Fixed Value" },
                              { key: "tax", label: "Tax" },
                            ].map((field) => (
                              <div key={field.key} className="space-y-1">
                                <Label className="text-[11px] text-gray-500">
                                  {field.label}
                                </Label>
                                <Input
                                  type="number"
                                  step="any"
                                  value={cred[field.key]}
                                  disabled={!cred.isActive}
                                  onChange={(e) =>
                                    updateCredential(cred.provider, {
                                      [field.key]: e.target.value,
                                    })
                                  }
                                  className="h-9"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {!anySelected && (
                    <p className="text-xs text-amber-600">
                      No gateway is selected. Select Keeto or one of the custom
                      gateways.
                    </p>
                  )}
                </>
              )}
            </TabsContent>
          </Tabs>
        );
      }}
    </AddPage>
  );
};

export default RestaurantAdd;
