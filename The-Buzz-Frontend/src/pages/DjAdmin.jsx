import {useEffect, useState} from "react";
import {useDjActions} from "../Contexts/DjActionsContext.jsx";
import LoadingCircle from "../Components/LoadingCircle.jsx";
import DjCreateProfile from "../Components/DjAdminPage/DjCreateProfile.jsx";
import Navbar from "../Components/Navigation/Navbar.jsx";
import {useUserAuth} from "../Contexts/UserContext.jsx";

function DjAdmin() {
    // const [loading, setLoading] = useState(true);
    const { loadingDjProfileStatus, djProfileExists } = useDjActions();
    const { userId } = useUserAuth();


    const isLoading = () => {
        if(loadingDjProfileStatus) {
            return (<LoadingCircle />)
        } else {
            if(djProfileExists) {
                return (<p>account exists</p>)
            } else {
                return (<DjCreateProfile />)
            }
        }
    }

    return (
        <>
            <Navbar />
            {isLoading()}
        </>
    )
}

export default DjAdmin;