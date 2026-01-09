import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import { Plus, Users, Shield, Key, Search, Pencil, Trash2, Mail } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: "active" | "inactive" | "pending";
  lastLogin: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
  usersCount: number;
  permissions: string[];
}

const usersData: User[] = [
  { id: "1", name: "Mohan Kumar", email: "mohan@serrala.com", role: "AP Manager", department: "Finance", status: "active", lastLogin: "2 hours ago" },
  { id: "2", name: "Sarah Johnson", email: "sarah.johnson@serrala.com", role: "AP Specialist", department: "Finance", status: "active", lastLogin: "1 day ago" },
  { id: "3", name: "Mike Chen", email: "mike.chen@serrala.com", role: "Approver", department: "Operations", status: "active", lastLogin: "3 hours ago" },
  { id: "4", name: "Emma Wilson", email: "emma.wilson@serrala.com", role: "AP Specialist", department: "Finance", status: "inactive", lastLogin: "1 week ago" },
  { id: "5", name: "David Lee", email: "david.lee@serrala.com", role: "Buyer", department: "Procurement", status: "active", lastLogin: "5 hours ago" },
  { id: "6", name: "Lisa Wang", email: "lisa.wang@serrala.com", role: "Requisitioner", department: "Operations", status: "active", lastLogin: "1 hour ago" },
  { id: "7", name: "James Thompson", email: "james.thompson@serrala.com", role: "Admin", department: "IT", status: "active", lastLogin: "30 mins ago" },
  { id: "8", name: "Rachel Green", email: "rachel.green@serrala.com", role: "MDM Specialist", department: "Finance", status: "active", lastLogin: "4 hours ago" },
];

const rolesData: Role[] = [
  { id: "1", name: "AP Specialist", description: "Day-to-day invoice processing, exception handling, resolve discrepancies", usersCount: 8, permissions: ["view_invoices", "edit_invoices", "resolve_exceptions"] },
  { id: "2", name: "AP Manager", description: "Team oversight, AP configuration, escalation handling, reporting", usersCount: 2, permissions: ["view_invoices", "approve_invoices", "manage_rules", "manage_users", "view_reports"] },
  { id: "3", name: "Admin", description: "System configuration, integration management, user administration", usersCount: 1, permissions: ["manage_system", "manage_integrations", "manage_users", "view_audit_logs"] },
  { id: "4", name: "Approver", description: "Approve invoices within delegation limits, review exceptions", usersCount: 15, permissions: ["view_invoices", "approve_invoices", "view_exceptions"] },
  { id: "5", name: "Buyer", description: "Create and manage purchase orders, vendor relationships", usersCount: 6, permissions: ["view_invoices", "view_pos", "create_pos", "manage_vendors"] },
  { id: "6", name: "Requisitioner", description: "Create purchase requisitions, track order status", usersCount: 12, permissions: ["view_invoices", "create_requisitions", "view_pos"] },
  { id: "7", name: "MDM Specialist", description: "Manage master data (vendors, GL accounts, cost centers, tax codes)", usersCount: 3, permissions: ["manage_master_data", "view_invoices", "manage_vendors"] },
];

