import {createContext, useContext, useEffect, useRef, useState} from "react";
import {useUserAuth} from "./UserContext.jsx";
import {useMessage} from "./MessageContext.jsx";

const ModerationContext = createContext(null);

export function ModerationContextProvider({ children }) {
    const { setMessage } = useMessage();
    const [permissionData, setPermissionData] = useState([]);
    const [permissionLoadError, setPermissionLoadError] = useState({});
    const [userData, setUserData] = useState([]);
    const [userLoadError, setUserLoadError] = useState({});
    const [reportData, setReportData] = useState([]);
    const [reportLoadError, setReportLoadError] = useState({});
    const [isLoadingPermissionData, setIsLoadingPermissionData] = useState(true);
    const [isLoadingUserData, setIsLoadingUserData] = useState(true);
    const [isLoadingReportData, setIsLoadingReportData] = useState(true);
    const editPermissionId = useRef(null);

    const [isLoadingAllPermissionValues, setIsLoadingAllPermissionValues] = useState(true);

    const getPermissions = async () => {
        if(editPermissionId.current === null || editPermissionId.current === -1) {
            return await fetch("http://localhost:8080/api/v1/permissions", {
                method: "GET",
                credentials: "include",
                redirect: "error"
            }).then((response) => {
                console.log("get all permission lists");
                if (response.status === 200) {
                    return response.json()
                        .then((data) => {
                            console.log("permissions received")
                            setPermissionData(data.permissions)
                            setIsLoadingUserData(false);
                            return {success: true};
                        });
                } else if (response.status === 403) {
                    setUserLoadError({
                        success: false,
                        error: "not authorized"
                    })
                    return {
                        success: false,
                        error: "not authorized"
                    };
                }
            }).catch((error) => {
                console.log("user not authenticated");
                setUserLoadError({
                    success: false,
                    error: "not authenticated"
                })
                return {
                    success: false,
                    error: "not authenticated"
                };
            })
        } else {
            return {success: true};
        }
    }

    const getUsers = async () => {
        return await fetch("http://localhost:8080/api/v1/user", {
            method: "GET",
            credentials: "include",
        }).then((response) => {
            if(response.status === 200) {
                return response.json().then((data) => {
                    setUserData(data.users)

                    return {success: true};
                })
            }
            if(response.status === 403) {
                setMessage("You are not permitted to see this content")
                return {success: false, error: "not authorized"};
            }
        })
    }

    const getReportEntries = async () => {
            return await fetch("http://localhost:8080/api/v1/reports", {
                method: "GET",
                credentials: "include",
            }).then((response) => {
                if(response.status === 200) {
                    return response.json().then((data) => {
                        let reports = data.reports;
                        if(reportData.length !== reports.length) {
                            setReportData(reports)
                        }
                        return {success: true};
                    })
                } if(response.status === 403) {
                    setMessage("You are not permitted to see this content")
                    return {success: false, error: "not authorized"};
                }
            })
    }

    const submitReport = async (formData, textFormData, imageFormData, actionOption, contentType) => {
        return await fetch("http://localhost:8080/api/v1/reports/submit-report", {
            method: "POST",
            credentials: "include",
            body: formData
        }).then(res => {
            if (res.status === 202) {
                if(contentType === "user-account") {
                    if (actionOption.value === "edit") {
                        if (textFormData !== null) {
                            alterUserAccountDetails();
                        }
                        if (imageFormData !== null) {
                            alterUserProfilePicture();
                        }
                    }
                }
                if(contentType === "comment") {
                    if (actionOption.value === "delete") {

                    }
                }
                if(contentType === "dj-profile") {
                    if (actionOption.value === "edit") {

                    }
                    if (actionOption.value === "delete") {

                    }
                }
                if(contentType === "show") {
                    if (actionOption.value === "edit") {

                    }
                    if (actionOption.value === "delete") {

                    }
                }
                if(contentType === "show-audio") {
                    if (actionOption.value === "delete") {

                    }
                }
                setMessage("Report saved", "success")
                getReportEntries()
                return {success: true};
            }
            if(res.status === 403) {
                setMessage("You are not allowed to handle reports", "error")
            } else {
                setMessage()
                return {success: false, error: "unknown error"};
            }
        })
    }

    const alterUserAccountDetails = async (textFormData) => {
        fetch("http://localhost:8080/api/v1/user/modify-user", {
            method: "POST",
            credentials: "include",
            body: textFormData
        }).then(res => {
            if (res.status === 403) {
                setMessage("You cannot modify this user's account details")
                console.log("Not authorized");
            }
            if (res.status === 400) {
                setMessage("There was an issue with your request")
                console.log("Error modifying password | Bad Request");
            }
        })
    }

    const alterUserProfilePicture = async (imageFormData) => {
        fetch("http://localhost:8080/api/v1/user/modify-profile-picture?time=" + Date.now() + "&userId=" + userData.userId, {
            method: "POST",
            credentials: "include",
            body: imageFormData
        }).then(res => {
            if (res.status === 201) {

            }
            if (res.status === 403) {
                setMessage("You cannot modify this user's profile picture")
            }
            if (res.status === 400) {
                res.text().then(text => {
                    setMessage(text, "error")
                })
            }
        })
    }

    const loadUserDetailsOfReport = async (userId) => {
        return await fetch("http://localhost:8080/api/v1/content/user/load-profile-info?userId=" + userId,
            {credentials: "include"}
        ).then((response) => {
            if(response.status === 200) {
                return response.json()
                    .then((json) => {
                        let userObject = {};
                        userObject.username = json.username;
                        userObject.userJoinDate = json.join_date;
                        userObject.fullName = json.full_name;
                        userObject.userDesc = json.user_desc;

                        return userObject;
                    })
            } else {
                setMessage()
                return undefined;
            }
        })
    }

    useEffect(() => {
        let permissionDataInterval;
        let userDataInterval;
        let reportDataInterval;

        if (location.pathname === "/admin/permissions") {
            console.log("in permissions page")
            getPermissions()
            permissionDataInterval = setInterval(async () => {
                let data = await getPermissions();
                console.log(data);
                if (data.success) {
                    setIsLoadingPermissionData(false)
                } else {
                    setPermissionLoadError({success: false, error: "forbidden"})
                }
            }, 5000)
        }
        if (location.pathname === "/admin/users") {
            getPermissions()
            permissionDataInterval = setInterval(async () => {
                let data = await getPermissions();
                if (data.success) {
                    setIsLoadingPermissionData(false)
                } else {
                    setPermissionLoadError({success: false, error: "forbidden"})
                }
            }, 5000)
            userDataInterval = setInterval(async () => {
                let data = await getUsers();
                if (data.success) {
                    setIsLoadingPermissionData(false)
                } else {
                    setUserLoadError({success: false, error: "forbidden"})
                }}, 5000);
        }
        if (location.pathname === "/admin/reports") {
            reportDataInterval = setInterval(async () => {
                let data = await getReportEntries();
                if (data.success) {
                    setIsLoadingReportData(false)
                } else {
                    setMessage("An error occurred loading reports", "error")
                    setReportLoadError({success: false, error: "forbidden"})
                }
            }, 5000)
        }
        return () => {
            clearInterval(permissionDataInterval);
            clearInterval(userDataInterval);
            clearInterval(reportDataInterval);
        };
    }, [location.pathname])

    const setEditPermissionId = (permissionId) => {
        editPermissionId.current = permissionId;
    }

    return (<ModerationContext.Provider value={{ permissionData, isLoadingPermissionData, permissionLoadError, userData, isLoadingUserData, userLoadError, reportData, reportLoadError, isLoadingReportData, submitReport, loadUserDetailsOfReport, isLoadingAllPermissionValues, setEditPermissionId }} >
        {children}
    </ModerationContext.Provider>);
}

export function useModeration() {
    const context = useContext(ModerationContext);
    if(context === null){
        throw new Error("UserAuth must be defined");
    }
    return context;
}