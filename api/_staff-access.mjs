import { findViewerCourseIds } from './_booking-viewers.mjs';
import { requestSupabase } from './_supabase-request.mjs';

async function findCaller(authorizationHeader) {
    const token = (authorizationHeader ?? '').replace(/^Bearer /, '').trim();
    if (!token) return null;
    const response = await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, {
        headers: { apikey: process.env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${token}` }
    });
    if (!response.ok) return null;
    const caller = await response.json();
    return caller.id ? caller : null;
}

// Same rule as the admin sidebar: admins, or employees who can manage enrollments.
async function isBookingStaff(callerId) {
    const [profile] = await requestSupabase(`/rest/v1/profiles?id=eq.${callerId}&select=role`);
    if (profile?.role === 'admin') return true;
    if (profile?.role !== 'employee') return false;

    const [permissions] = await requestSupabase(
        `/rest/v1/permissions?user_id=eq.${callerId}&select=can_manage_enrollments`
    );
    return permissions?.can_manage_enrollments === true;
}

// Returns null for no access. courseIds is null when every course is visible.
export async function resolveBookingAccess(authorizationHeader) {
    const caller = await findCaller(authorizationHeader);
    if (!caller) return null;
    if (await isBookingStaff(caller.id)) return { canDelete: true, courseIds: null };

    const courseIds = findViewerCourseIds(caller);
    return courseIds ? { canDelete: false, courseIds } : null;
}
