import { apiSuccess, handleApiError } from '@/lib/api-utils';
import { requireAdmin } from '@/lib/auth-helpers';
import { getAdminDashboardStats } from '@/lib/services/stats.service';

/**
 * Returns aggregated dashboard statistics (ADMIN only).
 */
export async function GET() {
  try {
    await requireAdmin();
    const stats = await getAdminDashboardStats();
    return apiSuccess(stats);
  } catch (error) {
    return handleApiError(error);
  }
}
