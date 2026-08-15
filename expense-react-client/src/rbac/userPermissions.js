import { useSelector } from "react-redux";

export const ROLE_PERMISSIONS = {
    admin: {
        canCreateUsers: true,
        canUpdateUsers: true,
        canDeleteUsers: true,
        canViewUsers: true,
        canCreateGroups: true,
        canUpdateGroups: true,
        canDeleteGroups: true,
        canViewGroups: true,
    },
    viewer: {
        canCreateUsers: false,
        canUpdateUsers: false,
        canDeleteUsers: false,
        canViewUsers: true,
        canCreateGroups: false,
        canUpdateGroups: false,
        canDeleteGroups: false,
        canViewGroups: true,
    },
    manager: {
        canCreateUsers: false,
        canUpdateUsers: true,
        canDeleteUsers: false,
        canViewUsers: true,
        canCreateGroups: true,
        canUpdateGroups: true,
        canDeleteGroups: false,
        canViewGroups: true,
    },
};

export const usePermission = () => {
    const user = useSelector((state) => state.userDetails);
    // Accounts created before roles existed have no role on the token,
    // they are the owners of their data so treat them as admins.
    return ROLE_PERMISSIONS[user?.role || "admin"] || {};
};
