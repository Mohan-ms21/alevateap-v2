import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Plus, Search } from "lucide-react";

export default function Users() {
  const mockUsers = [
    { id: "USR-001", name: "Mohanraja Sivakumar", email: "mohanraja.sivakumar@serrala.com", role: "AP Manager", status: "Active", lastLogin: "2 hours ago" },
    { id: "USR-002", name: "Sarah Johnson", email: "sarah.johnson@serrala.com", role: "AP User", status: "Active", lastLogin: "1 day ago" },
    { id: "USR-003", name: "Mike Chen", email: "mike.chen@serrala.com", role: "Approver", status: "Active", lastLogin: "3 hours ago" },
    { id: "USR-004", name: "Emma Wilson", email: "emma.wilson@serrala.com", role: "Buyer", status: "Active", lastLogin: "5 days ago" },
    { id: "USR-005", name: "David Lee", email: "david.lee@serrala.com", role: "MDM User", status: "Inactive", lastLogin: "2 weeks ago" },
    { id: "USR-006", name: "Lisa Anderson", email: "lisa.anderson@serrala.com", role: "Requisitioner", status: "Active", lastLogin: "1 hour ago" },
  ];

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="space-y-6" data-testid="page-users">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Users & Roles</h1>
          <p className="text-muted-foreground mt-0.5 text-sm">Manage user access and permissions</p>
        </div>
        <Button size="sm" data-testid="button-add-user">
          <Plus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search users..." 
            className="pl-9 h-9"
            data-testid="input-search-users"
          />
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-medium">User</TableHead>
              <TableHead className="font-medium">Email</TableHead>
              <TableHead className="font-medium">Role</TableHead>
              <TableHead className="font-medium">Status</TableHead>
              <TableHead className="font-medium">Last Login</TableHead>
              <TableHead className="font-medium text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockUsers.map((user) => (
              <TableRow key={user.id} className="hover-elevate" data-testid={`row-user-${user.id}`}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.id}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{user.email}</TableCell>
                <TableCell>
                  <Badge variant="outline">{user.role}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={user.status === "Active" ? "default" : "secondary"}>
                    {user.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{user.lastLogin}</TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="outline" data-testid={`button-edit-${user.id}`}>
                    Edit
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
