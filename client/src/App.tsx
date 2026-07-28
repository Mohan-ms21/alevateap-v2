import { Switch, Route, Redirect, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import TopNav from "@/components/TopNav";
import { PageLoaderProvider } from "@/components/PageLoader";
import { GuideManagerProvider, HelpButton } from "@/components/GuideManager";
import { RoleImpersonationProvider, useRoleImpersonation } from "@/context/RoleImpersonationContext";
import AccessDenied from "@/pages/AccessDenied";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Invoices from "@/pages/Invoices";
import InvoiceDetail from "@/pages/InvoiceDetail";
import DocumentComparison from "@/pages/DocumentComparison";
import Approvals from "@/pages/Approvals";
import Exceptions from "@/pages/Exceptions";
import Analytics from "@/pages/Analytics";
import Onboarding from "@/pages/Onboarding";
import BusinessRules from "@/pages/BusinessRules";
import AIInsights from "@/pages/AIInsights";
import Suppliers from "@/pages/Suppliers";
import PurchaseOrders from "@/pages/PurchaseOrders";
import ChartOfAccounts from "@/pages/ChartOfAccounts";
import TaxCodes from "@/pages/TaxCodes";
import MasterDataLanding from "@/pages/MasterDataLanding";
import GLAccountsList from "@/pages/master-data/GLAccountsList";
import GLAccountDetail from "@/pages/master-data/GLAccountDetail";
import CurrenciesList from "@/pages/master-data/CurrenciesList";
import CurrencyDetail from "@/pages/master-data/CurrencyDetail";
import PaymentMethodsList from "@/pages/master-data/PaymentMethodsList";
import PaymentMethodDetail from "@/pages/master-data/PaymentMethodDetail";
import PaymentTermsList from "@/pages/master-data/PaymentTermsList";
import PaymentTermDetail from "@/pages/master-data/PaymentTermDetail";
import TaxCodesList from "@/pages/master-data/TaxCodesList";
import TaxCodeDetail from "@/pages/master-data/TaxCodeDetail";
import OrderNumbersList from "@/pages/master-data/OrderNumbersList";
import OrderNumberDetail from "@/pages/master-data/OrderNumberDetail";
import WBSElementsList from "@/pages/master-data/WBSElementsList";
import WBSElementDetail from "@/pages/master-data/WBSElementDetail";
import CostCentersList from "@/pages/master-data/CostCentersList";
import CostCenterDetail from "@/pages/master-data/CostCenterDetail";
import ProfitCentersList from "@/pages/master-data/ProfitCentersList";
import ProfitCenterDetail from "@/pages/master-data/ProfitCenterDetail";
import UOMConversionsList from "@/pages/master-data/UOMConversionsList";
import UOMConversionDetail from "@/pages/master-data/UOMConversionDetail";
import Users from "@/pages/Users";
import Settings from "@/pages/Settings";
import Agents from "@/pages/Agents";
import CreateInvoice from "@/pages/CreateInvoice";
import SupplierProfile from "@/pages/SupplierProfile";
import PODetail from "@/pages/PODetail";

import GlobalSettings from "@/pages/settings/GlobalSettings";
import FieldSettings from "@/pages/settings/FieldSettings";
import ERPIntegration from "@/pages/settings/ERPIntegration";
import EntitiesList from "@/pages/master-data/EntitiesList";
import EntityDetail from "@/pages/master-data/EntityDetail";
import UsersRoles from "@/pages/settings/UsersRoles";
import MasterData from "@/pages/settings/MasterData";
import GLAccounts from "@/pages/settings/master-data/GLAccounts";
import CostCenters from "@/pages/settings/master-data/CostCenters";
import ProfitCenters from "@/pages/settings/master-data/ProfitCenters";
import OrderNumbers from "@/pages/settings/master-data/OrderNumbers";
import WBSElements from "@/pages/settings/master-data/WBSElements";
import MasterDataTaxCodes from "@/pages/settings/master-data/TaxCodes";
import Currencies from "@/pages/settings/master-data/Currencies";
import PaymentMethods from "@/pages/settings/master-data/PaymentMethods";
import PaymentTerms from "@/pages/settings/master-data/PaymentTerms";
import SetupReadiness from "@/pages/SetupReadiness";
import { SettingsProvider } from "@/context/SettingsContext";
import { FieldSettingsProvider } from "@/context/FieldSettingsContext";
import { VersionProvider } from "@/context/VersionContext";
import { ApprovalStoreProvider } from "@/context/ApprovalStoreContext";
import VersionHistory from "@/pages/VersionHistory";
import ChangeTracker from "@/components/ChangeTracker";

function LocationGuard({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { canViewRoute, isAdmin } = useRoleImpersonation();
  if (!isAdmin && !canViewRoute(location)) {
    return <AccessDenied />;
  }
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/invoices" component={Invoices} />
      <Route path="/invoices/create" component={CreateInvoice} />
      <Route path="/invoices/:id/analyze" component={DocumentComparison} />
      <Route path="/invoices/:id">{(params) => <InvoiceDetail key={params?.id ?? "default"} />}</Route>
      <Route path="/approvals" component={Approvals} />
      <Route path="/exceptions" component={Exceptions} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/rules" component={BusinessRules} />
      <Route path="/agents" component={Agents} />
      <Route path="/insights" component={AIInsights} />
      <Route path="/suppliers/:supplierId" component={SupplierProfile} />
      <Route path="/suppliers" component={Suppliers} />
      <Route path="/purchase-orders/:poId" component={PODetail} />
      <Route path="/purchase-orders" component={PurchaseOrders} />
      <Route path="/master-data/gl-accounts/:accountId" component={GLAccountDetail} />
      <Route path="/master-data/gl-accounts" component={GLAccountsList} />
      <Route path="/master-data/currencies/:currencyId" component={CurrencyDetail} />
      <Route path="/master-data/currencies" component={CurrenciesList} />
      <Route path="/master-data/payment-methods/:methodId" component={PaymentMethodDetail} />
      <Route path="/master-data/payment-methods" component={PaymentMethodsList} />
      <Route path="/master-data/payment-terms/:termId" component={PaymentTermDetail} />
      <Route path="/master-data/payment-terms" component={PaymentTermsList} />
      <Route path="/master-data/tax-codes/:taxCodeId" component={TaxCodeDetail} />
      <Route path="/master-data/tax-codes" component={TaxCodesList} />
      <Route path="/master-data/internal-orders/:orderId" component={OrderNumberDetail} />
      <Route path="/master-data/internal-orders" component={OrderNumbersList} />
      <Route path="/master-data/order-numbers/:orderId">{(params: { orderId: string }) => <Redirect to={`/master-data/internal-orders/${params.orderId}`} />}</Route>
      <Route path="/master-data/order-numbers">{() => <Redirect to="/master-data/internal-orders" />}</Route>
      <Route path="/master-data/wbs-elements/:wbsId" component={WBSElementDetail} />
      <Route path="/master-data/wbs-elements" component={WBSElementsList} />
      <Route path="/master-data/cost-centers/:centerId" component={CostCenterDetail} />
      <Route path="/master-data/cost-centers" component={CostCentersList} />
      <Route path="/master-data/profit-centers/:centerId" component={ProfitCenterDetail} />
      <Route path="/master-data/profit-centers" component={ProfitCentersList} />
      <Route path="/master-data/uom-conversions/:ruleId" component={UOMConversionDetail} />
      <Route path="/master-data/uom-conversions" component={UOMConversionsList} />
      <Route path="/master-data/entities/:entityId" component={EntityDetail} />
      <Route path="/master-data/entities" component={EntitiesList} />
      <Route path="/master-data" component={MasterDataLanding} />
      <Route path="/chart-of-accounts" component={ChartOfAccounts} />
      <Route path="/tax-codes" component={TaxCodes} />
      <Route path="/users" component={Users} />
      <Route path="/settings" component={Settings} />
      <Route path="/settings/global" component={GlobalSettings} />
      <Route path="/settings/fields" component={FieldSettings} />
      <Route path="/settings/erp-integration" component={ERPIntegration} />
      <Route path="/settings/entity-management">{() => <Redirect to="/master-data/entities" />}</Route>
      <Route path="/settings/users-roles" component={UsersRoles} />
      <Route path="/settings/readiness" component={SetupReadiness} />
      <Route path="/settings/master-data" component={MasterData} />
      <Route path="/settings/master-data/gl-accounts" component={GLAccounts} />
      <Route path="/settings/master-data/cost-centers" component={CostCenters} />
      <Route path="/settings/master-data/profit-centers" component={ProfitCenters} />
      <Route path="/settings/master-data/internal-orders" component={OrderNumbers} />
      <Route path="/settings/master-data/order-numbers">{() => <Redirect to="/settings/master-data/internal-orders" />}</Route>
      <Route path="/settings/master-data/wbs-elements" component={WBSElements} />
      <Route path="/settings/master-data/tax-codes" component={MasterDataTaxCodes} />
      <Route path="/settings/master-data/currencies" component={Currencies} />
      <Route path="/settings/master-data/payment-methods" component={PaymentMethods} />
      <Route path="/settings/master-data/payment-terms" component={PaymentTerms} />
      <Route path="/version-history" component={VersionHistory} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const style = {
    "--sidebar-width": "14rem",
    "--sidebar-width-icon": "3.5rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <RoleImpersonationProvider>
      <SettingsProvider>
      <FieldSettingsProvider>
      <VersionProvider>
      <ApprovalStoreProvider>
      <TooltipProvider>
        <PageLoaderProvider>
          <GuideManagerProvider>
            <SidebarProvider style={style as React.CSSProperties} defaultOpen={false}>
              <div className="flex h-screen w-full">
                <AppSidebar />
                <div className="flex flex-col flex-1 overflow-hidden">
                  <TopNav />
                  <ChangeTracker />
                  <main className="flex-1 overflow-y-auto p-4">
                    <LocationGuard>
                      <Router />
                    </LocationGuard>
                  </main>
                </div>
              </div>
            </SidebarProvider>
            <Toaster />
          </GuideManagerProvider>
        </PageLoaderProvider>
      </TooltipProvider>
      </ApprovalStoreProvider>
      </VersionProvider>
      </FieldSettingsProvider>
      </SettingsProvider>
      </RoleImpersonationProvider>
    </QueryClientProvider>
  );
}
