import Navbar from "../Components/Navigation/Navbar.jsx";
import {Link} from "react-router-dom";
import {useUserAuth} from "../Contexts/UserContext.jsx";
import {useEffect, useState} from "react";
import LoadingCircle from "../Components/LoadingCircle.jsx";

function Admin() {
    const {isModerator, checkUserPermission} = useUserAuth();
    const [canSeeLiveStreamSettings, setCanSeeLiveStreamSettings] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const doPermissionCheck = async () => {
        let result = await checkUserPermission("CAN_UPLOAD_LIVE_STREAM_SEGMENTS")

        if(result.success) {
            setCanSeeLiveStreamSettings(true)
        } else {
            setCanSeeLiveStreamSettings(false)
        }
        setIsLoading(false)
    }

    useEffect(() => {
        doPermissionCheck()
    }, []);

    const canSeeLiveStreamSettingsPage = () => {
        if(canSeeLiveStreamSettings) {
            return (<Link to="/admin/live-stream">Live Stream Settings</Link>)
        }
        return null;
    }

    const isAuthorized = () => {
        if(isModerator) {
            if(isLoading) {
                return (<div className="centerdiv"><LoadingCircle /></div>)
            }
            return (
                <div className="admin-list">
                    <Link to="/admin/permissions">Permissions</Link>
                    <Link to="/admin/users">Users</Link>
                    <Link to="/admin/reports">Reports</Link>
                    <Link to="/admin/shows">Shows</Link>
                    <Link to="/admin/dj-edits">DJs</Link>
                    <Link to="/admin/comments">Comments</Link>
                    {canSeeLiveStreamSettingsPage()}
                </div>
            )
        }
        return (<p>You are not authorized to access this resource</p>)
    }
    return (
        <>
            <Navbar />
            {isAuthorized()}
        </>)
}

export default Admin;