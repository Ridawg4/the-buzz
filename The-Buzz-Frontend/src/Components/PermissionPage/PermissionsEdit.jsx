import PermissionEditBox from "./PermissionEditBox.jsx";
import {useRef, useContext, useEffect, useState} from "react";
import {useModeration} from "../../Contexts/ModerationContext.jsx";
import LoadingCircle from "../LoadingCircle.jsx";
import {useMessage} from "../../Contexts/MessageContext.jsx";

function PermissionsEdit({permissionId, permissionName, permissionDesc, removeEditing, isNew = false} ) {
    // const {} = useModeration();
    const [permissionSetObject, setPermissionSetObject] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const { setMessage } = useMessage();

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
                        setIsLoading(false);

                        setPermissionSetObject(object);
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


    const submitChanges = () => {
        let selectBox = document.getElementsByClassName("permissionSelectBox");

        const permissions = {};
        const permissionObject = {};

        let updateFullValArray = [];
        let permissionKeys = [...permissionSetObject.permissionDataKeys]

        for(const currSelectBox of selectBox) {
            updateFullValArray.push(currSelectBox.value);
        }

        // let indexOfKey = allKeys.indexOf(keyName);

        for(let i = 0; i < permissionKeys.length; i++) {
            permissions[permissionKeys[i]] = updateFullValArray[i]
        }

        permissionObject.permission_id = permissionId
        permissionObject.permission_data = permissions
        console.log(permissionObject.permission_data);

        let form = new FormData()
        form.append("permissionObject", JSON.stringify(permissionObject))
        form.append("permissionName", document.getElementById("permission-name-input").value)
        form.append("permissionDesc", document.getElementById("permission-description-input").value)

        fetch("/api/v1/permissions/update-permission-group", {
            method: "POST",
            credentials: "include",
            body: form
        }).then(res => {
            if(res.ok){
                setMessage("Your permission group changes has beem saved!", "success")
                removeEditing()
            } else {
                setMessage()
            }
        })
    }

    useEffect(() => {
        let permissionValuesTimeout = setTimeout(() => {
            let result = getPermissionValues()
            if(result.success = true) {
                // setPermissionSetObject(result);
            }
        }, 10000)

        return () => {
            clearTimeout(permissionValuesTimeout)
        }
    }, [])


    // @TODO Make getting all permission entries, this current file for editing those, setting default
    // permission groups, and creating permission entries

    const isReady = () => {
        if(isLoading) {
            return <div className="centerdiv"><LoadingCircle /></div>;
        } else {
            return (<>
                <div id="permission-edit-div">
                    <label>Permission Name
                        <input type="text" defaultValue={permissionName} id="permission-name-input" />
                    </label>
                    <label>Permission Description
                        <input type="text" defaultValue={permissionDesc} id="permission-description-input" />
                    </label>
                    {permissionSetObject.permissionDataKeys.map((key, index) => (
                        <PermissionEditBox keyName={key} key={key} value={permissionSetObject.permissionDataVals[index]}
                                           allKeys = {permissionSetObject.permissionDefaultKeys}
                                           allVals = {permissionSetObject.permissionDefaultVals} />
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