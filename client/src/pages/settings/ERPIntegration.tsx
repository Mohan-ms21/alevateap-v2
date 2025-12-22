import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import { Link2, Check, AlertCircle, RefreshCw, Settings2 } from "lucide-react";

interface ERPSystem {
  id: string;
  name: string;
  logo: string;
  status: "connected" | "disconnected" | "error";
  lastSync?: string;
}

const erpSystems: ERPSystem[] = [
  { id: "sap", name: "SAP S/4HANA", logo: "SAP", status: "connected", lastSync: "2 hours ago" },
  { id: "oracle", name: "Oracle ERP Cloud", logo: "Oracle", status: "disconnected" },
  { id: "dynamics", name: "Microsoft Dynamics 365", logo: "MS", status: "disconnected" },
  { id: "netsuite", name: "Oracle NetSuite", logo: "NS", status: "disconnected" },
];

export default function ERPIntegration() {
  const [selectedERP, setSelectedERP] = useState("sap");
  const [autoSync, setAutoSync] = useState(true);

  const getStatusBadge = (status: ERPSystem["status"]) => {
    switch (status) {
      case "connected":
        return <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"><Check className="h-3 w-3 mr-1" />Connected</Badge>;
      case "error":
        return <Badge variant="destructive"><AlertCircle className="h-3 w-3 mr-1" />Error</Badge>;
      default:
        return <Badge variant="outline">Not Connected</Badge>;
    }
  };

  return (
    <div className="space-y-6" data-testid="page-erp-integration">
      <SettingsBreadcrumb items={[{ label: "ERP Integration" }]} />

      <div>
        <h1 className="text-2xl font-semibold">ERP Integration</h1>
        <p className="text-muted-foreground text-sm mt-1">Connect and configure your ERP system integrations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {erpSystems.map((erp) => (
          <Card 
            key={erp.id} 
            className={`p-4 cursor-pointer hover-elevate ${selectedERP === erp.id ? "border-foreground" : ""}`}
            onClick={() => setSelectedERP(erp.id)}
            data-testid={`card-erp-${erp.id}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="h-10 w-10 rounded bg-muted flex items-center justify-center font-bold text-sm">
                {erp.logo}
              </div>
              {getStatusBadge(erp.status)}
            </div>
            <h3 className="font-medium">{erp.name}</h3>
            {erp.lastSync && (
              <p className="text-xs text-muted-foreground mt-1">Last sync: {erp.lastSync}</p>
            )}
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>SAP S/4HANA Configuration</CardTitle>
              <CardDescription>Configure your SAP integration settings</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" data-testid="button-sync-now">
                <RefreshCw className="h-4 w-4 mr-2" />
                Sync Now
              </Button>
              <Button variant="outline" size="sm" data-testid="button-test-connection">
                <Settings2 className="h-4 w-4 mr-2" />
                Test Connection
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="connection" className="w-full">
            <TabsList>
              <TabsTrigger value="connection" data-testid="tab-connection">Connection</TabsTrigger>
              <TabsTrigger value="mapping" data-testid="tab-mapping">Field Mapping</TabsTrigger>
              <TabsTrigger value="sync" data-testid="tab-sync">Sync Settings</TabsTrigger>
            </TabsList>
            
            <TabsContent value="connection" className="space-y-4 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sap-host">SAP Host URL</Label>
                  <Input id="sap-host" value="https://sap-s4hana.company.com" readOnly />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sap-client">Client ID</Label>
                  <Input id="sap-client" value="100" readOnly />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sap-user">Service User</Label>
                  <Input id="sap-user" value="AP_INTEGRATION" readOnly />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sap-auth">Authentication</Label>
                  <Input id="sap-auth" value="OAuth 2.0" readOnly />
                </div>
              </div>
              <Button variant="outline" data-testid="button-edit-connection">Edit Connection Settings</Button>
            </TabsContent>

            <TabsContent value="mapping" className="space-y-4 mt-4">
              <p className="text-sm text-muted-foreground">
                Configure how Alevate AP fields map to your SAP document fields.
              </p>
              <div className="space-y-3">
                {[
                  { local: "Invoice Number", sap: "BELNR" },
                  { local: "Vendor", sap: "LIFNR" },
                  { local: "Amount", sap: "WRBTR" },
                  { local: "Currency", sap: "WAERS" },
                  { local: "Document Date", sap: "BLDAT" },
                ].map((mapping) => (
                  <div key={mapping.local} className="flex items-center gap-4 p-3 rounded-md bg-muted/50">
                    <span className="flex-1 font-medium">{mapping.local}</span>
                    <Link2 className="h-4 w-4 text-muted-foreground" />
                    <span className="flex-1 font-mono text-sm">{mapping.sap}</span>
                  </div>
                ))}
              </div>
              <Button variant="outline" data-testid="button-edit-mappings">Edit Mappings</Button>
            </TabsContent>

            <TabsContent value="sync" className="space-y-4 mt-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="auto-sync">Automatic Sync</Label>
                    <p className="text-sm text-muted-foreground">Automatically sync data with SAP</p>
                  </div>
                  <Switch id="auto-sync" checked={autoSync} onCheckedChange={setAutoSync} data-testid="switch-auto-sync" />
                </div>
                
                {autoSync && (
                  <div className="space-y-2">
                    <Label>Sync Frequency</Label>
                    <div className="flex gap-2">
                      {["Every 15 min", "Every hour", "Every 4 hours", "Daily"].map((freq) => (
                        <Button key={freq} variant="outline" size="sm" className={freq === "Every hour" ? "border-foreground" : ""}>
                          {freq}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Data to Sync</Label>
                  <div className="space-y-2">
                    {["Vendors", "GL Accounts", "Cost Centers", "Purchase Orders", "Tax Codes"].map((item) => (
                      <div key={item} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                        <span>{item}</span>
                        <Switch defaultChecked />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