export default function UsersRoles() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);

  const filteredUsers = usersData.filter(
    (u) => u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: User["status"]) => {
    switch (status) {
      case "active": return <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Active</Badge>;
      case "inactive": return <Badge variant="outline">Inactive</Badge>;
      case "pending": return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6" data-testid="page-users-roles">
      <SettingsBreadcrumb items={[{ label: "User & Roles" }]} />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">User & Roles</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage users, roles, and access permissions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-muted"><Users className="h-5 w-5" /></div>
            <div>
              <p className="text-2xl font-bold">{usersData.length}</p>
              <p className="text-sm text-muted-foreground">Total Users</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-muted"><Shield className="h-5 w-5" /></div>
            <div>
              <p className="text-2xl font-bold">{rolesData.length}</p>
              <p className="text-sm text-muted-foreground">Roles</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-muted"><Users className="h-5 w-5" /></div>
            <div>
              <p className="text-2xl font-bold">{usersData.filter(u => u.status === "active").length}</p>
              <p className="text-sm text-muted-foreground">Active Users</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-muted"><Key className="h-5 w-5" /></div>
            <div>
              <p className="text-2xl font-bold">{usersData.filter(u => u.status === "pending").length}</p>
              <p className="text-sm text-muted-foreground">Pending Invites</p>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <Tabs defaultValue="users" className="w-full">
            <div className="flex items-center justify-between mb-4">
              <TabsList>
                <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
                <TabsTrigger value="roles" data-testid="tab-roles">Roles</TabsTrigger>
                <TabsTrigger value="permissions" data-testid="tab-permissions">Permissions</TabsTrigger>
              </TabsList>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 w-64"
                    data-testid="input-search-users"
                  />
                </div>
              </div>
            </div>

            <TabsContent value="users">
              <div className="flex justify-end mb-4">
                <Button size="sm" onClick={() => setIsUserDialogOpen(true)} data-testid="button-add-user">
                  <Plus className="h-4 w-4 mr-2" />
                  Invite User
                </Button>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id} data-testid={`row-user-${user.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>{user.name.split(" ").map(n => n[0]).join("")}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant="outline">{user.role}</Badge></TableCell>
                      <TableCell>{user.department}</TableCell>
                      <TableCell>{getStatusBadge(user.status)}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">{user.lastLogin}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-edit-user-${user.id}`}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-delete-user-${user.id}`}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="roles">
              <div className="flex justify-end mb-4">
                <Button size="sm" onClick={() => setIsRoleDialogOpen(true)} data-testid="button-add-role">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Role
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {rolesData.map((role) => (
                  <Card key={role.id} className="p-4 hover-elevate" data-testid={`card-role-${role.id}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="p-2 rounded-md bg-muted"><Shield className="h-4 w-4" /></div>
                      <Badge variant="secondary">{role.usersCount} users</Badge>
                    </div>
                    <h3 className="font-semibold">{role.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{role.description}</p>
                    <div className="flex flex-wrap gap-1 mt-3">
                      {role.permissions.slice(0, 2).map((perm) => (
                        <span key={perm} className="text-xs bg-muted px-2 py-0.5 rounded">{perm.replace("_", " ")}</span>
                      ))}
                      {role.permissions.length > 2 && (
                        <span className="text-xs text-muted-foreground">+{role.permissions.length - 2}</span>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="permissions">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">Configure granular permissions for each role</p>
                {["Invoices", "Approvals", "Exceptions", "Reports", "Settings"].map((category) => (
                  <Card key={category} className="p-4">
                    <h4 className="font-medium mb-3">{category}</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {["View", "Create", "Edit", "Delete"].map((action) => (
                        <div key={action} className="flex items-center gap-2">
                          <Checkbox id={`${category}-${action}`} defaultChecked={action === "View"} />
                          <Label htmlFor={`${category}-${action}`} className="text-sm cursor-pointer">{action}</Label>
                        </div>
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardHeader>
      </Card>

      <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite User</DialogTitle>
            <DialogDescription>Send an invitation to add a new user</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="user-email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="user-email" type="email" placeholder="user@company.com" className="pl-9" data-testid="input-user-email" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-role">Role</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
                <SelectContent>
                  {rolesData.map((role) => (
                    <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-dept">Department</Label>
              <Input id="user-dept" placeholder="e.g., Finance" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUserDialogOpen(false)} data-testid="button-cancel-user">Cancel</Button>
            <Button data-testid="button-submit-user">Send Invitation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Role</DialogTitle>
            <DialogDescription>Define a new role with specific permissions</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="role-name">Role Name</Label>
              <Input id="role-name" placeholder="e.g., Senior AP Specialist" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role-desc">Description</Label>
              <Input id="role-desc" placeholder="Brief description of this role" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRoleDialogOpen(false)} data-testid="button-cancel-role">Cancel</Button>
            <Button data-testid="button-submit-role">Create Role</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
