import {useMessage} from "../../Contexts/MessageContext.jsx";

function AccountEditPermissions({defaultValue, userId, permissionGroups}) {
    const {setMessage} = useMessage()

    const changeUserPermissionGroup = () => {
        const permissionSelector = document.getElementById(userId);
        fetch("/api/v1/user/modify-user-permissions?userId=" + userId + "&permissionGroupId=" + permissionSelector.value, {
            method: "POST",
            credentials: "include",
        }).then((response) => {
            if(response.status === 202) {
                setMessage("User's permissions have been changed!", "success")
            } else {
                setMessage()
            }
        })
    }

    return (
            <select id={userId} onChange={changeUserPermissionGroup} defaultValue={defaultValue}>
                {permissionGroups.map((object, index) => (
                    <option key={index} value={object.permission_id}>{object.permission_name}</option>
                ))}
            </select>
    )
}

export default AccountEditPermissions;