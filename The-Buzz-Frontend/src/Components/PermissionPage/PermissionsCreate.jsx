import PermissionEditBox from "./PermissionEditBox.jsx";
import {useContext, useEffect, useState} from "react";
import {useModeration} from "../../Contexts/ModerationContext.jsx";
import LoadingCircle from "../LoadingCircle.jsx";

function PermissionsEdit({permissionId, removeCreating} ) {
    const [ retrievedPermissions, setRetrievedPermissions ] = useState([]);
    const {permissionKeys, permissionVals, allPermissionKeys, allPermissionVals, editPermissionId} = useModeration();
    const [isLoading, setIsLoading] = useState(true);

    const getPermissionValues = async () => {
        if(permissionId !== null && permissionId !== undefined) {
            return await fetch("/api/v1/permissions/defaults?permissionId=" + permissionId, {
                method: "GET",
                credentials: "include",
            }).then((response) => {
                if(response.status === 200) {
                    return response.json().then((data) => {
                        let permissionData = JSON.parse(data.permission).permission_data
                        let defaultPermissionData = JSON.parse(data.default_permissions)

                        let object = {success: true, permissionDataKeys: Object.keys(permissionData),
                            permissionDataVals: Object.values(permissionData),
                            permissionDefaultKeys: Object.keys(defaultPermissionData)
                            , permissionDefaultVals: Object.values(defaultPermissionData)};

                        console.log(object.permissionDataVals);

                        setRetrievedPermissions(object);
                        setIsLoading(false)
                        return object;
                    })
                } else if (response.status === 403 || response.status === 401) {
                    return {success: false, error: "not authorized"};
                }
            })
        } else {
            return {success: false, error: "permissionId is null or undefined"};
        }
    }

    const submitPermissions = () => {
        const permissions = {};
        const permissionObject = {};

        for(let i = 0; i < permissionKeys.length; i++) {
            permissions[permissionKeys[i]] = retrievedPermissions[i]
        }
        // console.log(permissions);
        permissionObject.permission_id = permissionId
        permissionObject.permission_data = permissions
        let form = new FormData()
        form.append("permissionObject", JSON.stringify(permissionObject))
        form.append("permissionName", document.getElementById("permission-name-input").value)
        form.append("permissionDesc", document.getElementById("permission-description-input").value)

        fetch("/api/v1/permissions/create-permission-group", {
            method: "POST",
            credentials: "include",
            body: form
        }).then(res => {
            if(res.ok){
                removeCreating()
            }
        })
    }

    useEffect(() => {
        if (isLoading) {
            getPermissionValues()
        }
    }, [isLoading, permissionVals]);

    // @TODO Make getting all permission entries, this current file for editing those, setting default
    // permission groups, and creating permission entries

    const isReady = () => {
        if(isLoading) {
            return <div className="centerdiv"><LoadingCircle /></div>;
        } else {
            return (<>
                <div id="permission-create-div">
                    <label>Permission Name
                        <input type="text" placeholder="Permission Name" id="permission-name-input" />
                    </label>
                    <label>Permission Description
                        <input type="text" placeholder="Permission Description" id="permission-description-input" />
                    </label>
                    {permissionKeys.map((key, index) => (
                        <PermissionEditBox keyName={key} key={key} value={retrievedPermissions[index]} allKeys = {allPermissionKeys} allVals = {allPermissionVals} setValue={setRetrievedPermissions} />
                    ))}
                    <div id="permission-edit-actions">
                        <button onClick={submitPermissions}>Create Permissions</button>
                        <button onClick={removeCreating}>Cancel</button>
                    </div>
                </div>
            </>)
        }
    }

    return isReady()
}

export default PermissionsEdit;