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
    const [showData, setShowData] = useState([]);
    const [isLoadingShowData, setIsLoadingShowData] = useState(true);
    const [djData, setDjData] = useState([]);
    const [isLoadingDjData, setIsLoadingDjData] = useState(true);
    const [isLoadingAllPermissionValues, setIsLoadingAllPermissionValues] = useState(true);

    const getAllShows = async (isNotRefresh) => {
        if(isNotRefresh !== null && isNotRefresh !== undefined) {
            setIsLoadingShowData(true)
        }

        return await fetch("http://localhost:8080/api/v1/shows", {
            method: "GET",
            credentials: "include"
        }).then((response) => {
            if(response.status === 200){
                return response.json().then((showList) => {
                    setShowData(showList)
                    return {success: true, data: showList};
                })
            }
            return {success: false};
        })
    }

    const getAllDjs = async (isNotRefresh) => {
        if(isNotRefresh !== null && isNotRefresh !== undefined) {
            setIsLoadingDjData(true)
        }

        return await fetch("http://localhost:8080/api/v1/dj", {
            method: "GET",
            credentials: "include"
        }).then((response) => {
            if(response.status === 200){
                return response.json().then((djList) => {
                    setDjData(djList)
                    return {success: true, data: djList};
                })
            }
            return {success: false};
        })
    }



    const getPermissions = async () => {
        if(editPermissionId.current === null || editPermissionId.current === -1) {
            return await fetch("http://localhost:8080/api/v1/permissions", {
                method: "GET",
                credentials: "include",
                redirect: "error"
            }).then((response) => {
                if (response.status === 200) {
                    return response.json()
                        .then((data) => {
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

    const submitReport = async (formData, editedShow, showData, djFormText, djFormPhoto, textFormData, imageFormData, actionOption, contentType, commentId) => {
        return await fetch("http://localhost:8080/api/v1/reports/submit-report", {
            method: "POST",
            credentials: "include",
            body: formData
        }).then(res => {
            if (res.status === 202) {
                console.log("submitted report")
                if(contentType === "user-account") {
                    if (actionOption === "edit") {
                        if (textFormData !== null) {
                            alterUserAccountDetails();
                        }
                        if (imageFormData !== null) {
                            alterUserProfilePicture();
                        }
                    }
                }
                if(contentType === "comment") {
                    if (actionOption === "delete") {
                        console.log("going to delete comment id: " + commentId);
                        deleteComment(commentId);
                    }
                }
                if(contentType === "dj-profile") {
                    if (actionOption === "edit") {
                        if (djFormText !== null) {
                            editDjProfile(djFormText)
                        }
                        if (djFormPhoto !== null) {
                            editDjProfilePicture(djFormPhoto)
                        }
                    }
                }
                if(contentType === "show") {
                    if (actionOption === "edit") {
                        editShow(editedShow)
                    }
                    if (actionOption === "delete") {
                        deleteShow(editedShow)
                    }
                }
                if(contentType === "show-audio") {
                    if (actionOption === "delete") {
                        deleteShowAudio(showData)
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
        }).catch((error) => {
            setMessage(error)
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

    const editShow = async (show) => {
        if(show === null || show === undefined) {
            console.log("show was null or undefined");
        }
        if(show.title === "" || show.description === "" || show.showDate === ""
            || show.startTime === "" || show.endTime === "") {
            console.log("show is missing a field");
        }

        let form = new FormData();
        form.append("showId", show.showId);
        form.append("title", show.title);
        form.append("description", show.description);
        form.append("dayOfWeek", show.showDate);
        form.append("startTime", show.startTime);
        form.append("endTime", show.endTime);

        return await fetch("http://localhost:8080/api/v1/shows/modify-show", {
            method: "POST",
            credentials: 'include',
            body: form
        }).then((response) => {
            console.log(response.status)
            if (response.ok) {
                return {success: true}
            } if(response.status === 403) {
                return {success: false}
            } if(response.status === 400) {
                return {success: false}
            }
        }).catch((error) => {
            console.log(error)
        })
    }

    const deleteShow = async (show) => {
        if(show === null || show === undefined) {
            console.log("show was null or undefined");
        }
        if(show.showId === "") {
            console.log("showId is missing");
        }

        let form = new FormData();
        form.append("showId", show.showId);

        return await fetch("http://localhost:8080/api/v1/shows/delete-show", {
            method: "POST",
            credentials: 'include',
            body: form
        }).then((response) => {
            if (response.ok) {
                setMessage("Show was deleted", "success")
                return {success: true}
            } else {
                setMessage();
                return {success: false}
            }
        }).catch((error) => {
            setMessage(error)
        })
    }

    const deleteDjProfile = async (form) => {
        if(form !== null && form !== undefined) {
            return await fetch("http://localhost:8080/api/v1/dj/delete-dj-profile", {
                method: "POST",
                credentials: "include",
                body: form
            }).then((response) => {
                if (response.ok) {
                    // loadUserDjDetails()
                    return {success: true}
                }
                if(response.status === 409) {
                    return response.text().then(text => {
                        // setMessage(text)
                        return {success: false}
                    })
                }
            }).catch((error) => {
                // setMessage(error)
                return {success: false}
            })
        } else {
            return await fetch("http://localhost:8080/api/v1/dj/delete-dj-profile", {
                method: "POST",
                credentials: "include",
            }).then((response) => {
                if (response.ok) {
                    // loadUserDjDetails()
                    return {success: true}
                }
                if(response.status === 409) {
                    return response.text().then(text => {
                        // setMessage(text)
                        return {success: false}

                    })
                }
            }).catch((error) => {
                // setMessage(error)
                return {success: false}
            })
        }
    }

    const editDjProfile = async (djForm) => {
        return fetch("http://localhost:8080/api/v1/dj/edit-dj-profile", {
            method: "POST",
            credentials: "include",
            body: djForm
        }).then(res => {
            if(res.status === 201) {
                return {success: true}
            }
            if (res.status === 403) {
                console.log("forbidden")
                return {success: false}
            }
            if (res.status === 400) {
                return res.text().then(text => {
                    return {success: false}
                    console.log("bad request " + text)
                    // setMessage(text, "error")
                })
            }
        })
    }

    const editDjProfilePicture = async (djForm) => {
        return fetch("http://localhost:8080/api/v1/dj/modify-profile-picture?time=" + Date.now(), {
            method: "POST",
            credentials: "include",
            body: djForm
        }).then(res => {
            if (res.status === 201) {
                return {success: true}
            }
            if(res.status === 403) {
                // setMessage("You are not allowed to do this action", "error");
                return {success: false}
            }
            if(res.status === 400) {
                return res.text().then(text => {
                    return {success: false}
                    // setMessage(text, "error");
                })
            }
        })
    }

    const deleteShowAudio = async (show) => {
        if(show === null || show === undefined) {
            console.log("show was null or undefined");
        }
        if(show.showId === "") {
            console.log("showId is missing");
        }

        let form = new FormData();
        form.append("showId", show.showId);

        return await fetch("http://localhost:8080/api/v1/shows/delete-show-audio", {
            method: "POST",
            credentials: 'include',
            body: form
        }).then((response) => {
            if (response.ok) {
                setMessage("Show audio was deleted", "success")
                return {success: true}
            } else {
                setMessage();
                return {success: false}
            }
        }).catch((error) => {
            setMessage(error)
        })
    }

    const uploadEpisodeAudio = async (form, show) => {
        return await fetch("http://localhost:8080/api/v1/audio/upload-show-audio?showId=" + show.showId, {
            method: "POST",
            credentials: 'include',
            body: form
        }).then((response) => {
            if (response.status === 202) {
                setMessage("Audio was uploaded successfully!", "success")
                return {success: true}
            }
            if(response.status === 400) {
                return response.text().then(text => {
                    setMessage(text, "error")
                    return {success: false}
                })
            }
            if(response.status === 403) {
                setMessage("You are not authorized to upload episode audio.", "error")
                return {success: false}
            }
            else {
                setMessage()
                return {success: false}
            }
        }).catch((error) => {
            setMessage(error)
            return {success: false}
        })
    }

    const uploadLiveStreamAudio = async (form) => {
        return await fetch("http://localhost:8080/api/v1/audio/upload-live-segments", {
            method: "POST",
            credentials: 'include',
            body: form,
        }).then((response) => {
            if (response.status === 202) {
                setMessage("Audio was uploaded successfully!", "success")
                return {success: true}
            }
            if(response.status === 400) {
                return response.text().then(text => {
                    setMessage(text, "error")
                    return {success: false}
                })
            }
            if(response.status === 403) {
                setMessage("You are not authorized to upload episode audio.", "error")
                return {success: false}
            }
            if(response.status === 500) {
                return response.text().then(text => {
                    setMessage(text, "error")
                    return {success: false}
                })
            }
            else {
                setMessage()
                return {success: false}
            }
        }).catch((error) => {
            setMessage(error)
            return {success: false}
        })
    }

    const createShow = async (show) => {
        if(show === null || show === undefined) {
            console.log("show was null or undefined");
        }
        if(show.name === "" || show.desc === "" || show.dayOfWeek === ""
            || show.startTime === "" || show.endTime === "") {
            console.log("show is missing a field");
        }

        let form = new FormData();
        form.append("showName", show.name);
        form.append("showDesc", show.desc);
        form.append("dayOfWeek", show.dayOfWeek);
        form.append("showStartTime", show.startTime);
        form.append("showEndTime", show.endTime);

        if(show.owner !== null && show.owner !== undefined) {
            form.append("owner", show.owner);
        }

        return await fetch("http://localhost:8080/api/v1/shows/create-show", {
            method: "POST",
            credentials: 'include',
            body: form
        }).then((response) => {
            if (response.ok) {
                setMessage("Show was created!", "success")
                return {success: true}
            } else {
                response.text().then(text => {
                    setMessage(text)
                })
                setMessage()
                return {success: false}
            }
        }).catch((error) => {
            setMessage(error)
        })
    }

    const modifyShowVisibility = async (show, isVisible) => {
        let form = new FormData();
        form.append("showId", show.showId);
        form.append("visibility", isVisible);

        return await fetch("http://localhost:8080/api/v1/shows/change-show-visibility", {
            method: "POST",
            credentials: 'include',
            body: form
        }).then((response) => {
            if(response.status === 403) {
                setMessage("You are not authorized to modify show visibility", "error")
                return {success: false}
            }
            if(response.ok) {
                setMessage("Show visibility modified successfully", "success")
                return {success: true}
            } else {
                return {success: false}
            }
        }).catch((error) => {
            setMessage(error, "error")
            return {success: false}
        })
    }

    const changeShowsOwnedVisibility = (show, isVisible) => {
        let modifiedOwnedShows = [...showData]

        for(let i = 0; i < modifiedOwnedShows.length; i++) {
            if(modifiedOwnedShows[i].showId === show.showId) {
                modifiedOwnedShows[i].isVisible = isVisible;
            }
        }

        setShowData(modifiedOwnedShows);
    }

    const loadCommentById = async (commentId) => {
        return await fetch("http://localhost:8080/api/v1/comment/" + commentId,
            {credentials: "include"}
        ).then((response) => {
            if (response.status === 200) {
                return response.json()
                    .then((json) => {
                        return json;
                    })
            } else {
                setMessage()
                return undefined;
            }
        })
    }

    const getAllComments = async () => {
        return await fetch("http://localhost:8080/api/v1/comment/get-all-comments",
            {credentials: "include"}
        ).then((response) => {
            if (response.status === 200) {
                return response.json()
                    .then((json) => {
                        return {success: true, data: json};
                    })
            } else {
                setMessage()
                return {success: false};
            }
        })
    }

    const deleteComment = async (commentId) => {
        console.log(commentId);
        return await fetch("http://localhost:8080/api/v1/comment/delete-comment?commentId=" + commentId, {
            method: "POST",
            credentials: 'include',
        }).then(response => {
            if (response.status === 204) {
                return {success: true};
            }
            if(response.status === 403) {
                setMessage("You are not authorized to delete comments", "error")
                return {success: false};
            }
            setMessage()
            return {success: false};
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

    const submitCreateDjProfileRequest = async (form) => {
        let formData = new FormData();

        return await fetch("http://localhost:8080/api/v1/dj/create-dj-profile", {
            method: "POST",
            credentials: "include",
            body: form
        }).then((response) => {
            if (response.status === 201) {
                // loadUserDjDetails()
                setMessage("DJ Profile created!" , "success")
                return {success: true}
            }
            return response.text().then(text => {
                setMessage(text, "error")
                return {success: false}
            })
        })
    }

    useEffect(() => {
        let permissionDataInterval;
        let userDataInterval;
        let reportDataInterval;
        let showInterval;
        let djInterval;

        if (location.pathname === "/admin/permissions") {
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
        if (location.pathname === "/admin/shows") {
            showInterval = setInterval(async () => {
                let data = await getAllShows();

                if (data.success) {
                    setIsLoadingShowData(false)
                } else {
                    setIsLoadingShowData(true)
                }
                // console.log(data);

            }, 5000)
        }
        if (location.pathname === "/admin/dj-edits") {
            djInterval = setInterval(async () => {
                let data = await getAllDjs();

                if (data.success) {
                    setIsLoadingDjData(false)
                } else {
                    setIsLoadingDjData(true)
                }
                // console.log(data);

            }, 5000)
        }
        return () => {
            clearInterval(permissionDataInterval);
            clearInterval(userDataInterval);
            clearInterval(reportDataInterval);
            clearInterval(showInterval)
            clearInterval(djInterval)
        };
    }, [location.pathname])

    const setEditPermissionId = (permissionId) => {
        editPermissionId.current = permissionId;
    }

    return (<ModerationContext.Provider value={{ permissionData, isLoadingPermissionData, permissionLoadError, userData, isLoadingUserData, userLoadError, reportData, reportLoadError, isLoadingReportData, submitReport, loadUserDetailsOfReport, isLoadingAllPermissionValues, setEditPermissionId, showData, isLoadingShowData, getAllShows, createShow, editShow, deleteShow, uploadEpisodeAudio, deleteShowAudio, modifyShowVisibility, changeShowsOwnedVisibility, getAllDjs, djData, isLoadingDjData, editDjProfilePicture, editDjProfile, deleteDjProfile, submitCreateDjProfileRequest, loadCommentById, getAllComments, deleteComment, uploadLiveStreamAudio }} >
        {children}
    </ModerationContext.Provider>);
}

export function useModeration() {
    const context = useContext(ModerationContext);
    if(context === null){
        throw new Error("ModerationContext must be defined");
    }
    return context;
}