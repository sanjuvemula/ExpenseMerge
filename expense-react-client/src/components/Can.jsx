import { usePermission } from "../rbac/userPermissions";

function Can({ requiredPermission, children }) {
    const userPermissions = usePermission();
    return userPermissions[requiredPermission] ? children : null;
}

export default Can;
