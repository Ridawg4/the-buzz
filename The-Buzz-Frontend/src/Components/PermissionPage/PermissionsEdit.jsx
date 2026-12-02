import PermissionEditBox from "./PermissionEditBox.jsx";
import {useRef, useContext, useEffect, useState} from "react";
import {useModeration} from "../../Contexts/ModerationContext.jsx";

function PermissionsEdit({permissionId, permissionName, permissionDesc, removeEditing, isNew = false} ) {
    const editedPermissions = useRef([]);
    const [editedPermission, setEditedPermission] = useState([]);
    const {permissionKeys, permissionVals, allPermissionKeys, allPermissionVals, isLoadingAllPermissionValues, setAllPermissionVals} = useModeration();

    const submitChanges = () => {
        const permissions = {};
        const permissionObject = {};

        for(let i = 0; i < permissionKeys.length; i++) {
            permissions[permissionKeys[i]] = editedPermission[i]
        }
        permissionObject.permission_id = permissionId
        permissionObject.permission_data = permissions
        console.log(permissionObject);
        let form = new FormData()
        form.append("permissionObject", JSON.stringify(permissionObject))
        form.append("permissionName", document.getElementById("permission-name-input").value)
        form.append("permissionDesc", document.getElementById("permission-description-input").value)
        fetch("http://localhost:8080/api/v1/permissions/update-permission-group", {
            method: "POST",
            credentials: "include",
            body: form
        }).then(res => {
            if(res.ok){
                removeEditing()
            }
        })
    }

    const setNewSetOfPermissionValues = (newValues, indexOfKey) => {
        setEditedPermission(newValues);
        console.log(newValues);
    }


    // @TODO Make getting all permission entries, this current file for editing those, setting default
    // permission groups, and creating permission entries

    const isReady = () => {
        if(isLoadingAllPermissionValues) {
            return null;
        } else {
            return (<>
                <div id="permission-edit-div">
                    <label>Permission Name
                        <input type="text" defaultValue={permissionName} id="permission-name-input" />
                    </label>
                    <label>Permission Description
                        <input type="text" defaultValue={permissionDesc} id="permission-description-input" />
                    </label>
                    {permissionKeys.map((key, index) => (
                        ((editedPermission === undefined || editedPermission.length === 0)) ?
                        <PermissionEditBox keyName={key} key={key} value={permissionVals[index]} allKeys = {Array.from(allPermissionKeys)} allVals = {Array.from(allPermissionVals)} updatedPermissions={editedPermission} setValue={setNewSetOfPermissionValues} />
                            :
                            <PermissionEditBox keyName={key} key={key} value={editedPermission[index]} allKeys = {Array.from(allPermissionKeys)} allVals = {Array.from(allPermissionVals)} updatedPermissions={editedPermission} setValue={setNewSetOfPermissionValues} />
                    ))}
                    <div id="permission-edit-actions">
                        <button onClick={submitChanges}>Save Permissions</button>
                        <button onClick={removeEditing}>Cancel</button>
                    </div>
                </div>
            </>)
        }
    }

    return (isReady())
}

export default PermissionsEdit;