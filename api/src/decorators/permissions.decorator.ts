import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';

export interface PermissionRequirement {
  resource: string;
  action: string;
}

export const RequirePermissions = (...permissions: PermissionRequirement[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

// Convenience decorators for common permission patterns
export const RequireTaskCreate = () =>
  RequirePermissions({ resource: 'task', action: 'create' });

export const RequireTaskRead = () =>
  RequirePermissions({ resource: 'task', action: 'read' });

export const RequireTaskUpdate = () =>
  RequirePermissions({ resource: 'task', action: 'update' });

export const RequireTaskDelete = () =>
  RequirePermissions({ resource: 'task', action: 'delete' });

export const RequireUserCreate = () =>
  RequirePermissions({ resource: 'user', action: 'create' });

export const RequireAuditRead = () =>
  RequirePermissions({ resource: 'audit_log', action: 'read' });
